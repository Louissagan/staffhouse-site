import {chapterPicker} from "./chapter-picker.js?v=spoken1";
import {scenes} from "./story.js?v=v13";
import {createEditorialStage} from "./editorial.js?v=v13";

const pageList = scenes.flatMap((scene, sceneIndex) => scene.pages.map((page, index) => ({
  ...page, scene, sceneIndex, at: scene.start + (page.offset ?? index * (scene.end - scene.start) / scene.pages.length),
  end: scene.start + (scene.pages[index+1]?.offset ?? (index + 1) * (scene.end - scene.start) / scene.pages.length)
})));
const duration = scenes.at(-1).end;
const timestamp = time => Math.floor(time/60) + ":" + String(Math.floor(time%60)).padStart(2,"0");
const indexAt = time => Math.max(0, pageList.findLastIndex(page => page.at <= time + 0.000001));
const byId = id => document.getElementById(id);

export function createGuidedTour({paint, release}) {
  const tour = byId("tour"), plate = byId("tour-plate"), gallery = byId("renderings"), drawings = byId("drawings");
  const play = byId("tour-play"), sound = byId("tour-sound"), range = byId("tour-position");
  const mode = byId("tour-mode"), clock = byId("tour-clock");
  const previous = byId("tour-prev"), next = byId("tour-next");
  const splitRight = document.createElement("div");
  splitRight.id = "tour-split-right";
  splitRight.hidden = true;
  const splitImgA = document.createElement("img");
  const splitImgB = document.createElement("img");
  splitRight.append(splitImgA, splitImgB);
  tour.append(splitRight);
  const drawEditorial = createEditorialStage(tour);
  const audio = new Audio("tour-v3/narration.mp3?v=v13");
  audio.preload = "none";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const guided = [null, "", "tour"].includes(new URLSearchParams(location.search).get("view"));
  let active = false, ready = false, running = false, step = false, held = false, failed = false;
  let pageIndex = -1, time = 0, frame = 0, serial = 0, resume = false, initialized = false, blocked = false;
  const ticks = byId("tour-ticks");
  const chapters = chapterPicker(tour, scenes, {
    open: suspend,
    close(start) {
      if (start !== undefined) {
        if (step) resume=false;
        seek(start);
      }
      restore();
    }
  });
  for (const scene of scenes.filter((s,i)=>i===0||s.chapter!==scenes[i-1].chapter)) {
    const tick=document.createElement("i");
    tick.style.left=100*scene.start/duration+"%";
    ticks.append(tick);
  }
  const caption=byId("tour-caption");
  const captionArea=caption.parentElement;
  const english=byId("caption-en"), chinese=byId("caption-zh");
  function fitCaption() {
    caption.style.removeProperty("font-size");
    if(!caption.textContent || !caption.offsetWidth)return;
    // Preserve the entire timed sentence on small screens, including long archive names.
    let size=parseFloat(getComputedStyle(caption).fontSize);
    while(size>10){
      const lines=Math.max(...[english,chinese].map(line=>line.offsetHeight/parseFloat(getComputedStyle(line).lineHeight)));
      if(lines<=2.05)break;
      size-=.5;caption.style.fontSize=size+"px";
    }
  }
  let captionWidth=0;
  new ResizeObserver(([entry])=>{
    if(entry.contentRect.width!==captionWidth){captionWidth=entry.contentRect.width;fitCaption();}
  }).observe(captionArea);
  document.fonts.ready.then(fitCaption);
  range.max=duration;
  const ICONS = {
    play: '<svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6.2 4.3a.8.8 0 0 1 1.22-.68l8.4 5.7a.8.8 0 0 1 0 1.36l-8.4 5.7A.8.8 0 0 1 6.2 15.7V4.3z"/></svg>',
    pause: '<svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="5.2" y="4.2" width="3.3" height="11.6" rx="1"/><rect x="11.5" y="4.2" width="3.3" height="11.6" rx="1"/></svg>',
    replay: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10a5.5 5.5 0 1 0 1.4-3.7L4 8.2"/><path d="M4 4.5v3.7h3.7"/></svg>',
    soundOn: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8v4h3.2l4 3.3V4.7l-4 3.3H3.5z" fill="currentColor" stroke="none"/><path d="M13.6 7.4a3.6 3.6 0 0 1 0 5.2"/><path d="M15.8 5.2a6.6 6.6 0 0 1 0 9.6"/></svg>',
    soundOff: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8v4h3.2l4 3.3V4.7l-4 3.3H3.5z" fill="currentColor" stroke="none"/><path d="M13.4 7.6l4.2 4.8M17.6 7.6l-4.2 4.8"/></svg>',
    continuous: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10h12.5"/><path d="M12.5 6.5L16 10l-3.5 3.5"/><circle cx="5" cy="10" r="1.4" fill="currentColor" stroke="none"/></svg>',
    step: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5.8l5.8 4.2-5.8 4.2V5.8z" fill="currentColor" stroke="none"/><path d="M14.2 5.2v9.6"/></svg>',
  };
  function controls() {
    const playLabel=running?"Pause (Space)":time>=duration?"Replay (Space)":held?"Play next page (Space)":blocked?"Play with sound (Space)":"Play (Space)";
    play.innerHTML=running?ICONS.pause:time>=duration?ICONS.replay:ICONS.play;
    play.setAttribute("aria-label",playLabel);
    play.title=playLabel;
    sound.innerHTML=audio.muted?ICONS.soundOff:ICONS.soundOn;
    sound.setAttribute("aria-label",audio.muted?"Unmute (M)":"Mute (M)");
    sound.title=audio.muted?"Sound off · click to unmute (M)":"Sound on · click to mute (M)";
    sound.setAttribute("aria-pressed",String(!audio.muted));
    mode.innerHTML=step?ICONS.step:ICONS.continuous;
    mode.setAttribute("aria-label",step?"Page by page":"Continuous");
    mode.setAttribute("aria-pressed",String(step));
    mode.title=step?"Page by page · click for continuous playback":"Continuous playback · click for page by page";
    previous.disabled=pageIndex<=0;next.disabled=pageIndex===pageList.length-1;
  }
  function draw(force=false) {
    const ix=indexAt(time), page=pageList[ix], changed=ix!==pageIndex||force;
    const native=ready&&!failed&&Boolean(page.motion);
    if(changed){
      pageIndex=ix;tour.dataset.scene=page.scene.id;tour.dataset.shot=page.key;tour.dataset.layout=page.layout||"full";
      byId("tour-number").textContent=page.scene.id+"  /  "+String(ix+1).padStart(2,"0")+" of "+pageList.length;
      byId("tour-label").textContent=page.scene.chapter+" · "+page.subject;
      byId("tour-title").textContent=page.scene.title;
      chapters.setCurrent(page.scene.id);
      plate.hidden=native||page.layout==="chapter"||page.layout==="research";
      if(!plate.hidden){plate.src=page.image;plate.alt=page.subject;if(page.layout==="plate")plate.style.transform="none";}
      byId("tour-game").hidden=page.scene.id!=="T06";
      const source=byId("tour-source");source.hidden=!page.source;
      if(page.source){source.href=page.source;source.textContent=page.sourceLabel||"Source";}
      byId("tour-placeholder").hidden=!page.slot;
      if(page.slot)byId("tour-placeholder").textContent="Model preview · "+page.slot+" · rendering pending";
      if(pageList[ix+1]&&!navigator.connection?.saveData){const img=new Image();img.src=pageList[ix+1].image;}
      const sr=page.splitRenders;
      splitRight.hidden=!(sr&&sr.length);
      if(sr&&sr.length){
        splitImgA.src=sr[0];splitImgA.alt=page.subject;
        splitImgB.src=sr[1]||sr[0];splitImgB.alt=page.subject;
        sr.forEach(u=>{const im=new Image();im.src=u;});
      }
      controls();
    }
    drawEditorial(page,time,reduced.matches,pageList[ix-1]);
    const local=time-page.scene.start;
    const cue=page.scene.cues.find(c=>local>=c.start&&local<c.end)
      || page.scene.cues.findLast(c=>c.end<=local&&local-c.end<.18);
    if(english.textContent!==(cue?.text||"")){
      english.textContent=cue?.text||"";
      chinese.textContent=cue?.zh||"";
      caption.hidden=!cue;
      fitCaption();
    }
    const progress=Math.min(1,Math.max(0,(time-page.at)/(page.end-page.at)));
    if(page.splitRenders&&page.splitRenders.length){
      const multi=page.splitRenders.length>1;
      const at=page.splitAt??.5;
      const raw=multi?Math.max(0,Math.min(1,(progress-(at-.05))/.10)):0;
      const fade=reduced.matches?(multi&&progress>=at?1:0):raw*raw*(3-2*raw);
      splitImgA.style.opacity="1";
      splitImgB.style.opacity=String(fade.toFixed(4));
      if(reduced.matches){
        splitImgA.style.transform="none";splitImgB.style.transform="none";
      } else if(!multi){
        const s=1+progress*.045;
        splitImgA.style.transform=`scale(${s.toFixed(4)})`;
        splitImgB.style.transform="none";
      } else {
        const sA=1+Math.min(1,progress/(at+.05))*.045;
        const sB=1.045-Math.max(0,(progress-(at-.05))/(1.05-at))*.045;
        splitImgA.style.transform=`scale(${sA.toFixed(4)})`;
        splitImgB.style.transform=`scale(${sB.toFixed(4)})`;
      }
    }
    if(!native && (!page.layout || page.layout==="full")){
      const ease=progress*progress*(3-2*progress);
      const travel=ix%2?1-ease:ease;
      const scale=reduced.matches?1:1+travel*.048;
      const dx=reduced.matches?0:(ix%2?1:-1)*travel*.72;
      plate.style.transform="translateX("+dx+"%) scale("+scale+")";
    } else if(!native){
      plate.style.transform="none";
      const sd=tour.querySelector(".study-detail");
      if(sd)sd.style.transform="none";
    }
    range.value=String(time);range.style.setProperty("--position",time/duration*100+"%");
    const stamp=timestamp(time>=duration?Math.round(duration):time)+" / "+timestamp(Math.round(duration));
    if(clock.textContent!==stamp){clock.textContent=stamp;range.setAttribute("aria-valuetext",stamp);}
    if(native&&(changed||(!reduced.matches&&running))){
      const p=Math.max(0,Math.min(1,(time-page.at)/(page.end-page.at)));
      paint({...page.motion,key:page.key},reduced.matches?0:p*p*(3-2*p),changed);
    }
  }
  function stop(){
    serial++;running=false;audio.pause();cancelAnimationFrame(frame);showChrome();controls();
  }
  function seek(value){
    time=Math.max(0,Math.min(duration,value));audio.currentTime=time;held=false;draw(true);
  }
  function tick(){
    if(!running||!active)return;
    const end=pageList[pageIndex].end;
    if(step&&audio.currentTime>=end){
      stop();held=end<duration;time=held?end-.001:duration;audio.currentTime=time;draw();controls();return;
    }
    time=Math.min(duration,audio.currentTime);draw();frame=requestAnimationFrame(tick);
  }
  async function startPlayback(){
    if(!active||gallery.open||drawings?.open||chapters.isOpen())return;
    if(time>=duration)seek(0);else if(held)seek(pageList[Math.min(pageIndex+1,pageList.length-1)].at);
    const request=++serial;running=true;blocked=false;controls();armIdle();
    try{
      await audio.play();
      if(request!==serial)return;
      cancelAnimationFrame(frame);tick();
    }catch(error){
      if(request!==serial)return;
      stop();blocked=error.name==="NotAllowedError";controls();
      if(!blocked&&error.name!=="AbortError")play.title="Retry audio";
    }
  }
  function manual(ix){
    const was=running;
    stop();seek(pageList[Math.max(0,Math.min(pageList.length-1,ix))].at);
    if(was)startPlayback();
  }
  function scrubBy(delta){
    const was=running;
    stop();seek(time+delta);
    if(was)startPlayback();
  }
  // Auto-hide top bar & bottom dock when pointer is idle during active playback
  let idleTimer=0, overChrome=false;
  function showChrome(){
    clearTimeout(idleTimer);
    tour.classList.remove("idle-ui");
  }
  function armIdle(){
    clearTimeout(idleTimer);
    if(!active||!running||overChrome||gallery.open||drawings?.open||chapters.isOpen())return;
    idleTimer=setTimeout(()=>{
      if(active&&running&&!overChrome&&!gallery.open&&!drawings?.open&&!chapters.isOpen()){
        tour.classList.add("idle-ui");
      }
    },2400);
  }
  function pokeChrome(){
    if(!active)return;
    showChrome();
    armIdle();
  }
  for(const el of [tour.querySelector(".tour-top"), tour.querySelector(".tour-dock")]){
    if(!el)continue;
    el.addEventListener("pointerenter",()=>{overChrome=true;showChrome();});
    el.addEventListener("pointerleave",()=>{overChrome=false;armIdle();});
  }
  for(const ev of ["pointermove","pointerdown","wheel","touchstart"]){
    window.addEventListener(ev,pokeChrome,{passive:true});
  }
  function suspend(){if(running)resume=true;stop();}
  function restore(){if(resume&&active&&!document.hidden&&!gallery.open&&!drawings?.open&&!chapters.isOpen()){resume=false;startPlayback();}}
  audio.addEventListener("ended",()=>{stop();time=duration;held=false;draw();controls();});
  audio.addEventListener("error",()=>{stop();play.title="Retry audio";});
  play.onclick=()=>running?stop():startPlayback();
  sound.onclick=()=>{audio.muted=!audio.muted;controls();};
  mode.onclick=()=>{step=!step;held=false;controls();};
  previous.onclick=()=>manual(pageIndex-1);next.onclick=()=>manual(pageIndex+1);
  range.oninput=()=>{const was=running;stop();seek(Number(range.value));if(was)startPlayback();};
  byId("tour-replay").onclick=()=>{stop();seek(0);startPlayback();};
  function leave(reuse){
    stop();resume=false;active=false;tour.hidden=true;document.body.classList.remove("touring","tour-loading");
    if(ready&&!failed){release(reuse);byId(reuse?"reuse-view":"building-view").focus();}
    else{location.assign("?view="+(reuse?"reuse":"free"));}
  }
  byId("tour-free").onclick=()=>leave(false);byId("tour-game").onclick=()=>leave(true);
  byId("tour-gallery").onclick=()=>{suspend();byId("open-renderings").click();};
  gallery.addEventListener("close",restore);
  const tDraw=byId("tour-drawings");
  if(tDraw)tDraw.onclick=()=>{suspend();byId("open-drawings")?.click();};
  if(drawings)drawings.addEventListener("close",restore);
  document.addEventListener("visibilitychange",()=>{if(active){if(document.hidden)suspend();else restore();}});
  function isSpaceKey(e){return e.code==="Space"||e.key===" "||e.key==="Spacebar"||e.keyCode===32;}
  window.addEventListener("keydown",event=>{
    if(!active||gallery.open||drawings?.open||chapters.isOpen()||event.ctrlKey||event.metaKey||event.altKey)return;
    const tag=event.target?.tagName;
    const isTextInput=(tag==="TEXTAREA"||tag==="SELECT"||(tag==="INPUT"&&event.target.type!=="range"));
    if(isTextInput)return;
    pokeChrome();
    if(isSpaceKey(event)||event.key==="k"||event.key==="K"){
      event.preventDefault();
      event.stopImmediatePropagation();
      if(event.repeat)return;
      if(document.activeElement&&document.activeElement!==document.body&&document.activeElement.closest("#tour")){
        document.activeElement.blur();
      }
      running?stop():startPlayback();
    }
    else if(event.key==="ArrowRight"||event.key==="ArrowLeft"){
      if(event.target===range)return;
      event.preventDefault();
      if(event.shiftKey)scrubBy(event.key==="ArrowRight"?5:-5);
      else manual(pageIndex+(event.key==="ArrowRight"?1:-1));
    }
    else if(event.key==="l"||event.key==="L"){event.preventDefault();scrubBy(5);}
    else if(event.key==="j"||event.key==="J"){event.preventDefault();scrubBy(-5);}
    else if(event.key==="m"||event.key==="M"){event.preventDefault();sound.click();}
    else if(event.key==="Escape")leave(false);
  },{capture:true});
  window.addEventListener("keyup",event=>{
    if(!active||gallery.open||drawings?.open||chapters.isOpen())return;
    if(isSpaceKey(event)){event.preventDefault();event.stopImmediatePropagation();}
  },{capture:true});
  function open(){
    if(initialized||!guided)return;
    initialized=active=true;audio.preload="auto";tour.hidden=false;
    document.body.classList.remove("tour-loading");document.body.classList.add("touring");
    const initial = /^#t=(\d+(?:\.\d+)?)$/.exec(location.hash);
    if (initial && Number(initial[1]) < duration) seek(Number(initial[1]));
    else draw(true);
    startPlayback();
  }
  reduced.addEventListener("change",()=>{if(active)draw(true);});
  if(guided)queueMicrotask(open);
  return {
    get active(){return active;},get moving(){return active&&running&&!reduced.matches;},
    get showingPlate(){return active&&(!plate.hidden||["chapter","research"].includes(tour.dataset.layout));},
    start(){ready=true;open();if(active)draw(true);},
    renderingsOnly(){failed=true;open();if(active)draw(true);},
    resize(){if(active)draw(true);}
  };
}

