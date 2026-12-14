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
  imageWindow.append(priorDrawing,detail);figure.append(imageWindow,caption);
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
      detail.src=page.image;
      const sameSeries=page.analysis&&previous?.analysis?.series===page.analysis.series;
      priorDrawing.hidden=!sameSeries;
      if(sameSeries)priorDrawing.src=previous.image;
      detail.style.opacity="1";
      detail.alt=study.sheet;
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

