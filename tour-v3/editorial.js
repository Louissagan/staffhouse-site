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
  const briefSpread=element("div","brief-spread");
  const bp1=element("div","brief-page");
  const bp1Img=element("img","");bp1Img.src="tour-v3/plates/brief-official-1.webp";bp1Img.alt="Staff House: Programme · Page 1";
  bp1.append(bp1Img);
  const bp2=element("div","brief-page");
  const bp2Img=element("img","");bp2Img.src="tour-v3/plates/brief-official-2.webp";bp2Img.alt="Staff House: Programme · Page 2";
  const briefBox=element("div","brief-focus-box");
  bp2.append(bp2Img,briefBox);
  briefSpread.append(bp1,bp2);
  const briefZoom=element("div","brief-zoom");
  const bzImg=element("img","");bzImg.src="tour-v3/plates/brief-official-2-zoom.webp";bzImg.alt="Programme requirements detail";
  const briefLines=element("div","brief-lines");
  const briefMarks=[
    {x:55.07,y:18.53,w:40.80,h:11.88,a:13.8,b:15.1},
    {x:3.57,y:30.37,w:15.18,h:11.88,a:15.1,b:15.8},
    {x:74.75,y:42.21,w:21.12,h:11.88,a:18.6,b:19.6},
    {x:3.57,y:54.22,w:25.32,h:11.88,a:19.6,b:20.4},
    {x:30.23,y:54.22,w:15.40,h:11.88,a:20.5,b:21.4},
    {x:46.97,y:54.22,w:6.58,h:11.88,a:21.5,b:22.2},
    {x:68.26,y:54.22,w:25.09,h:11.88,a:22.3,b:23.6},
    {x:54.89,y:54.22,w:12.04,h:11.88,a:24.0,b:24.9},
    {x:3.57,y:66.06,w:10.66,h:11.88,a:25.0,b:25.9},
    {x:26.75,y:89.75,w:52.78,h:11.88,a:26.5,b:29.1},
  ].map(m=>{
    const el=element("div","brief-hl");
    el.style.left=m.x+"%";
    el.style.top=(m.y-m.h+0.8)+"%";
    el.style.width=m.w+"%";
    el.style.height=m.h+"%";
    briefLines.append(el);
    return {...m,el};
  });
  briefZoom.append(bzImg,briefLines);
  briefStage.append(briefSpread,briefZoom);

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
      const local=time-page.scene.start;
      if(page.briefStage==="spread"){
        const boxP=reduced?1:ramp(time,page.end-2.4,page.end-.6);
        briefSpread.style.opacity="1";
        briefSpread.style.transform="scale(1)";
        bp1.style.opacity="1";
        briefBox.style.opacity=String(boxP);
        briefZoom.style.opacity="0";
        briefZoom.style.transform="scale(.86)";
        briefMarks.forEach(m=>{m.el.style.opacity="0";m.el.style.transform="scaleX(0)";});
      } else {
        const z=reduced?1:ramp(time-page.at,0,1.25);
        briefSpread.style.opacity=String(Math.max(0,1-z*1.15));
        briefSpread.style.transform="scale("+(1+z*1.15)+")";
        bp1.style.opacity=String(Math.max(0,1-z*1.6));
        briefBox.style.opacity="1";
        briefZoom.style.opacity=String(z);
        briefZoom.style.transform="scale("+(.88+.12*z)+")";
        briefMarks.forEach(m=>{
          const p=reduced?Number(local>=m.a):ramp(local,m.a,m.b);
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
      // Timed strictly to the chapter card (page.at..page.end):
      // 0..7.0: C, S, O, T appear in rhythm with "Collection, Selection, Organisation, and Transformation."
      // 7.1..9.4: S/O/T fade and C expands to COLLECTION.
      // 9.5..11.5: COLLECTION glides up-left as the site drawing enters on the right.
      const select=reduced?Number(t>=7.2):ramp(t,7.1,8.45);
      grid.style.opacity=String(select>=1?0:1);
      letters.forEach((cell,i)=>{
        const arrive=reduced?1:ramp(t,1.15+i*1.15,2.25+i*1.15);
        cell.style.opacity=String((.12+.88*arrive)*(i?1-select:1-ramp(select,.82,1)));
        cell.style.transform="translateY("+((1-arrive)*(i%2?-14:14))+"px)";
        cell.firstChild.style.transform="translateY("+(i===0?select*12:0)+"px) scale("+(i===0?1+.24*select:1)+")";
      });
      grid.querySelectorAll(".word-label").forEach(label=>label.style.opacity=String(1-select));
      incoming.style.opacity=String(ramp(select,.82,1));
      const settle=reduced?Number(t>=10.2):ramp(t,9.55,11.45);
      if(widthAtMeasurement!==field.clientWidth){
        widthAtMeasurement=field.clientWidth;
        scaleAtSwap=1.24*parseFloat(getComputedStyle(letters[0].firstChild).fontSize)/parseFloat(getComputedStyle(incoming).fontSize);
      }
      const settleLetter=reduced?1:ramp(t,8.35,9.3);
      const scale=(scaleAtSwap+(1-scaleAtSwap)*settleLetter)*(1-.67*settle);
      incoming.style.transformOrigin="left center";
      incoming.style.transform="translateY("+(-28*settle)+"%) scale("+scale+")";
      drawing.style.opacity=String(settle);
      drawing.style.transform="translateX("+((1-settle)*4)+"%)";
      const reveal=reduced?select:ramp(t,8.35,9.65);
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

