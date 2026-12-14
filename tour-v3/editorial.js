const steps = [
  ["Collection", "Read the campus, the archive and the existing building."],
  ["Selection", "Decide what to retain and where change can begin."],
  ["Organisation", "Arrange the routes, rooms and spaces between them."],
  ["Transformation", "Develop the frame, envelope and recovered components."],
  ["Renderings", "See how the proposal is experienced from the campus to the interior."]
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
function ramp(t,a,b) {
  const p = Math.max(0,Math.min(1,(t-a)/(b-a)));
  return p*p*(3-2*p);
}
function heading(word) {
  const line = element("div","chapter-word");
  line.setAttribute("aria-label",word);
  line.append(element("span","initial",word[0]),element("span","ending",word.slice(1)));
  return line;
}

export function createEditorialStage(tour) {
  const stage = element("div","editorial-stage");
  tour.insertBefore(stage,tour.querySelector(".tour-bottom"));
  const strap = element("div","chapter-strap");
  const field = element("div","letter-field");
  const grid = element("div","letter-grid");
  const letters = steps.slice(0,4).map(([name])=>{
    const column = element("div","letter-cell");
    column.append(element("span","letter",name[0]),element("span","word-label",name));
    grid.append(column);
    return column;
  });
  const note = element("p","chapter-note");
  const drawing = element("img","chapter-drawing");

  drawing.alt="The project team’s site plan of Staff House";
  const chapter = element("div","chapter-stage");
  chapter.append(strap,field,note);
  const research = element("article","research-spread");
  const side = element("div","research-side");
  const credit = element("div","research-credit");
  const title = element("h2","research-title");
  const reading = element("p","research-note");
  side.append(credit,title,reading);
  const figure = element("figure","research-figure");
  const detail = element("img","study-detail");
  const caption = element("figcaption","study-credit");
  const imageWindow=element("div","study-window");
  const priorDrawing=element("img","prior-drawing");
  priorDrawing.alt="";priorDrawing.setAttribute("aria-hidden","true");
  const briefStage=element("div","brief-stage");
  briefStage.hidden=true;
  const briefCam=element("div","brief-camera");
  const bp1=element("div","brief-page");
  const bp1Img=element("img","");bp1Img.src="tour-v3/plates/brief-official-1.webp";bp1Img.alt="Staff House: Programme · Page 1";
  bp1.append(bp1Img);
  const bp2=element("div","brief-page");
  const bp2Img=element("img","");bp2Img.src="tour-v3/plates/brief-official-2.webp?v=hybrid9";bp2Img.alt="Staff House: Programme · Page 2";
  // Four paper masks around the exact Page 2 paragraph (x:11.04..89.40%, y:15.17..30.71%)
  const masks=[
    {left:"-2%",top:"-2%",width:"104%",height:"17.2%"},
    {left:"-2%",top:"31.02%",width:"104%",height:"72%"},
    {left:"-2%",top:"15%",width:"13.1%",height:"16.3%"},
    {left:"89.40%",top:"15%",width:"13%",height:"16.3%"},
  ].map(st=>{const m=element("div","brief-mask");Object.assign(m.style,st);return m;});
  const briefBox=element("div","brief-focus-box");
  // Strictly left-to-right red underlines anchored directly in Page 2 % coordinates,
  // timed relative to C01-02 start (page.at) so C01-01 edits never shift marks!
  const briefMarks=[
    {x:54.27,y:17.87,w:32.55,h:1.94,a:2.0,b:3.3},
    {x:13.18,y:19.81,w:12.11,h:1.94,a:3.3,b:4.0},
    {x:69.97,y:21.75,w:16.85,h:1.94,a:6.8,b:7.7},
    {x:13.18,y:23.72,w:20.20,h:1.94,a:7.7,b:8.5},
    {x:34.45,y:23.72,w:12.29,h:1.94,a:8.6,b:9.5},
    {x:47.81,y:23.72,w:5.25,h:1.94,a:9.6,b:10.3},
    {x:54.12,y:23.72,w:9.60,h:1.94,a:10.4,b:11.6},
    {x:64.79,y:23.72,w:20.02,h:1.94,a:11.8,b:13.0},
    {x:13.18,y:25.66,w:8.51,h:1.94,a:13.1,b:14.0},
    {x:31.67,y:29.53,w:42.11,h:1.94,a:14.5,b:17.3},
  ].map(m=>{
    const el=element("div","brief-hl");
    el.style.left=m.x+"%";
    el.style.top=(m.y-m.h+0.25)+"%";
    el.style.width=m.w+"%";
    el.style.height=m.h+"%";
    return {...m,el};
  });
  bp2.append(bp2Img,...masks,briefBox,...briefMarks.map(m=>m.el));
  briefCam.append(bp1,bp2);
  briefStage.append(briefCam);

  // C04-01 Continuous circular-to-rectangular red guide line morph (frontal photo -> figure-34 diagram)
  const colStage=element("div","column-stage");
  colStage.hidden=true;
  const colPhoto=element("img","");colPhoto.src="tour-v3/plates/c04-frontal-elevation.webp";colPhoto.alt="Frontal elevation detail of Staff House columns";
  const colDiag=element("img","");colDiag.src="tour-v3/research/figure-34-print.webp";colDiag.alt="Circular to rectangular column transition diagram";
  const NS="http://www.w3.org/2000/svg";
  const colSvg=document.createElementNS(NS,"svg");
  colSvg.setAttribute("viewBox","0 0 1501 1019");
  colSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  colSvg.innerHTML=`<defs><marker id="col-arr" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto"><path d="M1,1.5 L10.5,6 L1,10.5 L3.4,6 Z" fill="#c83520"/></marker></defs>
    <path id="col-line-l" fill="none" stroke="#c83520" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#col-arr)"/>
    <path id="col-line-r" fill="none" stroke="#c83520" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#col-arr)"/>
    <g id="col-tags" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="24" letter-spacing="2.2">
      <rect x="854" y="182" width="290" height="44" rx="5" fill="#181816" fill-opacity=".82"/>
      <text x="999" y="212" text-anchor="middle" fill="#ffffff">RECTANGULAR ABOVE</text>
      <rect x="854" y="646" width="268" height="44" rx="5" fill="#c83520" fill-opacity=".92"/>
      <text x="988" y="676" text-anchor="middle" fill="#ffffff">CIRCULAR BELOW</text>
    </g>`;
  const colLineL=colSvg.querySelector("#col-line-l");
  const colLineR=colSvg.querySelector("#col-line-r");
  const colTags=colSvg.querySelector("#col-tags");
  colStage.append(colPhoto,colDiag,colSvg);

  imageWindow.append(priorDrawing,detail,briefStage,colStage);figure.append(imageWindow,caption);
  research.append(side,figure);
  let activeKey, index, outgoing, incoming;
  let widthAtMeasurement=0, scaleAtSwap=1;

  function setPage(page,previous) {
    if (activeKey===page.key) return;
    activeKey=page.key;
    const source=document.getElementById("tour-source");
    tour.querySelector(".tour-public-notes").prepend(source);
    if (page.layout==="research") {
      const study=page.study;
      stage.replaceChildren(research);
      credit.textContent=study.credit||page.scene.chapter+" / "+page.scene.title;
      title.textContent=study.heading;
      reading.textContent=study.note;
      const isBrief=Boolean(page.briefStage);
      const isCol=Boolean(page.columnStage);
      briefStage.hidden=!isBrief;
      colStage.hidden=!isCol;
      detail.hidden=isBrief||isCol;
      if(!isBrief&&!isCol){
        detail.src=page.image;
        const sameSeries=page.analysis&&previous?.analysis?.series===page.analysis.series;
        priorDrawing.hidden=!sameSeries;
        if(sameSeries)priorDrawing.src=previous.image;
        detail.style.opacity="1";
        detail.alt=study.sheet;
      } else {
        priorDrawing.hidden=true;
      }
      const sourceLinks=element("span","study-links");
      if(page.analysis){
        const full=element("a","analysis-full","Full diagram ↗");full.href=page.analysis.full;
        full.target="_blank";full.rel="noopener";sourceLinks.append(full);
      }
      sourceLinks.append(document.getElementById("tour-source"));
      caption.replaceChildren(element("span","sheet-label",study.sheet),sourceLinks);
    } else if (page.layout==="chapter") {
      stage.replaceChildren(chapter);
      index="CSOTR".indexOf(page.scene.id[0]);
      const [name,task]=steps[index];
      if(index===0&&!drawing.hasAttribute("src"))drawing.src="tour-v3/research/figure-13-print.webp";
      outgoing=index?heading(steps[index-1][0]):null;
      incoming=heading(name);
      field.replaceChildren(...(outgoing?[outgoing]:[grid,drawing]),incoming);
      strap.textContent=index===0?"Staff House   /   A proposal in four steps":index===4?"Epilogue   /   Staff House":"Design method   /   "+String(index+1).padStart(2,"0")+" of 04";
      note.textContent=task;
    } else stage.replaceChildren();
  }
  function draw(page,time,reduced,previous) {
    setPage(page,previous);
    if(page.analysis&&!priorDrawing.hidden){
      const opacity=reduced?1:.72+.28*ramp(time-page.at,0,.42);
      detail.style.opacity=String(opacity);
      priorDrawing.style.opacity=reduced?"0":String(.28*(1-ramp(time-page.at,0,.42)));
    }
    if(page.briefStage){
      const zLocal=Math.max(0,time-page.at);
      const sw=briefStage.clientWidth||800, sh=briefStage.clientHeight||500;
      const pw=bp2.offsetWidth||320, ph=bp2.offsetHeight||450;
      const fx=bp2.offsetLeft+pw*.5022, fy=bp2.offsetTop+ph*.2294;
      const targetScale=Math.min((sw*.94)/(pw*.7836),(sh*.76)/(ph*.1554));
      if(page.briefStage==="spread"){
        const boxP=reduced?1:ramp(time,page.end-2.2,page.end-.4);
        briefCam.style.transform="translate3d(0px,0px,0) scale(1)";
        bp1.style.opacity="1";
        bp2.style.boxShadow="";
        bp2.style.borderColor="";
        masks.forEach(m=>m.style.opacity="0");
        briefBox.style.opacity=String(boxP);
        briefBox.style.background="rgba(200,53,32,.06)";
        briefMarks.forEach(m=>{m.el.style.opacity="0";m.el.style.transform="scaleX(0)";});
      } else {
        const z=reduced?1:ramp(time-page.at,0,1.45);
        const sc=1+(targetScale-1)*z;
        const tx=(sw/2-fx*sc)*z;
        const ty=(sh/2-fy*sc)*z;
        briefCam.style.transform=`translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
        bp1.style.opacity=String(Math.max(0,1-z*1.4));
        const maskP=ramp(z,.18,.95);
        masks.forEach(m=>m.style.opacity=String(maskP));
        bp2.style.boxShadow=z>.5?"none":"";
        bp2.style.borderColor=z>.5?"transparent":"";
        briefBox.style.opacity=String(1-.55*maskP);
        briefBox.style.background="rgba(200,53,32,"+(0.06*(1-maskP)).toFixed(3)+")";
        briefMarks.forEach(m=>{
          const p=reduced?Number(zLocal>=m.a):ramp(zLocal,m.a,m.b);
          m.el.style.opacity=String(p>0.01?1:0);
          m.el.style.transform="scaleX("+p+")";
        });
      }
      return;
    }
    if(page.columnStage){
      const local=Math.max(0,time-page.at);
      // 0..3.0s: red vertical->flaring guide lines draw upward on the frontal elevation photo
      // 3.3..5.9s: lines smoothly follow/morph into figure-34 column edges as photo dissolves to diagram
      // 6.0..10.5s: figure-34 holds crisp with subtle red trace accent
      const drawP=reduced?1:ramp(local,.35,2.95);
      const morph=reduced?Number(local>=3.6):ramp(local,3.3,5.85);
      const lerp=(a,b,k)=>a+(b-a)*k;
      const xBotL=lerp(712,680,morph), xBotR=lerp(778,815,morph);
      const xTopL=lerp(702,637,morph), xTopR=lerp(772,854,morph);
      const yStart=lerp(810,849,morph), ySlabBot=lerp(468,487,morph), ySlabTop=lerp(398,398,morph), yEnd=lerp(92,119,morph);
      const dL=`M ${xBotL.toFixed(1)} ${yStart.toFixed(1)} L ${xBotL.toFixed(1)} ${ySlabBot.toFixed(1)} L ${xTopL.toFixed(1)} ${ySlabTop.toFixed(1)} L ${xTopL.toFixed(1)} ${yEnd.toFixed(1)}`;
      const dR=`M ${xBotR.toFixed(1)} ${yStart.toFixed(1)} L ${xBotR.toFixed(1)} ${ySlabBot.toFixed(1)} L ${xTopR.toFixed(1)} ${ySlabTop.toFixed(1)} L ${xTopR.toFixed(1)} ${yEnd.toFixed(1)}`;
      colLineL.setAttribute("d",dL);
      colLineR.setAttribute("d",dR);
      const len=780;
      colLineL.style.strokeDasharray=String(len);
      colLineR.style.strokeDasharray=String(len);
      colLineL.style.strokeDashoffset=String(len*(1-drawP));
      colLineR.style.strokeDashoffset=String(len*(1-drawP));
      colPhoto.style.opacity=String(1-morph);
      colDiag.style.opacity=String(morph);
      colTags.style.opacity=String(ramp(local,1.4,2.5)*(1-ramp(local,3.4,4.5)));
      const traceFade=1-.62*ramp(local,6.4,8.2);
      colLineL.style.opacity=String(drawP>.02?traceFade:0);
      colLineR.style.opacity=String(drawP>.02?traceFade:0);
      return;
    }
    if(page.layout!=="chapter")return;
    const elapsed=Math.max(0,time-page.at);
    const span=Math.max(.01,page.end-page.at);
    const t=index===0?12*elapsed/span:elapsed;
    if(index===0) {
      // Timed strictly to C00-04 (23.24..35.98s, span=12.74s -> t=0..12):
      // 0..5.6: "four steps: Collection, Selection, Organisation, and Transformation." -> C S O T arrive & hold
      // 5.7..7.5: "We begin with Collection—" -> S/O/T fade, C expands to COLLECTION
      // 7.5..11.4: "reading the brief, the campus, the archive, and the existing building." -> glides left + site plan
      const select=reduced?Number(t>=5.8):ramp(t,5.65,6.95);
      grid.style.opacity=String(select>=1?0:1);
      letters.forEach((cell,i)=>{
        const arrive=reduced?1:ramp(t,.8+i*.95,1.8+i*.95);
        cell.style.opacity=String((.12+.88*arrive)*(i?1-select:1-ramp(select,.82,1)));
        cell.style.transform="translateY("+((1-arrive)*(i%2?-14:14))+"px)";
        cell.firstChild.style.transform="translateY("+(i===0?select*12:0)+"px) scale("+(i===0?1+.24*select:1)+")";
      });
      grid.querySelectorAll(".word-label").forEach(label=>label.style.opacity=String(1-select));
      incoming.style.opacity=String(ramp(select,.82,1));
      const settle=reduced?Number(t>=8.0):ramp(t,7.55,9.35);
      if(widthAtMeasurement!==field.clientWidth){
        widthAtMeasurement=field.clientWidth;
        scaleAtSwap=1.24*parseFloat(getComputedStyle(letters[0].firstChild).fontSize)/parseFloat(getComputedStyle(incoming).fontSize);
      }
      const settleLetter=reduced?1:ramp(t,6.85,7.65);
      const scale=(scaleAtSwap+(1-scaleAtSwap)*settleLetter)*(1-.67*settle);
      incoming.style.transformOrigin="left center";
      incoming.style.transform="translateY("+(-28*settle)+"%) scale("+scale+")";
      drawing.style.opacity=String(settle);
      drawing.style.transform="translateX("+((1-settle)*4)+"%)";
      const reveal=reduced?select:ramp(t,6.8,7.9);
      incoming.lastChild.style.clipPath="inset(0 "+(100*(1-reveal))+"% 0 0)";
      note.style.opacity=String(reveal);
      strap.textContent=settle>.75?"01  /  Collection":"Staff House   /   A proposal in four steps";
    } else {
      const collapse=reduced?1:ramp(t,.24,1.55);
      const swap=reduced?1:ramp(t,1.5,2.25);
      const expand=reduced?1:ramp(t,2.15,3.85);
      outgoing.style.opacity=String(1-swap);
      outgoing.lastChild.style.clipPath="inset(0 "+(100*collapse)+"% 0 0)";
      incoming.style.opacity=String(swap);
      incoming.lastChild.style.clipPath="inset(0 "+(100*(1-expand))+"% 0 0)";
      note.style.opacity=String(expand);
    }
  }
  return draw;
}

