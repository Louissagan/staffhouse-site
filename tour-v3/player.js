import {scenes} from "./story.js?v=study2";
import {createEditorialStage} from "./editorial.js?v=study2";

const pageList = scenes.flatMap((scene, sceneIndex) => scene.pages.map((page, index) => ({
  ...page, scene, sceneIndex, at: scene.start + (page.offset ?? index * (scene.end - scene.start) / scene.pages.length),
  end: scene.start + (scene.pages[index+1]?.offset ?? (index + 1) * (scene.end - scene.start) / scene.pages.length)
})));
const duration = scenes.at(-1).end;
const timestamp = time => Math.floor(time/60) + ":" + String(Math.floor(time%60)).padStart(2,"0");
const indexAt = time => Math.max(0, pageList.findLastIndex(page => page.at <= time + 0.000001));
const byId = id => document.getElementById(id);

export function createGuidedTour({paint, release}) {
  const tour = byId("tour"), plate = byId("tour-plate"), gallery = byId("renderings");
  const play = byId("tour-play"), sound = byId("tour-sound"), range = byId("tour-position");
  const mode = byId("tour-mode"), menu = byId("tour-chapter"), clock = byId("tour-clock");
  const previous = byId("tour-prev"), next = byId("tour-next");
  const drawEditorial = createEditorialStage(tour);
  const audio = new Audio("tour-v3/narration.mp3?v=study2");
  audio.preload = "none";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const guided = [null, "", "tour"].includes(new URLSearchParams(location.search).get("view"));
  let active = false, ready = false, running = false, step = false, held = false, failed = false;
  let pageIndex = -1, time = 0, frame = 0, serial = 0, resume = false, initialized = false, blocked = false;
  const ticks = byId("tour-ticks");
  const groups = new Map();
  for (const s of scenes) {
    if (!groups.has(s.chapter)) {
      const g=document.createElement("optgroup");g.label=s.chapter;menu.append(g);groups.set(s.chapter,g);
      const tick=document.createElement("i");tick.style.left=100*s.start/duration+"%";ticks.append(tick);
    }
    groups.get(s.chapter).append(new Option(s.id+" · "+s.title,s.start));
  }
  range.max=duration;
  function controls() {
    play.textContent=running?"Pause":time>=duration?"Replay":held?"Play next page":blocked?"Play with sound":"Play";
    play.setAttribute("aria-label",play.textContent);
    sound.textContent=audio.muted?"Sound off":"Sound on";
    sound.setAttribute("aria-pressed",String(!audio.muted));
    mode.textContent=step?"Page by page":"Continuous";
    mode.setAttribute("aria-pressed",String(step));
    mode.title=step?"Stop at each page. Switch to continuous playback.":"Play across pages. Switch to pause at every page.";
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
      menu.value=String(page.scene.start);
      plate.hidden=native||page.layout==="chapter"||page.layout==="research";
      if(!plate.hidden){plate.src=page.image;plate.alt=page.subject;}
      byId("tour-game").hidden=page.scene.id!=="T06";
      const source=byId("tour-source");source.hidden=!page.source;
      if(page.source){source.href=page.source;source.textContent=page.sourceLabel||"Source";}
      byId("tour-placeholder").hidden=!page.slot;
      if(page.slot)byId("tour-placeholder").textContent="Model preview · "+page.slot+" · rendering pending";
      if(pageList[ix+1]&&!navigator.connection?.saveData){const img=new Image();img.src=pageList[ix+1].image;}
      controls();
    }
    drawEditorial(page,time,reduced.matches);
    const local=time-page.scene.start;
    const cue=page.scene.cues.find(c=>local>=c.start&&local<c.end);
    const lastCue=page.scene.cues.findLast(c=>local>=c.start);
    const text=page.layout==="chapter"?(cue?.text||"") : cue?.text||lastCue?.text||(pageIndex===0?"Headquarters for the Preservation of the UMIST Campus":page.subject);
    const caption=byId("tour-caption");if(caption.textContent!==text)caption.textContent=text;
    range.value=String(time);range.style.setProperty("--position",time/duration*100+"%");
    const stamp=timestamp(time)+" / "+timestamp(duration);
    if(clock.textContent!==stamp){clock.textContent=stamp;range.setAttribute("aria-valuetext",stamp);}
    if(native&&(changed||(!reduced.matches&&running))){
      const p=Math.max(0,Math.min(1,(time-page.at)/(page.end-page.at)));
      paint({...page.motion,key:page.key},reduced.matches?0:p*p*(3-2*p),changed);
    }
  }
  function stop(){
    serial++;running=false;audio.pause();cancelAnimationFrame(frame);controls();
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
    if(!active||gallery.open)return;
    if(time>=duration)seek(0);else if(held)seek(pageList[Math.min(pageIndex+1,pageList.length-1)].at);
    const request=++serial;running=true;blocked=false;controls();
    try{
      await audio.play();
      if(request!==serial)return;
      cancelAnimationFrame(frame);tick();
    }catch(error){
      if(request!==serial)return;
      stop();blocked=error.name==="NotAllowedError";controls();
      if(!blocked&&error.name!=="AbortError")play.textContent="Retry audio";
    }
  }
  function manual(ix){stop();seek(pageList[Math.max(0,Math.min(pageList.length-1,ix))].at);}
  function suspend(){if(running)resume=true;stop();}
  function restore(){if(resume&&active&&!document.hidden&&!gallery.open){resume=false;startPlayback();}}
  audio.addEventListener("ended",()=>{stop();time=duration;held=false;draw();controls();});
  audio.addEventListener("error",()=>{stop();play.textContent="Retry audio";});
  play.onclick=()=>running?stop():startPlayback();
  sound.onclick=()=>{audio.muted=!audio.muted;controls();};
  mode.onclick=()=>{step=!step;held=false;controls();};
  previous.onclick=()=>manual(pageIndex-1);next.onclick=()=>manual(pageIndex+1);
  menu.onchange=()=>{const was=running&&!step;stop();seek(Number(menu.value));if(was)startPlayback();};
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
  document.addEventListener("visibilitychange",()=>{if(active){if(document.hidden)suspend();else restore();}});
  document.addEventListener("keydown",event=>{
    if(!active||gallery.open||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.target.closest("input,select,textarea"))return;
    if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();manual(pageIndex+(event.key==="ArrowRight"?1:-1));}
    else if(event.code==="Space"&&!event.target.closest("button,a")){event.preventDefault();play.click();}
    else if(event.key==="Escape")leave(false);
  });
  function open(){
    if(initialized||!guided)return;
    initialized=active=true;audio.preload="auto";tour.hidden=false;
    document.body.classList.remove("tour-loading");document.body.classList.add("touring");
    const initial = /^#t=(\d+(?:\.\d+)?)$/.exec(location.hash);
    if (initial && Number(initial[1]) < duration) seek(Number(initial[1]));
    else draw(true);
    startPlayback();
  }
  if(guided)queueMicrotask(open);
  return {
    get active(){return active;},get moving(){return active&&running&&!reduced.matches;},
    get showingPlate(){return active&&(!plate.hidden||["chapter","research"].includes(tour.dataset.layout));},
    start(){ready=true;open();if(active)draw(true);},
    renderingsOnly(){failed=true;open();if(active)draw(true);},
    resize(){if(active)draw(true);}
  };
}

