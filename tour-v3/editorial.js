const steps = [
  ["Collection", "Read the brief, the campus, the archive and the existing building."],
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
// Cue anchors. `key` is a cue index or a RegExp matched against the cue's English text.
// cueT returns the ABSOLUTE tour time of that cue at fraction f of its duration, so every
// annotation stays locked to the voice whenever the narration is rebuilt.
function cueIndex(page,key){
  const cues=page.scene.cues||[];
  if(typeof key==="number")return key>=0&&key<cues.length?key:-1;
  return cues.findIndex(c=>key.test(c.text));
}
function cueT(page,key,f=0,fallback){
  const i=cueIndex(page,key);
  if(i<0)return fallback??page.at;
  const c=page.scene.cues[i];
  return page.scene.start+c.start+f*(c.end-c.start);
}
// ramp between two cue anchors given as [key,f] pairs (reduced motion -> step at the start anchor)
function cueRamp(page,time,reduced,a,b){
  const ta=cueT(page,a[0],a[1]), tb=cueT(page,b[0],b[1]);
  return reduced?Number(time>=ta):ramp(time,ta,Math.max(ta+.05,tb));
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
    const init = element("span","letter",name[0]);
    const rest = element("span","letter-rest",name.slice(1).toUpperCase());
    column.append(init,rest);
    grid.append(column);
    return {cell:column,init,rest,len:name.length-1};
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
  // Strictly left-to-right red underlines anchored directly in Page 2 % coordinates
  // (word extents measured from the ink of brief-official-2.webp so every mark covers whole words),
  // timed by CUE anchors [cue text RegExp, fraction] so script rewrites never shift them.
  const Q_HQ=/define the headquarters/, Q_EXP=/experience as post-?graduate/, Q_LIST=/seminar spaces/, Q_EXH=/exhibition space/, Q_SHARE=/sharing the same/;
  const briefMarks=[
    {x:54.27,y:17.87,w:32.55,h:1.94,a:[Q_HQ,.62],b:[Q_HQ,.88]},     // Headquarters for the Preservation of the
    {x:13.18,y:19.81,w:12.52,h:1.94,a:[Q_HQ,.88],b:[Q_HQ,1]},       // UMIST Campus.
    {x:13.18,y:21.75,w:33.90,h:1.94,a:[Q_EXP,.08],b:[Q_EXP,.95]},   // your experience as post-graduate students
    {x:80.45,y:21.75,w:6.40,h:1.94,a:[Q_LIST,0],b:[Q_LIST,.17]},    // lectures
    {x:13.18,y:23.72,w:20.67,h:1.94,a:[Q_LIST,.12],b:[Q_LIST,.36]}, // to relatively small cohort,
    {x:34.45,y:23.72,w:12.75,h:1.94,a:[Q_LIST,.37],b:[Q_LIST,.60]}, // seminar spaces,
    {x:47.80,y:23.72,w:5.70,h:1.94,a:[Q_LIST,.62],b:[Q_LIST,.75]},  // offices,
    {x:54.10,y:23.72,w:10.05,h:1.94,a:[Q_LIST,.77],b:[Q_LIST,1]},   // a small café,
    {x:64.80,y:23.72,w:20.45,h:1.94,a:[Q_EXH,0],b:[Q_EXH,.48]},     // a space for an exhibition,
    {x:13.18,y:25.66,w:8.92,h:1.94,a:[Q_EXH,.55],b:[Q_EXH,1]},      // small shop,
    {x:31.67,y:29.53,w:42.11,h:1.94,a:[Q_SHARE,.12],b:[Q_SHARE,1]}, // some of these activities can occupy the same spaces.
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

  // C05-02 Continuous circular-to-rectangular red guide line morph (natural 4K drone-24 photo -> figure-34 diagram)
  const colStage=element("div","column-stage");
  colStage.hidden=true;
  const colPhoto=element("img","");colPhoto.src="tour-v3/plates/drone-24-columns.webp";colPhoto.alt="Ground-floor circular colonnade shifting into upper rectangular pier";
  const colDiag=element("img","");colDiag.src="tour-v3/research/figure-34-print.webp";colDiag.alt="Circular to rectangular column transition diagram";
  const NS="http://www.w3.org/2000/svg";
  // ---- shared helper: a dashed outline that DRAWS on (mask stroke animated via pathLength=100) ----
  let maskSeq=0;
  const drawnDash=(tag,attrs,{stroke="#c83520",sw=6,dash="16 10",fill=null}={})=>{
    const id="edm"+(++maskSeq);
    const a=Object.entries(attrs).map(([k,v])=>`${k}="${v}"`).join(" ");
    const fillEl=fill?`<${tag} ${a} class="edm-fill" fill="${stroke}" fill-opacity="${fill}" stroke="none" opacity="0"/>`:"";
    return `${fillEl}<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><${tag} ${a} class="edm-m" fill="none" stroke="#fff" stroke-width="${sw+16}" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/></mask><${tag} ${a} fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${dash}" stroke-linecap="round" mask="url(#${id})"/>`;
  };
  // set the draw progress of the n-th drawnDash inside a <g>
  const setDash=(g,p)=>{
    const m=g.querySelector(".edm-m"); if(m)m.style.strokeDashoffset=String(100*(1-p));
    const f=g.querySelector(".edm-fill"); if(f)f.style.opacity=String(p);
    g.style.opacity=p>.005?"1":"0";
  };

  const colSvg=document.createElementNS(NS,"svg");
  colSvg.setAttribute("viewBox","0 0 1501 1019");
  colSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  colSvg.innerHTML=`<defs><marker id="col-arr" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto"><path d="M1,1.5 L10.5,6 L1,10.5 L3.4,6 Z" fill="#c83520"/></marker></defs>
    <path id="col-line-l" fill="none" stroke="#c83520" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#col-arr)"/>
    <path id="col-line-r" fill="none" stroke="#c83520" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#col-arr)"/>
    <g font-family="Inter,Arial,sans-serif" font-weight="700" font-size="24" letter-spacing="2.2">
      <g id="col-tag-rect" opacity="0"><rect x="514" y="64" width="316" height="44" rx="5" fill="#181816" fill-opacity=".86"/>
      <text x="672" y="94" text-anchor="middle" fill="#ffffff">RECTANGULAR ABOVE</text></g>
      <g id="col-tag-circ" opacity="0"><rect x="514" y="654" width="268" height="44" rx="5" fill="#c83520" fill-opacity=".92"/>
      <text x="648" y="684" text-anchor="middle" fill="#ffffff">CIRCULAR BELOW</text></g>
    </g>`;
  const colLineL=colSvg.querySelector("#col-line-l");
  const colLineR=colSvg.querySelector("#col-line-r");
  const colTagRect=colSvg.querySelector("#col-tag-rect"), colTagCirc=colSvg.querySelector("#col-tag-circ");
  colStage.append(colPhoto,colDiag,colSvg);

  // C02-01 Urban context: Piccadilly Station dashed box + link -> MSA (our school) dashed box + link to Staff House
  const urbStage=element("div","urban-stage");
  urbStage.hidden=true;
  const urbImg=element("img","");urbImg.src="tour-v3/research/figure-02-print.webp";urbImg.alt="Urban context map of central Manchester and UMIST";
  const urbSvg=document.createElementNS(NS,"svg");
  urbSvg.setAttribute("viewBox","0 0 1910 1352");
  urbSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  urbSvg.innerHTML=`<defs>
      <mask id="mask-pic" maskUnits="userSpaceOnUse" x="0" y="0" width="1910" height="1352"><rect id="mask-pic-r" x="-95" y="-44" width="190" height="88" rx="4" fill="none" stroke="#fff" stroke-width="24" stroke-dasharray="560" stroke-dashoffset="560" transform="translate(755,250) rotate(21)"/></mask>
      <mask id="mask-msa" maskUnits="userSpaceOnUse" x="0" y="0" width="1910" height="1352"><rect id="mask-msa-r" x="-43" y="-37" width="86" height="74" rx="4" fill="none" stroke="#fff" stroke-width="24" stroke-dasharray="324" stroke-dashoffset="324" transform="translate(378,676) rotate(-24)"/></mask>
    </defs>
    <!-- Piccadilly Station dashed box + fill + connector to Staff House -->
    <rect id="urb-pic-fill" x="-95" y="-44" width="190" height="88" rx="4" fill="#c83520" fill-opacity=".16" transform="translate(755,250) rotate(21)" opacity="0"/>
    <g mask="url(#mask-pic)"><rect x="-95" y="-44" width="190" height="88" rx="4" fill="none" stroke="#c83520" stroke-width="7" stroke-dasharray="18 11" transform="translate(755,250) rotate(21)"/></g>
    <path id="urb-pic-line" d="M 726 292 L 642 421" fill="none" stroke="#c83520" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="165" stroke-dashoffset="165"/>
    <polygon id="urb-pic-head" points="0,0 -22,-10 -16,0 -22,10" fill="#c83520" transform="translate(636,430) rotate(123)" opacity="0"/>
    <g id="urb-pic-tag" opacity="0">
      <rect x="760" y="134" width="262" height="40" rx="5" fill="#c83520"/>
      <text x="891" y="161" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="20" letter-spacing="1.2">PICCADILLY STATION</text>
    </g>
    <!-- MSA (Our School) dashed box + fill + diagonal connector back to Staff House -->
    <rect id="urb-msa-fill" x="-43" y="-37" width="86" height="74" rx="4" fill="#c83520" fill-opacity=".18" transform="translate(378,676) rotate(-24)" opacity="0"/>
    <g mask="url(#mask-msa)"><rect x="-43" y="-37" width="86" height="74" rx="4" fill="none" stroke="#c83520" stroke-width="7" stroke-dasharray="15 10" transform="translate(378,676) rotate(-24)"/></g>
    <path id="urb-msa-line" d="M 412 642 L 609 459" fill="none" stroke="#c83520" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="282" stroke-dashoffset="282"/>
    <polygon id="urb-msa-head" points="0,0 -22,-10 -16,0 -22,10" fill="#c83520" transform="translate(618,450) rotate(-43)" opacity="0"/>
    <g id="urb-msa-tag" opacity="0">
      <rect x="124" y="654" width="160" height="40" rx="5" fill="#181816"/>
      <text x="204" y="681" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="20" letter-spacing="1.2">OUR SCHOOL</text>
    </g>
    <!-- Staff House site anchor pulse -->
    <circle id="urb-site-ring" cx="628" cy="439" r="26" fill="none" stroke="#c83520" stroke-width="5" opacity="0"/>
    <circle id="urb-site-dot" cx="628" cy="439" r="8.5" fill="#c83520" stroke="#fff" stroke-width="3" opacity="0"/>`;
  const uMaskPic=urbSvg.querySelector("#mask-pic-r"), uPicFill=urbSvg.querySelector("#urb-pic-fill"), uPicLine=urbSvg.querySelector("#urb-pic-line"), uPicHead=urbSvg.querySelector("#urb-pic-head"), uPicTag=urbSvg.querySelector("#urb-pic-tag");
  const uMaskMsa=urbSvg.querySelector("#mask-msa-r"), uMsaFill=urbSvg.querySelector("#urb-msa-fill"), uMsaLine=urbSvg.querySelector("#urb-msa-line"), uMsaHead=urbSvg.querySelector("#urb-msa-head"), uMsaTag=urbSvg.querySelector("#urb-msa-tag");
  const uSiteRing=urbSvg.querySelector("#urb-site-ring"), uSiteDot=urbSvg.querySelector("#urb-site-dot");
  urbStage.append(urbImg,urbSvg);

  // C02-02 Surrounding buildings: Sackville St. Building (1902) -> Renold / Sister (1962) -> Jackson's Mill (c. 1827)
  const ctxStage=element("div","context-stage");
  ctxStage.hidden=true;
  const ctxImg=element("img","");ctxImg.src="tour-v3/research/figure-03-print.webp";ctxImg.alt="Surrounding buildings and visual context around Staff House";
  const ctxSvg=document.createElementNS(NS,"svg");
  ctxSvg.setAttribute("viewBox","0 0 1910 1352");
  ctxSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  ctxSvg.innerHTML=`<defs>
      <mask id="mask-sack" maskUnits="userSpaceOnUse" x="0" y="0" width="1910" height="1352"><rect id="mask-sack-r" x="-101" y="-68" width="202" height="136" rx="4" fill="none" stroke="#fff" stroke-width="24" stroke-dasharray="680" stroke-dashoffset="680" transform="translate(246,311) rotate(-22)"/></mask>
      <mask id="mask-ren" maskUnits="userSpaceOnUse" x="0" y="0" width="1910" height="1352"><rect id="mask-ren-r" x="-55" y="-33" width="110" height="66" rx="4" fill="none" stroke="#fff" stroke-width="24" stroke-dasharray="356" stroke-dashoffset="356" transform="translate(356,515) rotate(-21)"/></mask>
      <mask id="mask-jack" maskUnits="userSpaceOnUse" x="0" y="0" width="1910" height="1352"><rect id="mask-jack-r" x="-28" y="-43" width="56" height="86" rx="3" fill="none" stroke="#fff" stroke-width="24" stroke-dasharray="292" stroke-dashoffset="292" transform="translate(512,562) rotate(-26.5)"/></mask>
    </defs>
    <!-- 1. Sackville Street Building (1902) -->
    <rect id="ctx-sack-fill" x="-101" y="-68" width="202" height="136" rx="4" fill="#c83520" fill-opacity=".16" transform="translate(246,311) rotate(-22)" opacity="0"/>
    <g mask="url(#mask-sack)"><rect x="-101" y="-68" width="202" height="136" rx="4" fill="none" stroke="#c83520" stroke-width="6.5" stroke-dasharray="18 11" transform="translate(246,311) rotate(-22)"/></g>
    <g id="ctx-sack-tag" opacity="0">
      <rect x="82" y="172" width="330" height="38" rx="5" fill="#c83520"/>
      <text x="247" y="198" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="19" letter-spacing="1">SACKVILLE ST. BUILDING · 1902</text>
    </g>
    <!-- 2. Renold Building / Sister (1962) -->
    <rect id="ctx-ren-fill" x="-55" y="-33" width="110" height="66" rx="4" fill="#c83520" fill-opacity=".17" transform="translate(356,515) rotate(-21)" opacity="0"/>
    <g mask="url(#mask-ren)"><rect x="-55" y="-33" width="110" height="66" rx="4" fill="none" stroke="#c83520" stroke-width="6.5" stroke-dasharray="15 9" transform="translate(356,515) rotate(-21)"/></g>
    <g id="ctx-ren-tag" opacity="0">
      <rect x="78" y="496" width="212" height="38" rx="5" fill="#181816"/>
      <text x="184" y="522" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="19" letter-spacing="1">RENOLD · SISTER</text>
    </g>
    <!-- 3. Jackson's Mill (c. 1827, oldest campus industrial survivor) -->
    <rect id="ctx-jack-fill" x="-28" y="-43" width="56" height="86" rx="3" fill="#c83520" fill-opacity=".18" transform="translate(512,562) rotate(-26.5)" opacity="0"/>
    <g mask="url(#mask-jack)"><rect x="-28" y="-43" width="56" height="86" rx="3" fill="none" stroke="#c83520" stroke-width="6" stroke-dasharray="13 8" transform="translate(512,562) rotate(-26.5)"/></g>
    <g id="ctx-jack-tag" opacity="0">
      <rect x="576" y="554" width="272" height="38" rx="5" fill="#c83520"/>
      <text x="712" y="580" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="19" letter-spacing="1">JACKSON’S MILL · c. 1827</text>
    </g>
    <!-- 3 converging morph echoes (Sackville, Renold, Jackson's Mill -> solid red L-shaped Staff House) -->
    <polygon id="ctx-morph-0" fill="#c83520" stroke="#c83520" stroke-width="4" stroke-linejoin="round" opacity="0"/>
    <polygon id="ctx-morph-1" fill="#c83520" stroke="#c83520" stroke-width="4" stroke-linejoin="round" opacity="0"/>
    <polygon id="ctx-morph-2" fill="#c83520" stroke="#c83520" stroke-width="4" stroke-linejoin="round" opacity="0"/>
    <polygon id="ctx-site-l" points="434,526 507,496 513,511 456,534 464,553 447,560" fill="#c83520" stroke="none" opacity="0"/>`;
  const cMaskSack=ctxSvg.querySelector("#mask-sack-r"), cSackFill=ctxSvg.querySelector("#ctx-sack-fill"), cSackTag=ctxSvg.querySelector("#ctx-sack-tag");
  const cMaskRen=ctxSvg.querySelector("#mask-ren-r"), cRenFill=ctxSvg.querySelector("#ctx-ren-fill"), cRenTag=ctxSvg.querySelector("#ctx-ren-tag");
  const cMaskJack=ctxSvg.querySelector("#mask-jack-r"), cJackFill=ctxSvg.querySelector("#ctx-jack-fill"), cJackTag=ctxSvg.querySelector("#ctx-jack-tag");
  const cMorphs=[ctxSvg.querySelector("#ctx-morph-0"),ctxSvg.querySelector("#ctx-morph-1"),ctxSvg.querySelector("#ctx-morph-2")];
  const cSiteL=ctxSvg.querySelector("#ctx-site-l");
  const rect6=(cx,cy,w,h,deg)=>{
    const rad=deg*Math.PI/180, ca=Math.cos(rad), sa=Math.sin(rad);
    const pt=(x,y)=>[cx+x*ca-y*sa,cy+x*sa+y*ca];
    const hw=w/2, hh=h/2;
    return [pt(-hw,-hh),pt(hw,-hh),pt(hw,-hh*0.1),pt(hw,hh),pt(0,hh),pt(-hw,hh)];
  };
  const cSrcPolys=[
    rect6(246,311,202,136,-22),
    rect6(356,515,110,66,-21),
    rect6(512,562,56,86,-26.5),
  ];
  const cDstL=[[434,526],[507,496],[513,511],[456,534],[464,553],[447,560]];
  ctxStage.append(ctxImg,ctxSvg);

  // C04-01 A frame designed to grow: single red extension volume (incl. stair/lift core) drawn on MODEL 01 -> glides cleanly to MODEL 02 (no arrow, no leftover)
  const growStage=element("div","grow-stage");
  growStage.hidden=true;
  const growImg=element("img","");growImg.src="tour-v3/research/figure-33-print.webp";growImg.alt="Two structural states: Original vs After extension";
  const growSvg=document.createElementNS(NS,"svg");
  growSvg.setAttribute("viewBox","0 0 1911 763");
  growSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  const growVolFaces=`
      <polygon points="280,177 340,144 584,277 658,237 719,271 585,343" fill="#c83520" fill-opacity=".18"/>
      <polygon points="280,177 585,343 585,372 375,257 375,316 280,265" fill="#c83520" fill-opacity=".28"/>
      <polygon points="585,343 719,271 719,300 585,372" fill="#b42a18" fill-opacity=".36"/>
      <polygon points="257,151 320,117 341,129 278,163" fill="#c83520" fill-opacity=".20"/>
      <polygon points="257,151 278,163 278,265 257,253" fill="#c83520" fill-opacity=".30"/>
      <polygon points="278,163 341,129 341,144 278,177" fill="#b42a18" fill-opacity=".38"/>`;
  const growVolOuter="M 257 253 L 257 151 L 320 117 L 341 129 L 341 144 L 584 277 L 658 237 L 719 271 L 719 300 L 585 372 L 375 257 L 375 316 L 278 265 Z";
  const growVolInner="M 257 151 L 278 163 L 341 129 M 278 163 L 278 265 M 278 177 L 585 343 L 719 271 M 585 343 L 585 372 M 375 228 L 434 195 M 375 228 L 375 257";
  growSvg.innerHTML=`
    <g id="grow-mover" opacity="0">
      <g id="grow-fill" opacity="0">${growVolFaces}</g>
      <path id="grow-out-solid" d="${growVolOuter}" fill="none" stroke="#c83520" stroke-width="3.2" stroke-linejoin="round" stroke-dasharray="1680" stroke-dashoffset="1680"/>
      <path id="grow-in-solid" d="${growVolInner}" fill="none" stroke="#c83520" stroke-width="2.2" stroke-linejoin="round" opacity="0"/>
      <path id="grow-dash" d="${growVolOuter} ${growVolInner}" fill="none" stroke="#c83520" stroke-width="3.2" stroke-dasharray="10 6" stroke-linejoin="round" opacity="0"/>
    </g>`;
  const gMover=growSvg.querySelector("#grow-mover"), gFill=growSvg.querySelector("#grow-fill");
  const gOutSolid=growSvg.querySelector("#grow-out-solid"), gInSolid=growSvg.querySelector("#grow-in-solid"), gDash=growSvg.querySelector("#grow-dash");
  growStage.append(growImg,growSvg);

  // C03-01 Archive folio stack: 16 varied 1959 original + 1965 extension blueprints dropping briskly across the full 12.8s window (~0.78s each, zero dead gap)
  const archStage=element("div","archive-stage");
  archStage.hidden=true;
  const archSpec=[
    {src:"tour-v3/research/c03-01.webp",tag:"000132D0 · 1959 MASTER SHEET",at:0,rx:-1.4,tx:-8,ty:-4,fx:0,fy:0},
    {src:"tour-v3/research/archive/arch-02-000207AD.webp",tag:"278/10 · 1959 GROUND FLOOR",at:.78,rx:1.6,tx:10,ty:5,fx:170,fy:25},
    {src:"tour-v3/research/archive/arch-ext-07-00020774.webp",tag:"278/99 · 1965 GROUND EXTENSION",at:1.56,rx:-1.8,tx:-12,ty:6,fx:-160,fy:30},
    {src:"tour-v3/research/archive/arch-03-000207AE.webp",tag:"278/11 · 1959 FIRST FLOOR PLAN",at:2.34,rx:1.2,tx:8,ty:-6,fx:165,fy:-25},
    {src:"tour-v3/research/archive/arch-ext-05-000202D0.webp",tag:"278/100 · 1965 DINING EXTENSION",at:3.12,rx:-1.5,tx:-10,ty:4,fx:-155,fy:-30},
    {src:"tour-v3/research/archive/arch-08-000207B0.webp",tag:"278/12 · 1959 SECOND FLOOR PLAN",at:3.90,rx:1.7,tx:11,ty:3,fx:160,fy:35},
    {src:"tour-v3/research/archive/arch-ext-08-000206E9.webp",tag:"278/101 · 1965 COMMON ROOM & BAR",at:4.68,rx:-1.3,tx:-6,ty:-5,fx:-165,fy:20},
    {src:"tour-v3/research/archive/arch-04-000207BC.webp",tag:"278/13 · 1959 ELEVATIONS",at:5.46,rx:1.8,tx:12,ty:3,fx:160,fy:40},
    {src:"tour-v3/research/archive/arch-ext-01-000202DD.webp",tag:"278/105 · 1965 ELEVATIONS",at:6.24,rx:-1.6,tx:-9,ty:5,fx:-155,fy:-25},
    {src:"tour-v3/research/archive/arch-05-000207BE.webp",tag:"278/14 · 1959 SECTIONS",at:7.02,rx:1.5,tx:9,ty:6,fx:155,fy:-35},
    {src:"tour-v3/research/archive/arch-ext-09-000206E1.webp",tag:"278/102 · 1965 THIRD FLOOR PLAN",at:7.80,rx:-1.7,tx:-11,ty:5,fx:-150,fy:35},
    {src:"tour-v3/research/archive/arch-ext-02-000206DE.webp",tag:"278/101A · 1965 EXTENSION PLAN",at:8.58,rx:1.4,tx:8,ty:-4,fx:165,fy:25},
    {src:"tour-v3/research/archive/arch-06-00021074.webp",tag:"00021074 · CIRCULAR STAIR DETAIL",at:9.36,rx:-1.4,tx:-8,ty:4,fx:-160,fy:30},
    {src:"tour-v3/research/archive/arch-ext-03-00017566.webp",tag:"80/354 · STAFF HOUSE KEY PLANS",at:10.14,rx:1.6,tx:10,ty:-5,fx:160,fy:-25},
    {src:"tour-v3/research/archive/arch-ext-10-000178B8.webp",tag:"80/354 · FOUR-FLOOR PROGRAMME",at:10.92,rx:-1.1,tx:-6,ty:3,fx:-155,fy:25},
    {src:"tour-v3/research/archive/arch-07-000210B4.webp",tag:"000210B4 · 1959 GENERAL FOLIO",at:11.70,rx:-.4,tx:0,ty:0,fx:0,fy:115},
  ];
  const archSheets=archSpec.map((s,i)=>{
    const card=element("div","archive-sheet");
    card.style.zIndex=String(i+1);
    const im=element("img","");im.src=s.src;im.alt=s.tag;im.loading="eager";
    const tg=element("span","archive-tag",s.tag);
    card.append(im,tg);
    archStage.append(card);
    return {card,...s};
  });
  const archCount=element("span","archive-count","ARCHIVE FOLIO · 01 / 16");
  archStage.append(archCount);

  // C03-02 Social Evidence Board: Annotated "The Mechanics Arms" plan + 4 authentic Staff House / Manchester Meeting Place interior photographs
  const socialStage=element("div","social-stage");
  socialStage.hidden=true;
  const socPlanCol=element("div","soc-col");
  const socPlanHead=element("div","soc-head plan");
  socPlanHead.append(element("span","","1960s ARCHIVE · “THE MECHANICS ARMS”"),element("span","","Social Lounge & Bar Plan · 278/1"));
  const socPlanFrame=element("div","soc-plan-frame");
  const socPlanImg=element("img","");
  socPlanImg.src="tour-v3/research/archive/arch-ext-04-000178B7.webp";
  socPlanImg.alt="Archive sketch plan of The Mechanics Arms social lounge bar in Staff House";
  socPlanImg.loading="eager";
  const socZones=[
    {label:"COMMON ROOM",cls:"soc-zone z-left",style:"left:0.6%;top:10.5%;width:9.2%;height:60.0%;",at:.30},
    {label:"BAR & BEVERAGES",cls:"soc-zone z-bot",style:"left:10.2%;top:29.5%;width:26.5%;height:41.0%;",at:.65},
    {label:"LOUNGE BAR · 110 SEATS",cls:"soc-zone z-top",style:"left:37.3%;top:10.5%;width:38.8%;height:39.8%;",at:1.00},
    {label:"DARTS",cls:"soc-zone z-bot",style:"left:68.3%;top:51.0%;width:10.8%;height:19.5%;",at:1.35},
  ].map(z=>{
    const el=element("div",z.cls);
    el.style.cssText=z.style;
    el.append(element("span","soc-zone-lbl",z.label));
    return {el,at:z.at};
  });
  socPlanFrame.append(socPlanImg,...socZones.map(z=>z.el));
  const socPlanMeta=element("div","soc-plan-meta");
  socPlanMeta.innerHTML="<span><b>Original Social Capacity:</b> ~110 seated + 36 standing · Dining, Common Room, Lounge Bar &amp; Games</span><span>UMIST Staff House</span>";
  socPlanCol.append(socPlanHead,socPlanFrame,socPlanMeta);

  const socPhotosCol=element("div","soc-col");
  const socPhotosHead=element("div","soc-head photos");
  socPhotosHead.append(element("span","","LIVED SOCIAL INTERIORS"),element("span","","Staff House · 1960–2024"));
  const socGrid=element("div","soc-grid");
  const socCards=[
    {src:"tour-v3/research/social/int-1960-stair.webp",tag:"1960/61",title:"Original Social Stair",sub:"Terrazzo & glazed landing · MMU Archive",at:.75},
    {src:"tour-v3/research/social/int-mmp-hub.webp",tag:"THE HUB",title:"Refreshment Lounge & Booths",sub:"Manchester Meeting Place · UoM Venue",at:1.40},
    {src:"tour-v3/research/social/int-mmp-seminar.webp",tag:"GATHERING",title:"Workshops & Group Tables",sub:"Active seminar life · Staff House",at:2.05},
    {src:"tour-v3/research/social/int-mmp-meeting.webp",tag:"EXCHANGE",title:"Daylit Meeting Rooms",sub:"Shared rooms overlooking campus · UoM",at:2.70},
  ].map(d=>{
    const card=element("div","soc-card");
    const thumb=element("div","soc-thumb");
    const im=element("img","");im.src=d.src;im.alt=d.title;im.loading="eager";
    thumb.append(im,element("span","soc-tag",d.tag));
    const cap=element("div","soc-cap");
    cap.append(element("span","soc-cap-title",d.title),element("span","soc-cap-sub",d.sub));
    card.append(thumb,cap);
    socGrid.append(card);
    return {card,at:d.at};
  });
  socPhotosCol.append(socPhotosHead,socGrid);
  socialStage.append(socPlanCol,socPhotosCol);

  // S02-04B Animated 1963 Medlock Culvert map: Blue historic open river traces across campus -> erases away -> Magenta underground culvert draws along the 1963 tunnel
  const medStage=element("div","medlock-stage");
  medStage.hidden=true;
  const medImg=element("img","");
  medImg.src="tour-v3/plates/o03-medlock-1963-culvert.webp";
  medImg.alt="July 1963 M.C.O.S.T. Plan No. 3 showing Medlock Culvert diversion";
  medImg.loading="eager";
  const medSvg=document.createElementNS(NS,"svg");
  medSvg.setAttribute("viewBox","0 0 1024 835");
  medSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  const blueD="M 360 212 C 344 244, 314 272, 275 296 C 248 314, 248 338, 276 356 C 300 374, 298 394, 274 418 C 254 440, 272 476, 312 492 C 348 506, 376 476, 404 484 C 430 492, 444 522, 482 536 C 514 546, 538 550, 558 566";
  const magD="M 360 212 L 432 298 L 496 382 C 516 408, 524 432, 514 446 C 502 462, 474 472, 474 488 C 474 504, 496 518, 526 540 L 558 566";
  medSvg.innerHTML=`
    <path d="M 284 138 C 288 176, 318 190, 360 212" fill="none" stroke="#1d82eb" stroke-width="6.5" stroke-linecap="round" opacity=".52"/>
    <path d="M 558 566 C 546 592, 502 622, 464 652" fill="none" stroke="#1d82eb" stroke-width="6.5" stroke-linecap="round" opacity=".52"/>
    <path id="med-ghost" d="${blueD}" fill="none" stroke="#1d82eb" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 9" opacity="0"/>
    <path id="med-blue" d="${blueD}" fill="none" stroke="#1d82eb" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity=".88"/>
    <path id="med-mag-glow" d="${magD}" fill="none" stroke="#e11d74" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
    <path id="med-mag" d="${magD}" fill="none" stroke="#d81b76" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
    <g id="med-bend" opacity="0">
      ${drawnDash("circle",{cx:0,cy:0,r:46},{sw:5,dash:"12 8"})}
      <g id="med-bend-tag" opacity="0"><rect x="-78" y="-86" width="156" height="26" rx="4" fill="#c83520"/>
      <text x="0" y="-68" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="13" letter-spacing=".8" fill="#ffffff">CUT-OFF BEND</text></g>
    </g>
    <g id="med-site" opacity="0">
      <circle cx="305" cy="395" r="8.5" fill="#c83520" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="136" y="381" width="154" height="28" rx="4" fill="#181816" fill-opacity=".90"/>
      <text x="213" y="400" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="13" letter-spacing=".8" fill="#ffffff">4 · STAFF HOUSE</text>
    </g>
    <g id="med-leg-blue" opacity="0">
      <rect x="614" y="170" width="306" height="34" rx="5" fill="#1d82eb" fill-opacity=".94"/>
      <circle cx="632" cy="187" r="5" fill="#ffffff"/>
      <text id="med-leg-blue-t" x="646" y="192" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="13" letter-spacing=".6" fill="#ffffff">HISTORIC SURFACE RIVER MEDLOCK</text>
      <line id="med-leg-strike" x1="644" y1="187" x2="906" y2="187" stroke="#ffffff" stroke-width="2.4" opacity="0"/>
    </g>
    <g id="med-leg-mag" opacity="0">
      <rect x="614" y="212" width="306" height="34" rx="5" fill="#d81b76" fill-opacity=".95"/>
      <circle cx="632" cy="229" r="5" fill="#ffffff"/>
      <text x="646" y="234" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="13" letter-spacing=".6" fill="#ffffff">1963 MEDLOCK CULVERT (BURIED)</text>
    </g>`;
  const medBlue=medSvg.querySelector("#med-blue");
  const medGhost=medSvg.querySelector("#med-ghost");
  const medMag=medSvg.querySelector("#med-mag");
  const medMagGlow=medSvg.querySelector("#med-mag-glow");
  const medSite=medSvg.querySelector("#med-site");
  const medLegBlue=medSvg.querySelector("#med-leg-blue");
  const medLegStrike=medSvg.querySelector("#med-leg-strike");
  const medLegMag=medSvg.querySelector("#med-leg-mag");
  const medBend=medSvg.querySelector("#med-bend"), medBendTag=medSvg.querySelector("#med-bend-tag");
  let medBendPlaced=false;
  medStage.append(medImg,medSvg);

  // O01-01 BIG-style animated isometric diagram: Single L-shaped massing -> 3 vertical slices -> 3 vertical boxes + sandwiched Circulation & Service Cores
  const zoningStage=element("div","zoning-stage");
  zoningStage.hidden=true;
  const zonSvg=document.createElementNS(NS,"svg");
  zonSvg.setAttribute("viewBox","0 0 1360 720");
  zonSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  const zIso=(gx,gy,gz)=>{
    // 180-degree rotated NW isometric view: North face (y=0) & West face (x=0) face directly toward the viewer!
    const u=8.4-gx, v=3.5-gy, S=26.5;
    return [680+(u-v)*.866*S, 366+(u+v)*.445*S-gz*23];
  };
  const zPoly=pts=>pts.map(([x,y])=>`${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const zBox=(x0,x1,y0,y1,z0,z1,cTop,cL,cR,stroke="#181816")=>{
    const p=(x,y,z)=>zIso(x,y,z);
    // Visible faces in NW iso view (-x goes down-right, -y goes down-left):
    // Top face (z=z1), North face (y=y0, facing front-left), West face (x=x0, facing front-right)
    const top=zPoly([p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)]);
    const fN=zPoly([p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1)]); // North face (facing front-left)
    const fW=zPoly([p(x0,y0,z0),p(x0,y1,z0),p(x0,y1,z1),p(x0,y0,z1)]); // West face (facing front-right)
    let floors="";
    for(let fl=1;fl<4;fl++){
      const zf=z0+(z1-z0)*fl/4;
      const a=p(x1,y0,zf), b=p(x0,y0,zf), c=p(x0,y1,zf);
      floors+=`<polyline points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}" fill="none" stroke="${stroke}" stroke-opacity=".22" stroke-width="1"/>`;
    }
    return `<polygon points="${fN}" fill="${cL}" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round"/>`+
           `<polygon points="${fW}" fill="${cR}" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round"/>`+
           `<polygon points="${top}" fill="${cTop}" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round"/>${floors}`;
  };
  const zCutPlane=(pts3d,lbl,bdx=0,bdy=0)=>{
    const pts=pts3d.map(([x,y,z])=>zIso(x,y,z));
    const topMid=[(pts[2][0]+pts[3][0])/2+bdx,(pts[2][1]+pts[3][1])/2+bdy];
    return `<polygon points="${zPoly(pts)}" fill="#c83520" fill-opacity=".20" stroke="#c83520" stroke-width="2.2" stroke-dasharray="7 5"/>`+
           `<rect x="${(topMid[0]-42).toFixed(1)}" y="${(topMid[1]-26).toFixed(1)}" width="84" height="22" rx="4" fill="#c83520"/>`+
           `<text x="${topMid[0].toFixed(1)}" y="${(topMid[1]-11).toFixed(1)}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="11" letter-spacing="1.1" fill="#ffffff">${lbl}</text>`;
  };
  // Subtle site ground diamond
  const zGround=zPoly([zIso(-2.8,-2.8,0),zIso(20.2,-2.8,0),zIso(20.2,11.6,0),zIso(-2.8,11.6,0)]);
  // North approach indicator cleanly positioned on open front-left ground edge (-y = North), well clear of Student Box card
  const zN0=zIso(7.0,-1.0,0), zN1=zIso(7.0,-2.6,0);
  // Neutral alabaster palette (step 1) & coded architectural palette (step 3)
  // Back-to-front painter's order for NW camera (largest gx+gy drawn first, front-most NW corner drawn last)
  const N_TOP="#f3f2ed",N_L="#e0ded7",N_R="#cfcdc5";
  const zSpecs=[
    {id:"z-staff",     x0:13.4,x1:17.2,y0:0,y1:3.6,z0:0,z1:4.0, top:"#875bb8",l:"#6b3fa0",r:"#4f2c7a", dx:-44,dy:-22},
    {id:"z-core-serv", x0:12.0,x1:13.4,y0:0,y1:3.6,z0:0,z1:4.0, top:"#df4b36",l:"#c83520",r:"#9f2716", dx:-20,dy:-10},
    {id:"z-student",   x0:4.2,x1:12.0,y0:0,y1:3.6,z0:0,z1:4.0, top:"#3b7ac4",l:"#1e5aa8",r:"#14417d", dx:0,dy:0},
    {id:"z-visitor",   x0:0,x1:4.2,y0:3.6,y1:9.0,z0:0,z1:4.0, top:"#ea8644",l:"#d96b27",r:"#b35217", dx:74,dy:-14},
    {id:"z-core-main", x0:0,x1:4.2,y0:0,y1:3.6,z0:0,z1:4.0, top:"#55554f",l:"#3a3a38",r:"#2a2a28", dx:26,dy:13},
  ];
  const zBlocksHtml=zSpecs.map(b=>`
    <g id="${b.id}">
      <g class="zb-neutral">${zBox(b.x0,b.x1,b.y0,b.y1,b.z0,b.z1,N_TOP,N_L,N_R,"#242420")}</g>
      <g class="zb-color" opacity="0">${zBox(b.x0,b.x1,b.y0,b.y1,b.z0,b.z1,b.top,b.l,b.r,"#181816")}</g>
    </g>`).join("");
  const c1Html=zCutPlane([[-.9,3.6,-.2],[5.1,3.6,-.2],[5.1,3.6,5.2],[-.9,3.6,5.2]],"SLICE 01",26,-4);
  const c2Html=zCutPlane([[4.2,-.9,-.2],[4.2,4.6,-.2],[4.2,4.6,5.2],[4.2,-.9,5.2]],"SLICE 02",-26,-8);
  const c3Html=zCutPlane([[12.7,-.9,-.2],[12.7,4.6,-.2],[12.7,4.6,5.2],[12.7,-.9,5.2]],"SLICE 03",0,-6);
  zonSvg.innerHTML=`
    <defs>
      <marker id="zn-arr" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
        <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="#5c5a54" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>
    <rect width="1360" height="720" fill="#ffffff"/>
    <g transform="translate(54 34)">
      <rect x="0" y="6" width="20" height="3" fill="#c83520"/>
      <text x="28" y="13" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="12" letter-spacing="1.8" fill="#c83520">ORGANISATION  /  MASSING STRATEGY</text>
      <text x="0" y="40" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="25" fill="#181816">Three Cuts, Three Vertical Boxes</text>
    </g>
    <g id="z-step-pill" transform="translate(1002 42)">
      <rect x="0" y="0" width="304" height="32" rx="16" fill="#181816"/>
      <circle cx="18" cy="16" r="4.5" fill="#c83520"/>
      <text id="z-step-txt" x="32" y="20.5" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="11.5" letter-spacing="1.2" fill="#ffffff">01 · UNIFIED L-SHAPED VOLUME</text>
    </g>
    <polygon points="${zGround}" fill="#fafaf7" stroke="#e4e3dc" stroke-width="1.2"/>
    <g font-family="Inter,Arial,sans-serif" fill="#5c5a54">
      <line x1="${zN0[0].toFixed(1)}" y1="${zN0[1].toFixed(1)}" x2="${zN1[0].toFixed(1)}" y2="${zN1[1].toFixed(1)}" stroke="#5c5a54" stroke-width="1.6" marker-end="url(#zn-arr)"/>
      <text x="${(zN1[0]-10).toFixed(1)}" y="${(zN1[1]+16).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.2">NORTH · CAMPUS APPROACH</text>
    </g>
    <g id="z-blocks">${zBlocksHtml}</g>
    <g id="z-cut-1" opacity="0">${c1Html}</g>
    <g id="z-cut-2" opacity="0">${c2Html}</g>
    <g id="z-cut-3" opacity="0">${c3Html}</g>
    <g id="z-callouts" font-family="Inter,Arial,sans-serif">
      <!-- 03 Staff Box (East Wing, Purple, Top-Left) -->
      <g id="zc-staff" opacity="0">
      <polyline points="424,192 346,192 346,174" fill="none" stroke="#6b3fa0" stroke-width="2"/>
      <circle cx="424" cy="192" r="5" fill="#6b3fa0" stroke="#ffffff" stroke-width="1.8"/>
      <rect x="44" y="136" width="302" height="78" rx="6" fill="#ffffff" stroke="#6b3fa0" stroke-width="1.8"/>
      <rect x="44" y="136" width="302" height="24" rx="5" fill="#6b3fa0"/>
      <text x="56" y="152" font-weight="700" font-size="11.5" letter-spacing="1" fill="#ffffff">03 · STAFF BOX (EAST)</text>
      <text x="56" y="178" font-weight="600" font-size="11.5" fill="#181816">GF–2F Offices · 3F Lecture Theatre</text>
      <text x="56" y="196" font-size="10.5" fill="#5c5a54">Retained East Core · Students’ Union Link</text>
      </g>

      <!-- Service Core (Crimson, Top-Center) -->
      <g id="zc-serv" opacity="0">
      <polyline points="524,228 524,174 560,152" fill="none" stroke="#c83520" stroke-width="2"/>
      <circle cx="524" cy="228" r="5" fill="#c83520" stroke="#ffffff" stroke-width="1.8"/>
      <rect x="520" y="94" width="292" height="58" rx="6" fill="#ffffff" stroke="#c83520" stroke-width="1.6"/>
      <rect x="520" y="94" width="292" height="22" rx="5" fill="#c83520"/>
      <text x="532" y="109" font-weight="700" font-size="11" letter-spacing=".9" fill="#ffffff">RED SERVICE CORE</text>
      <text x="532" y="136" font-weight="600" font-size="11.5" fill="#181816">WCs &amp; Tea Points · Buffers Student &amp; Staff</text>
      </g>

      <!-- 01 Visitor Box (SW Wing, Orange, Top-Right) -->
      <g id="zc-visitor" opacity="0">
      <polyline points="962,292 962,162 980,162" fill="none" stroke="#d96b27" stroke-width="2"/>
      <circle cx="962" cy="292" r="5" fill="#d96b27" stroke="#ffffff" stroke-width="1.8"/>
      <rect x="980" y="122" width="336" height="78" rx="6" fill="#ffffff" stroke="#d96b27" stroke-width="1.8"/>
      <rect x="980" y="122" width="336" height="24" rx="5" fill="#d96b27"/>
      <text x="992" y="138" font-weight="700" font-size="11.5" letter-spacing="1" fill="#ffffff">01 · VISITOR BOX (SOUTH-WEST)</text>
      <text x="992" y="164" font-weight="600" font-size="11.5" fill="#181816">GF Café &amp; Shop · 1F UMIST Heritage Exhibition</text>
      <text x="992" y="182" font-size="10.5" fill="#5c5a54">2F–3F Student Galleries · SW Garden Entry</text>
      </g>

      <!-- 02 Student Box (Centre, Blue, Bottom-Left) -->
      <g id="zc-student" opacity="0">
      <polyline points="622,334 398,334 372,412" fill="none" stroke="#1e5aa8" stroke-width="2"/>
      <circle cx="622" cy="334" r="5" fill="#1e5aa8" stroke="#ffffff" stroke-width="1.8"/>
      <rect x="44" y="388" width="328" height="78" rx="6" fill="#ffffff" stroke="#1e5aa8" stroke-width="1.8"/>
      <rect x="44" y="388" width="328" height="24" rx="5" fill="#1e5aa8"/>
      <text x="56" y="404" font-weight="700" font-size="11.5" letter-spacing="1" fill="#ffffff">02 · STUDENT BOX (CENTRE)</text>
      <text x="56" y="430" font-weight="600" font-size="11.5" fill="#181816">GF Lobby &amp; Lounge · 1F Seminars · 2F Workshops</text>
      <text x="56" y="448" font-size="10.5" fill="#5c5a54">3F Gallery &amp; Multipurpose Hall · North Entry</text>
      </g>

      <!-- Main Circulation Core (between Visitor & Student, Charcoal, Bottom-Right) -->
      <g id="zc-circ" opacity="0">
      <polyline points="824,412 940,478 978,478" fill="none" stroke="#3a3a38" stroke-width="2"/>
      <circle cx="824" cy="412" r="5" fill="#3a3a38" stroke="#ffffff" stroke-width="1.8"/>
      <rect x="978" y="442" width="328" height="78" rx="6" fill="#ffffff" stroke="#3a3a38" stroke-width="1.8"/>
      <rect x="978" y="442" width="328" height="24" rx="5" fill="#3a3a38"/>
      <text x="990" y="458" font-weight="700" font-size="11" letter-spacing=".9" fill="#ffffff">MAIN CIRCULATION CORE</text>
      <text x="990" y="484" font-weight="600" font-size="11.5" fill="#181816">Feature Stair · Lift · Step-free Mill Link</text>
      <text x="990" y="502" font-size="10.5" fill="#5c5a54">Between the Visitor &amp; Student Boxes</text>
      </g>
    </g>`;
  const zBlockEls=zSpecs.map(b=>{
    const g=zonSvg.querySelector("#"+b.id);
    return {g,col:g.querySelector(".zb-color"),dx:b.dx,dy:b.dy};
  });
  const zCut1=zonSvg.querySelector("#z-cut-1");
  const zCut2=zonSvg.querySelector("#z-cut-2");
  const zCut3=zonSvg.querySelector("#z-cut-3");
  const zCalls={visitor:zonSvg.querySelector("#zc-visitor"),student:zonSvg.querySelector("#zc-student"),staff:zonSvg.querySelector("#zc-staff"),circ:zonSvg.querySelector("#zc-circ"),serv:zonSvg.querySelector("#zc-serv")};
  // which card reveals which block (blocks stay dimmed until their card appears)
  const zBlockCard={"z-staff":"staff","z-core-serv":"serv","z-student":"student","z-visitor":"visitor","z-core-main":"circ"};
  zSpecs.forEach((b,i)=>{zBlockEls[i].card=zBlockCard[b.id];});
  const zStepTxt=zonSvg.querySelector("#z-step-txt");
  zoningStage.append(zonSvg);

  // S02-06 Pure 2-Figure In-Place 4-Stage Evolution (ONE Plan on left + ONE Elevation on right, evolving I -> II -> III -> IV in place, zero extra headers!)
  const moduleStage=element("div","module-stage");
  moduleStage.hidden=true;
  const modSvg=document.createElementNS(NS,"svg");
  modSvg.setAttribute("viewBox","0 0 1320 640");
  modSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  const U=29, px0=96, py0=154, ex0=730, ey0=184, h12=38.4, h10=32.0, h2=9.0;
  // Build Plan 10x10 white grid lines inside L-footprint
  let planGrid="";
  for(let k=1;k<17;k++){
    const x=px0+k*U, yEnd=k<=3?py0+7*U:py0+3*U;
    planGrid+=`<line x1="${x}" y1="${py0}" x2="${x}" y2="${yEnd}"/>`;
  }
  for(let j=1;j<7;j++){
    const y=py0+j*U, xEnd=j<=3?px0+17*U:px0+3*U;
    planGrid+=`<line x1="${px0}" y1="${y}" x2="${xEnd}" y2="${y}"/>`;
  }
  // Build Plan Stage IV hatched outer bay subdivisions (N + W + short S return)
  let hatchDivs="";
  for(let k=0;k<=17;k++) hatchDivs+=`<line x1="${px0+k*U}" y1="${py0-U}" x2="${px0+k*U}" y2="${py0}"/>`;
  for(let j=0;j<=7;j++) hatchDivs+=`<line x1="${px0-U}" y1="${py0+j*U}" x2="${px0}" y2="${py0+j*U}"/>`;
  for(let k=0;k<=3;k++) hatchDivs+=`<line x1="${px0+k*U}" y1="${py0+7*U}" x2="${px0+k*U}" y2="${py0+8*U}"/>`;
  // Build Elevation 16 vertical 10' bay lines
  let elevGridV="";
  for(let k=1;k<17;k++){
    const x=ex0+k*U;
    elevGridV+=`<line x1="${x}" y1="${ey0}" x2="${x}" y2="${(ey0+3*h12+h10).toFixed(1)}"/>`;
  }
  const ey1=ey0+h12, ey2=ey0+2*h12, ey3=ey0+3*h12, ey4=ey3+h10, ey5=ey4+h2;
  let elevHatchV="";
  for(let k=1;k<17;k++) elevHatchV+=`<line x1="${ex0+k*U}" y1="${ey4.toFixed(1)}" x2="${ex0+k*U}" y2="${ey5.toFixed(1)}"/>`;
  modSvg.innerHTML=`
    <defs>
      <pattern id="mod-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="7" height="7" fill="#d8d7d2"/>
        <line x1="0" y1="0" x2="0" y2="7" stroke="#232320" stroke-width="1.6"/>
      </pattern>
      <marker id="mod-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M1.5,1.5 L8.5,5 L1.5,8.5" fill="none" stroke="#181816" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>
    <rect width="1320" height="640" fill="#ffffff"/>

    <!-- LEFT FIGURE: ONE PLAN EVOLVING IN PLACE (I -> II -> III -> IV) -->
    <g id="mp-all">
      <!-- Stage IV: Hatched +10' outer bay (N / W / short S return) -->
      <g id="mp-s4" opacity="0">
        <path d="M ${px0-U} ${py0-U} H ${px0+17*U} V ${py0} H ${px0} V ${py0+7*U} H ${px0+3*U} V ${py0+8*U} H ${px0-U} Z" fill="url(#mod-hatch)" stroke="#181816" stroke-width="1.4"/>
        <g stroke="#181816" stroke-width="1.05" opacity=".72">${hatchDivs}</g>
        <!-- Outward expansion arrows -->
        <g stroke="#181816" stroke-width="1.5" marker-end="url(#mod-arr)">
          <line x1="${px0+3*U}" y1="${py0-U-4}" x2="${px0+3*U}" y2="${py0-U-28}"/>
          <line x1="${px0+9*U}" y1="${py0-U-4}" x2="${px0+9*U}" y2="${py0-U-28}"/>
          <line x1="${px0+15*U}" y1="${py0-U-4}" x2="${px0+15*U}" y2="${py0-U-28}"/>
          <line x1="${px0-U-4}" y1="${py0+2*U}" x2="${px0-U-28}" y2="${py0+2*U}"/>
          <line x1="${px0-U-4}" y1="${py0+5.5*U}" x2="${px0-U-28}" y2="${py0+5.5*U}"/>
          <line x1="${px0+1.2*U}" y1="${py0+8*U+4}" x2="${px0+1.2*U}" y2="${py0+8*U+28}"/>
        </g>
      </g>
      <!-- Stage I: Solid black L-shaped footprint -->
      <path d="M ${px0} ${py0} H ${px0+17*U} V ${py0+3*U} H ${px0+3*U} V ${py0+7*U} H ${px0} Z" fill="#181816"/>
      <!-- Stage II: Three bays deep bidirectional lines + arrows -->
      <g id="mp-s2" opacity="0">
        <g stroke="#181816" stroke-width="1.5" marker-start="url(#mod-arr)" marker-end="url(#mod-arr)">
          <line x1="${px0-28}" y1="${py0+U}" x2="${px0+17*U+28}" y2="${py0+U}"/>
          <line x1="${px0-28}" y1="${py0+2*U}" x2="${px0+17*U+28}" y2="${py0+2*U}"/>
          <line x1="${px0+U}" y1="${py0-28}" x2="${px0+U}" y2="${py0+7*U+28}"/>
          <line x1="${px0+2*U}" y1="${py0-28}" x2="${px0+2*U}" y2="${py0+7*U+28}"/>
        </g>
        <g stroke="#ffffff" stroke-width="1.6">
          <line x1="${px0}" y1="${py0+U}" x2="${px0+17*U}" y2="${py0+U}"/>
          <line x1="${px0}" y1="${py0+2*U}" x2="${px0+17*U}" y2="${py0+2*U}"/>
          <line x1="${px0+U}" y1="${py0}" x2="${px0+U}" y2="${py0+7*U}"/>
          <line x1="${px0+2*U}" y1="${py0}" x2="${px0+2*U}" y2="${py0+7*U}"/>
        </g>
      </g>
      <!-- Stage III: Full 10' x 10' white structural grid -->
      <g id="mp-s3" stroke="#ffffff" stroke-width="1.45" opacity="0">${planGrid}</g>
      <!-- Minimal stage caption right below Plan -->
      <text id="mp-cap" x="${px0+8.5*U}" y="458" text-anchor="middle" font-family="Inter,'Helvetica Neue',Arial,sans-serif" font-size="16" font-weight="500" fill="#2c2b28">I. L-shaped footprint</text>
    </g>

    <!-- RIGHT FIGURE: ONE ELEVATION EVOLVING IN PLACE (I -> II -> III -> IV) -->
    <g id="me-all">
      <!-- Stage IV: Hatched +2' ground excavation strip + downward arrows -->
      <g id="me-s4" opacity="0">
        <rect x="${ex0}" y="${ey4.toFixed(1)}" width="${17*U}" height="${h2.toFixed(1)}" fill="url(#mod-hatch)" stroke="#181816" stroke-width="1.3"/>
        <g stroke="#181816" stroke-width="1" opacity=".7">${elevHatchV}</g>
        <g stroke="#181816" stroke-width="1.5" marker-end="url(#mod-arr)">
          <line x1="${ex0+2.5*U}" y1="${(ey5+4).toFixed(1)}" x2="${ex0+2.5*U}" y2="${(ey5+30).toFixed(1)}"/>
          <line x1="${ex0+8.5*U}" y1="${(ey5+4).toFixed(1)}" x2="${ex0+8.5*U}" y2="${(ey5+30).toFixed(1)}"/>
          <line x1="${ex0+14.5*U}" y1="${(ey5+4).toFixed(1)}" x2="${ex0+14.5*U}" y2="${(ey5+30).toFixed(1)}"/>
        </g>
        <text x="${ex0+10.2*U}" y="${(ey5+26).toFixed(1)}" font-family="Inter,'Helvetica Neue',Arial,sans-serif" font-size="15.5" font-weight="700" fill="#181816">+2′</text>
      </g>
      <!-- Stage I: Solid black original elevation -->
      <rect x="${ex0}" y="${ey0}" width="${17*U}" height="${(3*h12+h10).toFixed(1)}" fill="#181816"/>
      <!-- Stage II: Four storeys horizontal lines + arrows -->
      <g id="me-s2" opacity="0">
        <g stroke="#181816" stroke-width="1.5" marker-start="url(#mod-arr)" marker-end="url(#mod-arr)">
          <line x1="${ex0-28}" y1="${ey1.toFixed(1)}" x2="${ex0+17*U+28}" y2="${ey1.toFixed(1)}"/>
          <line x1="${ex0-28}" y1="${ey2.toFixed(1)}" x2="${ex0+17*U+28}" y2="${ey2.toFixed(1)}"/>
          <line x1="${ex0-28}" y1="${ey3.toFixed(1)}" x2="${ex0+17*U+28}" y2="${ey3.toFixed(1)}"/>
        </g>
        <g stroke="#ffffff" stroke-width="1.6">
          <line x1="${ex0}" y1="${ey1.toFixed(1)}" x2="${ex0+17*U}" y2="${ey1.toFixed(1)}"/>
          <line x1="${ex0}" y1="${ey2.toFixed(1)}" x2="${ex0+17*U}" y2="${ey2.toFixed(1)}"/>
          <line x1="${ex0}" y1="${ey3.toFixed(1)}" x2="${ex0+17*U}" y2="${ey3.toFixed(1)}"/>
        </g>
      </g>
      <!-- Stage III: Full 10' bay vertical + storey horizontal grid & dimension ticks -->
      <g id="me-s3" opacity="0">
        <g stroke="#ffffff" stroke-width="1.45">
          <line x1="${ex0}" y1="${ey1.toFixed(1)}" x2="${ex0+17*U}" y2="${ey1.toFixed(1)}"/>
          <line x1="${ex0}" y1="${ey2.toFixed(1)}" x2="${ex0+17*U}" y2="${ey2.toFixed(1)}"/>
          <line x1="${ex0}" y1="${ey3.toFixed(1)}" x2="${ex0+17*U}" y2="${ey3.toFixed(1)}"/>
          ${elevGridV}
        </g>
        <g stroke="#5c5a54" stroke-width="1">
          <line x1="${ex0+14*U}" y1="${ey0-14}" x2="${ex0+14*U}" y2="${ey0-4}"/>
          <line x1="${ex0+15*U}" y1="${ey0-14}" x2="${ex0+15*U}" y2="${ey0-4}"/>
          <line x1="${ex0+17*U+6}" y1="${ey0}" x2="${ex0+17*U+14}" y2="${ey0}"/>
          <line x1="${ex0+17*U+6}" y1="${ey1.toFixed(1)}" x2="${ex0+17*U+14}" y2="${ey1.toFixed(1)}"/>
          <line x1="${ex0+17*U+6}" y1="${ey2.toFixed(1)}" x2="${ex0+17*U+14}" y2="${ey2.toFixed(1)}"/>
          <line x1="${ex0+17*U+6}" y1="${ey3.toFixed(1)}" x2="${ex0+17*U+14}" y2="${ey3.toFixed(1)}"/>
          <line id="me-bot-tick" x1="${ex0+17*U+6}" y1="${ey4.toFixed(1)}" x2="${ex0+17*U+14}" y2="${ey4.toFixed(1)}"/>
        </g>
        <g font-family="Inter,'Helvetica Neue',Arial,sans-serif" font-size="13.5" font-weight="500" fill="#2c2b28">
          <text x="${ex0+14.5*U}" y="${ey0-20}" text-anchor="middle">10′</text>
          <text x="${ex0+17*U+22}" y="${(ey0+h12*.5+5).toFixed(1)}">12′</text>
          <text x="${ex0+17*U+22}" y="${(ey1+h12*.5+5).toFixed(1)}">12′</text>
          <text x="${ex0+17*U+22}" y="${(ey2+h12*.5+5).toFixed(1)}">12′</text>
          <text id="me-gf-dim" x="${ex0+17*U+22}" y="${(ey3+h10*.5+5).toFixed(1)}">10′</text>
        </g>
      </g>
      <!-- Minimal stage caption right below Elevation -->
      <text id="me-cap" x="${ex0+8.5*U}" y="458" text-anchor="middle" font-family="Inter,'Helvetica Neue',Arial,sans-serif" font-size="16" font-weight="500" fill="#2c2b28">I. Original elevation</text>
    </g>`;
  const mpS2=modSvg.querySelector("#mp-s2");
  const mpS3=modSvg.querySelector("#mp-s3");
  const mpS4=modSvg.querySelector("#mp-s4");
  const mpCap=modSvg.querySelector("#mp-cap");
  const meS2=modSvg.querySelector("#me-s2");
  const meS3=modSvg.querySelector("#me-s3");
  const meS4=modSvg.querySelector("#me-s4");
  const meCap=modSvg.querySelector("#me-cap");
  const meGfDim=modSvg.querySelector("#me-gf-dim");
  const meBotTick=modSvg.querySelector("#me-bot-tick");
  moduleStage.append(modSvg);

  // C04-01 2x2 true 1:1 scale Original (1959) vs Extension (1965) Plan & West Elevation comparison board
  const cmpStage=element("div","compare-stage");
  cmpStage.hidden=true;
  const cmpHeadL=element("div","cmp-col-head orig");
  cmpHeadL.innerHTML="<span>1959 · ORIGINAL BUILDING</span><span>1:1 Scale · Plan &amp; West Elevation</span>";
  const cmpHeadR=element("div","cmp-col-head ext");
  cmpHeadR.innerHTML="<span>1965 · AFTER EXTENSION</span><span>1:1 Scale · + Eastward Bays &amp; + 1 Storey</span>";
  const mkCmpCard=(cls,src,badge,ar,hls=[])=>{
    const c=element("div","cmp-card "+cls);
    const inner=element("div","cmp-inner");
    inner.style.setProperty("--ar",String(ar));
    const im=element("img","");im.src=src;im.alt=badge;
    inner.append(im);
    const hlEls=hls.map(h=>{
      const b=element("div","cmp-hl");
      Object.assign(b.style,{left:h.l,top:h.t,width:h.w,height:h.h});
      if(h.label)b.append(element("span","cmp-hl-tag",h.label));
      inner.append(b);
      return b;
    });
    c.append(inner,element("span","cmp-badge",badge));
    return {el:c,hls:hlEls};
  };
  const cmpP59=mkCmpCard("orig","tour-v3/research/archive/cmp-1959-plan.webp","PLAN · 1959 ORIGINAL (278/11)",1500/760);
  const cmpP65=mkCmpCard("ext","tour-v3/research/archive/cmp-1965-plan.webp","PLAN · 1965 EXTENSION (278/101)",1500/760,[
    {l:"60.2%",t:"13.2%",w:"31.8%",h:"34.8%",label:"+ EASTWARD EXTENSION"}
  ]);
  const cmpE59=mkCmpCard("orig","tour-v3/research/archive/cmp-1959-elev.webp","WEST ELEVATION · 1959 (3 LEVELS)",1500/720);
  const cmpE65=mkCmpCard("ext","tour-v3/research/archive/cmp-1965-elev.webp","WEST ELEVATION · 1965 (4 LEVELS)",1500/720,[
    {l:"21.8%",t:"8.2%",w:"56.2%",h:"26.8%",label:"+ 1 NEW STOREY (3RD FLOOR)"}
  ]);
  cmpStage.append(cmpHeadL,cmpHeadR,cmpP59.el,cmpP65.el,cmpE59.el,cmpE65.el);

  // S01-02 Sequential 3-column neighbour triptych (Jackson's Mill -> Renold -> Barnes Wallis): enter in color -> B&W -> bold trait stamp
  const tripStage=element("div","triptych-stage");
  tripStage.hidden=true;
  const tripCols=[
    {src:"tour-v3/plates/s01-triptych-mill.webp",num:"01 · c. 1827",trait:"HISTORIC",name:"Jackson’s Mill",sub:"Industrial Brick Heritage"},
    {src:"tour-v3/plates/s01-triptych-renold.webp",num:"02 · 1962",trait:"MODERNIST",name:"Renold Building",sub:"Grade II Listed Icon"},
    {src:"tour-v3/plates/s01-triptych-barnes.webp",num:"03 · 1965",trait:"SCULPTURAL",name:"Barnes Wallis",sub:"Bold Monumental Form"},
  ].map(d=>{
    const col=element("div","trip-col");
    const im=element("img","");im.src=d.src;im.alt=d.name;
    const scrim=element("div","trip-scrim");
    const stamp=element("div","trip-stamp");
    stamp.append(
      element("span","trip-num",d.num),
      element("span","trip-trait",d.trait),
      element("span","trip-rule"),
      element("span","trip-name",d.name),
      element("span","trip-sub",d.sub)
    );
    col.append(im,scrim,stamp);
    tripStage.append(col);
    return {col,im,scrim,stamp};
  });

  // S01-01 Sister Plot C DAS p.28: one continuous zoom toward the red Manchester Meeting Place block,
  // red dashed ellipse around it, then a red underline under the removal sentence (2200x1564 source px)
  const dasStage=element("div","das-stage");
  dasStage.hidden=true;
  const dasCam=element("div","das-camera");
  const dasImg=element("img","");dasImg.src="tour-v3/plates/s01-plotc-das-p28.webp";dasImg.alt="Sister Plot C Design and Access Statement, p.28: Manchester Meeting Place marked for removal";
  const dasSvg=document.createElementNS(NS,"svg");
  dasSvg.setAttribute("viewBox","0 0 2200 1564");
  dasSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  dasSvg.innerHTML=`
    <g id="das-ell" opacity="0">${drawnDash("ellipse",{cx:1008,cy:617,rx:148,ry:76},{sw:7,dash:"18 11",fill:.10})}</g>
    <g id="das-tag" opacity="0"><rect x="1062" y="694" width="300" height="40" rx="5" fill="#c83520"/>
      <text x="1212" y="721" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="20" letter-spacing="1.2">THE FORMER STAFF HOUSE</text></g>
    <line id="das-ul1" x1="853" y1="1140" x2="1368" y2="1140" stroke="#c83520" stroke-width="4.5" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/>
    <line id="das-ul2" x1="761" y1="1161" x2="850" y2="1161" stroke="#c83520" stroke-width="4.5" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/>`;
  const dasEll=dasSvg.querySelector("#das-ell"), dasTag=dasSvg.querySelector("#das-tag"), dasUl1=dasSvg.querySelector("#das-ul1"), dasUl2=dasSvg.querySelector("#das-ul2");
  dasCam.append(dasImg,dasSvg);
  dasStage.append(dasCam);

  // S01-03 Nine weathers poster: tiles of the 3x3 grid uncover one by one, then hold still
  const wxStage=element("div","weather-stage");
  wxStage.hidden=true;
  const wxImg=element("img","");wxImg.src="tour-v3/renders/EXT05-9weathers.webp?v=v12";wxImg.alt="The expressive high-tech envelope in nine Manchester weathers";
  const wxCovers=Array.from({length:9},(_,i)=>{
    const c=element("div","weather-cover");
    const col=i%3,row=Math.floor(i/3);
    Object.assign(c.style,{left:(col*100/3-.3).toFixed(3)+"%",top:(row*100/3-.3).toFixed(3)+"%",width:(100/3+.6).toFixed(3)+"%",height:(100/3+.6).toFixed(3)+"%"});
    return c;
  });
  wxStage.append(wxImg,...wxCovers);

  // S02-01..05 Selection maps loaded INLINE: base map stays, the topic layer draws in when its point is spoken
  const selStage=element("div","sel-stage");
  selStage.hidden=true;
  const selCam=element("div","sel-camera");
  selStage.append(selCam);
  const selCache=new Map();
  let selState={src:null,ready:false,strokes:[],fades:[]};
  const selLoad=src=>{
    if(!selCache.has(src))selCache.set(src,fetch(src).then(r=>r.text()).catch(()=>""));
    return selCache.get(src);
  };
  const selPrepare=(src,text)=>{
    selCam.innerHTML=text.replace(/<\?xml[^>]*\?>/,"");
    const svg=selCam.querySelector("svg");
    const st={src,ready:true,strokes:[],fades:[]};
    if(!svg){selState=st;return;}
    svg.removeAttribute("width");svg.removeAttribute("height");
    svg.setAttribute("preserveAspectRatio","xMidYMid meet");
    const clip=svg.querySelector("g[clip-path]");
    const topic=clip&&clip.children.length>1?clip.children[clip.children.length-1]:null;
    if(topic){
      let seq=0;
      Array.from(topic.children).forEach(el=>{
        const tag=el.tagName.toLowerCase();
        const isShape=["path","line","polyline","circle","ellipse","rect"].includes(tag);
        const fillNone=(el.getAttribute("fill")||"").toLowerCase()==="none";
        if(isShape&&fillNone&&el.getAttribute("stroke")&&typeof el.getTotalLength==="function"){
          let len=0;try{len=el.getTotalLength();}catch(e){len=0;}
          if(!(len>0)){st.fades.push(el);el.style.opacity="0";return;}
          const dashed=el.getAttribute("stroke-dasharray");
          if(dashed&&dashed!=="none"){
            // keep the dash pattern: reveal through a solid mask stroke that draws on
            const id="selm"+(++maskSeq);
            const mask=document.createElementNS(NS,"mask");
            mask.setAttribute("id",id);mask.setAttribute("maskUnits","userSpaceOnUse");
            [["x",-5000],["y",-5000],["width",10000],["height",10000]].forEach(([k,v])=>mask.setAttribute(k,v));
            const m=el.cloneNode(false);
            m.removeAttribute("transform");m.removeAttribute("stroke-dasharray");m.removeAttribute("data-osm-way");
            m.setAttribute("stroke","#fff");
            m.setAttribute("stroke-width",String((parseFloat(el.getAttribute("stroke-width"))||2)+6));
            m.style.strokeDasharray=`${len} ${len}`;m.style.strokeDashoffset=String(len);
            mask.append(m);topic.insertBefore(mask,el);
            el.setAttribute("mask",`url(#${id})`);
            st.strokes.push({el:m,len,i:seq++});
          } else {
            el.style.strokeDasharray=`${len} ${len}`;el.style.strokeDashoffset=String(len);
            st.strokes.push({el,len,i:seq++});
          }
        } else {
          el.style.opacity="0";st.fades.push(el);
        }
      });
    }
    selState=st;
  };

  // C03-03 Neighbourhood demography board: red dashed highlights on the numbers as they are spoken (2100x1220 source px)
  const demoStage=element("div","demo-stage");
  demoStage.hidden=true;
  const demoImg=element("img","");demoImg.src="tour-v3/research/c03-demography-board.webp";demoImg.alt="Staff House neighbourhood demography board";
  const demoSvg=document.createElementNS(NS,"svg");
  demoSvg.setAttribute("viewBox","0 0 2100 1220");
  demoSvg.setAttribute("preserveAspectRatio","xMidYMid meet");
  demoSvg.innerHTML=`
    <g id="demo-pop" opacity="0">${drawnDash("rect",{x:70,y:356,width:164,height:66,rx:6},{fill:.08})}</g>
    <g id="demo-ring" opacity="0">${drawnDash("circle",{cx:1100,cy:312,r:98},{fill:.06})}</g>
    <g id="demo-grow" opacity="0">${drawnDash("rect",{x:368,y:740,width:98,height:52,rx:6},{fill:.08})}</g>
    <g id="demo-stu" opacity="0">${drawnDash("rect",{x:1334,y:262,width:162,height:50,rx:6},{fill:.08})}</g>`;
  const demoPop=demoSvg.querySelector("#demo-pop"), demoRing=demoSvg.querySelector("#demo-ring"), demoGrow=demoSvg.querySelector("#demo-grow"), demoStu=demoSvg.querySelector("#demo-stu");
  demoStage.append(demoImg,demoSvg);

  imageWindow.append(priorDrawing,detail,briefStage,colStage,urbStage,ctxStage,growStage,archStage,socialStage,medStage,zoningStage,moduleStage,cmpStage,tripStage,dasStage,wxStage,selStage,demoStage);figure.append(imageWindow,caption);
  research.append(side,figure);
  let activeKey, index, outgoing, incoming, lastDraw=null;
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
      const isUrb=Boolean(page.urbanStage);
      const isCtx=Boolean(page.contextStage);
      const isGrow=Boolean(page.growStage);
      const isArch=Boolean(page.archiveStage);
      const isSoc=Boolean(page.socialStage);
      const isMed=Boolean(page.medlockStage);
      const isZon=Boolean(page.zoningStage);
      const isMod=Boolean(page.moduleStage);
      const isCmp=Boolean(page.compareStage);
      const isTrip=Boolean(page.triptychStage);
      const isDas=Boolean(page.dasStage);
      const isWx=Boolean(page.weatherStage);
      const isSel=Boolean(page.selStage);
      const isDemo=Boolean(page.demoStage);
      briefStage.hidden=!isBrief;
      colStage.hidden=!isCol;
      urbStage.hidden=!isUrb;
      ctxStage.hidden=!isCtx;
      growStage.hidden=!isGrow;
      archStage.hidden=!isArch;
      socialStage.hidden=!isSoc;
      medStage.hidden=!isMed;
      zoningStage.hidden=!isZon;
      moduleStage.hidden=!isMod;
      cmpStage.hidden=!isCmp;
      tripStage.hidden=!isTrip;
      dasStage.hidden=!isDas;
      wxStage.hidden=!isWx;
      selStage.hidden=!isSel;
      demoStage.hidden=!isDemo;
      if(isSel){
        const src=page.image;
        if(selState.src!==src){
          selState={src,ready:false,strokes:[],fades:[]};
          selCam.replaceChildren();
          selCam.style.transform="";
          selLoad(src).then(text=>{if(selState.src===src&&!selState.ready){selPrepare(src,text);if(lastDraw&&activeKey===lastDraw[0].key)draw(...lastDraw);}});
        }
      }
      const anyStage=isBrief||isCol||isUrb||isCtx||isGrow||isArch||isSoc||isMed||isZon||isMod||isCmp||isTrip||isDas||isWx||isSel||isDemo;
      detail.hidden=anyStage;
      if(!anyStage){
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
      outgoing=index===4?heading(steps[3][0]):null;
      incoming=heading(name);
      if(index>=0&&index<=3){
        field.replaceChildren(...(index===0?[grid,drawing]:[grid]));
      } else {
        field.replaceChildren(outgoing,incoming);
      }
      strap.textContent=index===0?"Staff House   /   A proposal in four steps":index===4?"Epilogue   /   Staff House":"Design method   /   "+String(index+1).padStart(2,"0")+" of 04";
      note.textContent=task;
    } else stage.replaceChildren();
  }
  function draw(page,time,reduced,previous) {
    lastDraw=[page,time,reduced,previous];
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
        const sc=Math.pow(targetScale,z);
        const tx=fx+(sw/2-fx)*z-fx*sc;
        const ty=fy+(sh/2-fy)*z-fy*sc;
        briefCam.style.transform=`translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
        bp1.style.opacity=String(Math.max(0,1-z*1.4));
        const maskP=ramp(z,.18,.95);
        masks.forEach(m=>m.style.opacity=String(maskP));
        bp2.style.boxShadow=z>.5?"none":"";
        bp2.style.borderColor=z>.5?"transparent":"";
        briefBox.style.opacity=String(1-.55*maskP);
        briefBox.style.background="rgba(200,53,32,"+(0.06*(1-maskP)).toFixed(3)+")";
        briefMarks.forEach(m=>{
          const p=cueRamp(page,time,reduced,m.a,m.b);
          m.el.style.opacity=String(p>0.01?1:0);
          m.el.style.transform="scaleX("+p+")";
        });
      }
      return;
    }
    if(page.urbanStage){
      // cue-locked: "...just south of Piccadilly station," -> Piccadilly box, then line to the site;
      // "a short walk from our school." -> school box, then line back to the site (ends before C02-02)
      const Q_PIC=/Piccadilly/, Q_SCH=/our school/;
      const pBox=cueRamp(page,time,reduced,[Q_PIC,.58],[Q_PIC,.86]);
      const tPicEnd=cueT(page,Q_PIC,1);
      const pLine=reduced?1:ramp(time,cueT(page,Q_PIC,.86),tPicEnd+.35);
      const mBox=cueRamp(page,time,reduced,[Q_SCH,.28],[Q_SCH,.72]);
      const tSchEnd=Math.min(cueT(page,Q_SCH,1)+.22,page.end-.05);
      const mLine=reduced?1:ramp(time,cueT(page,Q_SCH,.72),tSchEnd);
      uMaskPic.style.strokeDashoffset=String(560*(1-pBox));
      uPicFill.style.opacity=String(pBox);
      uPicTag.style.opacity=String(cueRamp(page,time,reduced,[Q_PIC,.64],[Q_PIC,.84]));
      uPicLine.style.strokeDashoffset=String(165*(1-pLine));
      uPicLine.style.opacity=String(pLine>.02?1:0);
      uPicHead.style.opacity=String(ramp(pLine,.82,1));
      uMaskMsa.style.strokeDashoffset=String(324*(1-mBox));
      uMsaFill.style.opacity=String(mBox);
      uMsaTag.style.opacity=String(cueRamp(page,time,reduced,[Q_SCH,.34],[Q_SCH,.66]));
      uMsaLine.style.strokeDashoffset=String(282*(1-mLine));
      uMsaLine.style.opacity=String(mLine>.02?1:0);
      uMsaHead.style.opacity=String(ramp(mLine,.82,1));
      const sPop=Math.max(ramp(pLine,.85,1),ramp(mLine,.85,1));
      uSiteDot.style.opacity=String(sPop);
      uSiteRing.style.opacity=String(sPop*.85);
      return;
    }
    if(page.contextStage){
      // cue-locked: each neighbour box traces while its name is spoken; the morph copies glide
      // into the solid red L on "Sitting between these three eras" (+2.8 s)
      const Q_SACK=/Sackville/, Q_REN=/Renold/, Q_JACK=/Jackson/, Q_ERAS=/between these three eras/;
      const sP=cueRamp(page,time,reduced,[Q_SACK,.48],[Q_SACK,.85]);
      const rP=cueRamp(page,time,reduced,[Q_REN,.45],[Q_REN,.72]);
      const jP=cueRamp(page,time,reduced,[Q_JACK,.48],[Q_JACK,.85]);
      const tMorph=cueT(page,Q_ERAS,0,page.end-3.2);
      const mP=reduced?1:ramp(time,tMorph,tMorph+2.8);
      cMaskSack.style.strokeDashoffset=String(680*(1-sP));
      cSackFill.style.opacity=String(sP);
      cSackTag.style.opacity=String(cueRamp(page,time,reduced,[Q_SACK,.55],[Q_SACK,.78]));
      cMaskRen.style.strokeDashoffset=String(356*(1-rP));
      cRenFill.style.opacity=String(rP);
      cRenTag.style.opacity=String(cueRamp(page,time,reduced,[Q_REN,.5],[Q_REN,.68]));
      cMaskJack.style.strokeDashoffset=String(292*(1-jP));
      cJackFill.style.opacity=String(jP);
      cJackTag.style.opacity=String(cueRamp(page,time,reduced,[Q_JACK,.55],[Q_JACK,.8]));
      const solidP=reduced?1:ramp(mP,.80,1.0);
      const ghostFade=1-solidP;
      cMorphs.forEach((poly,idx)=>{
        if(mP<=.01||ghostFade<=.01){poly.style.opacity="0";return;}
        const src=cSrcPolys[idx];
        const pts=src.map((p,k)=>`${(p[0]+(cDstL[k][0]-p[0])*mP).toFixed(1)},${(p[1]+(cDstL[k][1]-p[1])*mP).toFixed(1)}`).join(" ");
        poly.setAttribute("points",pts);
        const env=ramp(mP,0,.15)*ghostFade;
        poly.style.opacity=String(env);
        poly.setAttribute("fill-opacity",String((.20+.52*mP).toFixed(2)));
        poly.setAttribute("stroke-opacity",String((.85*(1-mP)).toFixed(2)));
      });
      cSiteL.style.opacity=String(solidP);
      return;
    }
    if(page.growStage){
      const local=Math.max(0,time-page.at);
      // 0.15..1.35s: draw single added volume (incl. end stair/lift core) on MODEL 01 (left)
      // 1.55..2.95s: that exact single volume glides smoothly across (+928px, +1px) to MODEL 02 (left stays clean, no arrow)
      // 2.65..3.15s: solid outline morphs into crisp red dashed outline locked 1:1 on MODEL 02
      const drawP=reduced?1:ramp(local,.15,1.35);
      const moveP=reduced?1:ramp(local,1.55,2.95);
      const lockP=reduced?1:ramp(local,2.65,3.15);
      const tx=928*moveP, ty=1*moveP;
      gMover.setAttribute("transform",`translate(${tx.toFixed(1)},${ty.toFixed(1)})`);
      gMover.style.opacity=String(drawP>.02?1:0);
      gFill.style.opacity=String(reduced?1:ramp(local,.45,1.35));
      gOutSolid.style.strokeDashoffset=String(1680*(1-drawP));
      gOutSolid.style.opacity=String(1-lockP);
      gInSolid.style.opacity=String((reduced?1:ramp(local,.65,1.35))*(1-lockP));
      gDash.style.opacity=String(lockP);
      return;
    }
    if(page.archiveStage){
      const local=Math.max(0,time-page.at);
      // scale the drop schedule to the page length (last sheet lands ~0.5 s before the page ends)
      const archK=Math.max(.6,Math.min(1.15,(page.end-page.at-.9)/11.7));
      let topIdx=1;
      archSheets.forEach((s,i)=>{
        if(i===0){
          s.card.style.opacity="1";
          s.card.style.transform=`translate(calc(-50% + ${s.tx}px), calc(-50% + ${s.ty}px)) rotate(${s.rx}deg)`;
          return;
        }
        const at=s.at*archK;
        const p=reduced?Number(local>=at):ramp(local,at,at+.42);
        if(p>.25)topIdx=i+1;
        const x=s.fx+(s.tx-s.fx)*p;
        const y=s.fy+(s.ty-s.fy)*p;
        const sc=1.05-.05*p;
        const rot=s.rx+(1-p)*(i%2?3:-3);
        s.card.style.opacity=String(Math.min(1,p*1.7));
        s.card.style.transform=`translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      });
      archCount.textContent=`ARCHIVE FOLIO · ${String(topIdx).padStart(2,"0")} / ${String(archSheets.length).padStart(2,"0")}`;
      return;
    }
    if(page.socialStage){
      const local=Math.max(0,time-page.at);
      const baseP=reduced?1:ramp(local,0,.45);
      const photoHeadP=reduced?1:ramp(local,.45,.90);
      [socPlanHead,socPlanFrame].forEach(el=>{
        el.style.opacity=String(baseP);
        el.style.transform=`translateY(${((1-baseP)*8).toFixed(1)}px)`;
      });
      socPlanMeta.style.opacity=String(baseP);
      socPhotosHead.style.opacity=String(photoHeadP);
      socPhotosHead.style.transform=`translateY(${((1-photoHeadP)*8).toFixed(1)}px)`;
      socZones.forEach(z=>{
        const zp=reduced?1:ramp(local,z.at,z.at+.45);
        z.el.style.opacity=String(zp);
        z.el.style.transform=`scale(${(.96+.04*zp).toFixed(4)})`;
      });
      socCards.forEach(c=>{
        const cp=reduced?1:ramp(local,c.at,c.at+.50);
        c.card.style.opacity=String(cp);
        c.card.style.transform=`translateY(${((1-cp)*12).toFixed(1)}px)`;
      });
      return;
    }
    if(page.medlockStage){
      const local=Math.max(0,time-page.at);
      const blueLen=medBlue.getTotalLength?medBlue.getTotalLength():620;
      const magLen=medMag.getTotalLength?medMag.getTotalLength():480;
      // cue-locked: blue 1848 river traces at page start; "that surface river had been erased" -> erase ENDS on that cue's end;
      // "buried in the Medlock Culvert" -> magenta culvert; "Its cut-off bend..." -> red dashed circle on the bend by Staff House
      const Q_ERASE=/had been erased/, Q_CULV=/Medlock Culvert/, Q_BEND=/cut-off bend|truncated bend/;
      const tBendG=cueT(page,Q_BEND,0,page.end-3.5);
      const drawB=reduced?0:ramp(local,.15,2.25);
      const tEraseEnd=cueT(page,Q_ERASE,1,page.at+5.15);
      const eraseB=reduced?1:ramp(time,Math.max(page.at+2.4,tEraseEnd-2.0),tEraseEnd);
      const tCulv=cueT(page,Q_CULV,0,page.at+4.35), tCulvEnd=cueT(page,Q_CULV,1,tCulv+2.0);
      const drawM=reduced?1:ramp(time,tCulv,Math.max(tCulv+1.4,tCulvEnd+.2));
      medSite.style.opacity=String(reduced?1:ramp(local,.15,.65));
      medBlue.style.strokeDasharray=`${blueLen.toFixed(1)} ${blueLen.toFixed(1)}`;
      if(eraseB<=0){
        medBlue.style.strokeDashoffset=String((blueLen*(1-drawB)).toFixed(1));
        medBlue.style.opacity=String((.88*Math.min(1,drawB*2)).toFixed(3));
      } else {
        medBlue.style.strokeDashoffset=String((-blueLen*eraseB).toFixed(1));
        medBlue.style.opacity=String((.88*(1-eraseB*.92)).toFixed(3));
      }
      medGhost.style.opacity=String((.20*eraseB+.30*(reduced?1:ramp(time,tBendG,tBendG+.6))).toFixed(3));
      medLegBlue.style.opacity=String(reduced?.45:(ramp(local,.15,.55)*(1-eraseB*.52)).toFixed(3));
      medLegStrike.style.opacity=String(reduced?1:ramp(eraseB,.3,.75));
      medMag.style.strokeDasharray=`${magLen.toFixed(1)} ${magLen.toFixed(1)}`;
      medMag.style.strokeDashoffset=String((magLen*(1-drawM)).toFixed(1));
      medMag.style.opacity=String((drawM>0?.95:0));
      medMagGlow.style.strokeDasharray=`${magLen.toFixed(1)} ${magLen.toFixed(1)}`;
      medMagGlow.style.strokeDashoffset=String((magLen*(1-drawM)).toFixed(1));
      medMagGlow.style.opacity=String((.22*drawM).toFixed(3));
      medLegMag.style.opacity=String(reduced?1:ramp(time,tCulv,tCulv+.6));
      // red dashed circle on the cut-off bend: the point of the old river course closest to Staff House
      if(!medBendPlaced&&medGhost.getTotalLength){
        const L=medGhost.getTotalLength(), sx=305, sy=395;
        let best=null;
        for(let k=0;k<=240;k++){const pt=medGhost.getPointAtLength(L*k/240);const d=(pt.x-sx)**2+(pt.y-sy)**2;if(!best||d<best.d)best={x:pt.x,y:pt.y,d};}
        if(best){
          const dx=best.x-sx, dy=best.y-sy, n=Math.hypot(dx,dy)||1;
          const cx=best.x+dx/n*26, cy=best.y+dy/n*26;
          medBend.setAttribute("transform",`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
          medBendPlaced=true;
        }
      }
      const tBend=cueT(page,Q_BEND,0,page.end-3.5);
      const bendP=reduced?1:ramp(time,tBend,tBend+.9);
      setDash(medBend,bendP);
      medBendTag.style.opacity=String(reduced?1:ramp(time,tBend+.5,tBend+1.0));
      return;
    }
    if(page.zoningStage){
      const local=Math.max(0,time-page.at);
      // Beat-locked (page.beats = page-local starts of: "three vertical cuts", "splitting...", "Visitor...Student...Staff",
      // "main circulation core", "a red service core", page end):
      // B0 cut planes drop one-two-three; B1 planes fade while the 5 volumes separate;
      // B2->B3 Visitor / Student / Staff cards staggered; B3 circulation-core card; B4 service-core card.
      // Each separated block stays dimmed until its own card appears.
      const span=Math.max(1,page.end-page.at);
      const bt=Array.isArray(page.beats)&&page.beats.length>=5?page.beats:[0,span*.11,span*.29,span*.57,span*.78,span];
      const [B0,B1,B2,B3,B4]=bt;
      const c1=reduced?0:ramp(local,B0+.20,B0+.80);
      const c2=reduced?0:ramp(local,B0+.50,B0+1.10);
      const c3=reduced?0:ramp(local,B0+.80,B0+1.40);
      const cutFade=reduced?1:ramp(local,B1+.35,B1+1.15);
      const sep=reduced?1:ramp(local,B1+.20,B1+1.80);
      const cardAt={visitor:B2,student:B2+.36*(B3-B2),staff:B2+.70*(B3-B2),circ:B3,serv:B4};
      const cardP={};
      Object.entries(cardAt).forEach(([k,a])=>{
        cardP[k]=reduced?1:ramp(local,a,a+.55);
        zCalls[k].style.opacity=String(cardP[k].toFixed(3));
        zCalls[k].setAttribute("transform",`translate(0 ${((1-cardP[k])*6).toFixed(1)})`);
      });
      [[zCut1,c1],[zCut2,c2],[zCut3,c3]].forEach(([el,p])=>{
        const op=p*(1-cutFade);
        el.style.opacity=String(op.toFixed(3));
        el.setAttribute("transform",`translate(0 ${((1-p)*-72).toFixed(1)})`);
      });
      zBlockEls.forEach(b=>{
        b.g.setAttribute("transform",`translate(${(b.dx*sep).toFixed(1)} ${(b.dy*sep).toFixed(1)})`);
        const lit=cardP[b.card]??1;
        b.col.style.opacity=String((sep*lit).toFixed(3));
        b.g.style.opacity=String((1-.65*sep*(1-lit)).toFixed(3));
      });
      if(local<B0+.2) zStepTxt.textContent="01 · UNIFIED L-SHAPED VOLUME";
      else if(local<B1+.2) zStepTxt.textContent="02 · THREE VERTICAL CUTS";
      else if(local<B2) zStepTxt.textContent="03 · THREE BOXES + TWO CORES";
      else zStepTxt.textContent="04 · VERTICAL PROGRAMME LOGIC";
      return;
    }
    if(page.moduleStage){
      const local=Math.max(0,time-page.at);
      // Cue-locked, same structure for both figures (rule 14):
      // Plan:      II on "Horizontally...", III +1.6 s, IV on "on the north, the west and the short south edge"
      // Elevation: II on "Vertically...",   III +1.4 s, IV on "lifting it from ten to twelve feet" (red 12′ as "twelve" is spoken)
      const Q_H=/^Horizontally/, Q_N=/^on the north/, Q_V=/^Vertically/, Q_L=/^lifting/;
      const L=t=>t-page.at;
      const a2=L(cueT(page,Q_H,0,page.at+1.4)), a3=a2+1.6, a4=Math.max(a3+.9,L(cueT(page,Q_N,0,page.at+5.4)));
      const e2=L(cueT(page,Q_V,0,page.at+9.0)), e3=e2+1.4, e4=Math.max(e3+.9,L(cueT(page,Q_L,0,page.at+12.5))), e12=L(cueT(page,Q_L,.42,page.at+13.0));
      const p2=reduced?0:ramp(local,a2,a2+.9)*(1-ramp(local,a3,a3+.8));
      const p3=reduced?1:ramp(local,a3,a3+1.1);
      const p4=reduced?1:ramp(local,a4,a4+1.5);
      mpS2.style.opacity=String(p2.toFixed(3));
      mpS3.style.opacity=String(p3.toFixed(3));
      mpS4.style.opacity=String(p4.toFixed(3));
      mpS4.setAttribute("transform",`translate(${((1-p4)*8).toFixed(1)} ${((1-p4)*5).toFixed(1)})`);
      mpCap.textContent=local<a2?"I. L-shaped footprint":local<a3+.1?"II. Three bays deep":local<a4?"III. 10′ × 10′ grid":"IV. Add one bay along the outer edges";

      const q2=reduced?0:ramp(local,e2,e2+.9)*(1-ramp(local,e3,e3+.7));
      const q3=reduced?1:ramp(local,e3,e3+1.0);
      const q4=reduced?1:ramp(local,e4,e4+1.5);
      meS2.style.opacity=String(q2.toFixed(3));
      meS3.style.opacity=String(q3.toFixed(3));
      meS4.style.opacity=String(q4.toFixed(3));
      meS4.setAttribute("transform",`translate(0 ${((1-q4)*-8).toFixed(1)})`);
      const is12=reduced||local>=e12;
      meGfDim.textContent=is12?"12′":"10′";
      meGfDim.setAttribute("font-weight",is12?"700":"500");
      meGfDim.setAttribute("fill",is12?"#c83520":"#2c2b28");
      meBotTick.setAttribute("y1",is12?"340.2":"331.2");
      meBotTick.setAttribute("y2",is12?"340.2":"331.2");
      meCap.textContent=local<e2?"I. Original elevation":local<e3+.1?"II. Four storeys":local<e4?"III. 10′ bays with a 10′ ground floor":"IV. Increase ground-floor height to 12′";
      return;
    }
    if(page.compareStage){
      const local=Math.max(0,time-page.at);
      // 1959 column at page start; 1965 column on "with the 1965 extension"; red boxes on "stretches east" / "rises by one more storey"
      const Q_65=/1965 extension/, Q_EAST=/stretches east/, Q_STOREY=/one more storey/;
      const leftP=reduced?1:ramp(local,.15,1.05);
      const t65=cueT(page,Q_65,.08,page.at+6.6);
      const rightP=reduced?1:ramp(time,t65,t65+1.1);
      const eastP=cueRamp(page,time,reduced,[Q_EAST,.5],[Q_EAST,.9]);
      const storyP=cueRamp(page,time,reduced,[Q_STOREY,.45],[Q_STOREY,.85]);
      [cmpHeadL,cmpP59.el,cmpE59.el].forEach(el=>{
        el.style.opacity=String(leftP);
        el.style.transform=`translateY(${((1-leftP)*10).toFixed(1)}px)`;
      });
      [cmpHeadR,cmpP65.el,cmpE65.el].forEach(el=>{
        el.style.opacity=String(rightP);
        el.style.transform=`translateX(${((1-rightP)*22).toFixed(1)}px)`;
      });
      cmpP65.hls[0].style.opacity=String(eastP);
      cmpE65.hls[0].style.opacity=String(storyP);
      return;
    }
    if(page.triptychStage){
      // Mill column is on screen from the page start; each column turns B&W + gets its trait stamp as its building is NAMED:
      // "not as old as Jackson's Mill" / "nor a modernist icon like ... Renold" / "nor as sculptural as ... Barnes Wallis"
      const Q1=/Jackson/, Q2=/Renold/, Q3=/Barnes Wallis/;
      const i1=cueIndex(page,Q1)>=0?Q1:3, i2=cueIndex(page,Q2)>=0?Q2:4, i3=cueIndex(page,Q3)>=0?Q3:5;
      const timing=[
        {tIn:page.at, tMark:Math.max(page.at+.6,cueT(page,i1,.56,page.at+2.5))},
        {tIn:cueT(page,i2,0,page.at+4.6)}, {tIn:cueT(page,i3,0,page.at+7.5)},
      ];
      timing[1].tMark=timing[1].tIn+.5; timing[2].tMark=timing[2].tIn+.5;
      tripCols.forEach((c,i)=>{
        const {tIn,tMark}=timing[i];
        const showP=reduced?Number(time>=tIn-0.05):ramp(time,tIn-0.08,tIn+0.42);
        const bwP=reduced?Number(time>=tMark):ramp(time,tMark,tMark+.68);
        const stampP=reduced?Number(time>=tMark):ramp(time,tMark+.32,tMark+.84);
        c.col.style.opacity=String(showP);
        c.col.style.transform=`translateY(${((1-showP)*18).toFixed(1)}px)`;
        c.im.style.filter=`grayscale(${bwP.toFixed(3)}) contrast(${(1+0.15*bwP).toFixed(3)}) brightness(${(1-0.16*bwP).toFixed(3)})`;
        c.scrim.style.opacity=String(bwP);
        c.stamp.style.opacity=String(stampP);
        c.stamp.style.transform=`translateY(-50%) scale(${(1.07-0.07*stampP).toFixed(4)})`;
      });
      return;
    }
    if(page.columnStage){
      // Cue-locked: lines trace up the column on "the ten-foot reinforced-concrete grid is still sound";
      // CIRCULAR tag on "circular columns", RECTANGULAR tag on "rectangular columns above";
      // photo -> diagram morph from the end of that cue into "It is a clear, adaptable frame" (tags fade during the morph).
      const Q_GRID=/concrete grid/, Q_COL=/circular columns/, Q_FRAME=/adaptable frame/;
      const drawP=cueRamp(page,time,reduced,[Q_GRID,.1],[Q_GRID,.9]);
      const tM0=cueT(page,Q_COL,.9,page.at+3.3), tM1=Math.max(tM0+1.2,cueT(page,Q_FRAME,.6,page.at+5.85));
      const morph=reduced?Number(time>=tM0):ramp(time,tM0,tM1);
      const circP=cueRamp(page,time,reduced,[Q_COL,0],[Q_COL,.15]);
      const rectP=cueRamp(page,time,reduced,[Q_COL,.55],[Q_COL,.7]);
      const tagFade=1-ramp(morph,.05,.45);
      const lerp=(a,b,k)=>a+(b-a)*k;
      const pL0x=lerp(371,680,morph), pL0y=lerp(995,849,morph);
      const pL1x=lerp(371,680,morph), pL1y=lerp(492,487,morph);
      const pL2x=lerp(345,637,morph), pL2y=lerp(250,398,morph);
      const pL3x=lerp(345,637,morph), pL3y=lerp(20,119,morph);
      const pR0x=lerp(476,815,morph), pR0y=lerp(995,849,morph);
      const pR1x=lerp(476,815,morph), pR1y=lerp(492,487,morph);
      const pR2x=lerp(476,854,morph), pR2y=lerp(205,398,morph);
      const pR3x=lerp(476,854,morph), pR3y=lerp(20,119,morph);
      const dL=`M ${pL0x.toFixed(1)} ${pL0y.toFixed(1)} L ${pL1x.toFixed(1)} ${pL1y.toFixed(1)} L ${pL2x.toFixed(1)} ${pL2y.toFixed(1)} L ${pL3x.toFixed(1)} ${pL3y.toFixed(1)}`;
      const dR=`M ${pR0x.toFixed(1)} ${pR0y.toFixed(1)} L ${pR1x.toFixed(1)} ${pR1y.toFixed(1)} L ${pR2x.toFixed(1)} ${pR2y.toFixed(1)} L ${pR3x.toFixed(1)} ${pR3y.toFixed(1)}`;
      colLineL.setAttribute("d",dL);
      colLineR.setAttribute("d",dR);
      const len=1020;
      colLineL.style.strokeDasharray=String(len);
      colLineR.style.strokeDasharray=String(len);
      colLineL.style.strokeDashoffset=String(len*(1-drawP));
      colLineR.style.strokeDashoffset=String(len*(1-drawP));
      colLineL.setAttribute("marker-end",drawP>.97?"url(#col-arr)":"none");
      colLineR.setAttribute("marker-end",drawP>.97?"url(#col-arr)":"none");
      colPhoto.style.opacity=String(1-morph);
      colDiag.style.opacity=String(morph);
      colTagCirc.style.opacity=String((circP*tagFade).toFixed(3));
      colTagRect.style.opacity=String((rectP*tagFade).toFixed(3));
      const traceFade=reduced?.38:1-.62*ramp(time,tM1+.3,tM1+2.1);
      colLineL.style.opacity=String(drawP>.02?traceFade:0);
      colLineR.style.opacity=String(drawP>.02?traceFade:0);
      return;
    }
    if(page.dasStage){
      // "one red block is marked for removal: Manchester Meeting Place." -> ONE continuous zoom straight toward the block
      // (fixed-point zoom: the target glides to centre while scaling, no pan reversal) + red dashed ellipse;
      // "That is this building—the former Staff House." -> tag + red underline under the removal sentence.
      const Q_MARK=/marked for removal/, Q_THIS=/former Staff House/;
      const t0=cueT(page,Q_MARK,0,page.at+5.4);
      const z=reduced?1:ramp(time,t0,t0+1.5);
      const sw=dasStage.clientWidth||800, sh=dasStage.clientHeight||570;
      const fx=sw*(1010/2200), fy=sh*(860/1564), S=1.65;
      const sc=Math.pow(S,z);
      const tx=fx+(sw/2-fx)*z-fx*sc, ty=fy+(sh/2-fy)*z-fy*sc;
      dasCam.style.transform=`translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
      setDash(dasEll,cueRamp(page,time,reduced,[Q_MARK,.55],[Q_MARK,.92]));
      dasTag.style.opacity=String(cueRamp(page,time,reduced,[Q_THIS,.05],[Q_THIS,.3]));
      const u=cueRamp(page,time,reduced,[Q_THIS,.25],[Q_THIS,.95]);
      const u1=Math.min(1,u/.82), u2=Math.max(0,(u-.82)/.18);
      dasUl1.style.strokeDashoffset=String(100*(1-u1)); dasUl1.style.opacity=u1>.005?"1":"0";
      dasUl2.style.strokeDashoffset=String(100*(1-u2)); dasUl2.style.opacity=u2>.005?"1":"0";
      return;
    }
    if(page.weatherStage){
      // first tile on screen with the page; the other eight uncover 0.45 s apart from
      // "keep the reusable concrete frame, wrap it in an expressive high-tech façade", then hold still
      const tW=cueT(page,/reusable concrete frame/,0,page.at+3.0);
      wxCovers.forEach((c,i)=>{
        const a=i===0?page.at+.15:tW+(i-1)*.45;
        const p=reduced?1:ramp(time,a,a+.4);
        c.style.opacity=String((1-p).toFixed(3));
      });
      return;
    }
    if(page.selStage){
      // same structure on all five maps (rule 14): base map stays; topic strokes draw on (staggered),
      // then fills / arrowheads / labels fade in. Map 01 starts on "First, ..."; the others 0.3 s into the page.
      const kAt=page.selStage===1?cueT(page,/^First\b/,0,page.at+.3):page.at+.3;
      if(page.selStage===3){
        // one continuous zoom straight toward the passage through Staff House (SVG ~428,324 of 860x760; scale 1.25 keeps the "Cut through" and "Mill court" labels in frame)
        const z=reduced?1:ramp(time,page.at+.2,page.at+1.6);
        const sw=selStage.clientWidth||800, sh=selStage.clientHeight||707;
        const vb=selState.vb||[0,0,860,760];
        const fx=sw*((428-vb[0])/vb[2]), fy=sh*((324-vb[1])/vb[3]), S=1.25;
        const sc=Math.pow(S,z);
        const tx=fx+(sw/2-fx)*z-fx*sc, ty=fy+(sh/2-fy)*z-fy*sc;
        selCam.style.transform=`translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
        // the scale bar / north arrow would be cropped by the zoom: let it fade out as the camera moves in
        const bar=selCam.querySelector("svg > g");
        if(bar&&!bar.querySelector("g[clip-path]"))bar.style.opacity=String((1-z).toFixed(3));
      } else selCam.style.transform="";
      if(!selState.ready)return;
      if(!selState.fit&&selStage.clientWidth>0){
        // tighten the viewBox to the map frame + scale bar so the map fills the frame (rule 22)
        const svg=selCam.querySelector("svg");
        if(svg){
          const prevT=selCam.style.transform;selCam.style.transform="";
          const R=svg.getBoundingClientRect(), k=860/R.width;
          const parts=Array.from(svg.children).filter(ch=>ch.tagName.toLowerCase()==="g");
          const boxes=[];
          parts.forEach(g=>{const fr=g.lastElementChild&&g.lastElementChild.tagName.toLowerCase()==="rect"&&g.querySelector("g[clip-path]")?g.lastElementChild:g;boxes.push(fr.getBoundingClientRect());});
          if(boxes.length&&R.width>0){
            const x0=Math.min(...boxes.map(b=>b.left)), y0=Math.min(...boxes.map(b=>b.top)), x1=Math.max(...boxes.map(b=>b.right)), y1=Math.max(...boxes.map(b=>b.bottom));
            const pad=8, vx=Math.max(0,(x0-R.left)*k-pad), vy=Math.max(0,(y0-R.top)*k-pad);
            const vw=Math.min(860-vx,(x1-x0)*k+2*pad), vh=Math.min(760-vy,(y1-y0)*k+2*pad);
            if(vw>100&&vh>100){
              svg.setAttribute("viewBox",`${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
              selStage.style.aspectRatio=`${vw.toFixed(1)}/${vh.toFixed(1)}`;
              selStage.style.width=`min(100cqw, calc(100cqh * ${(vw/vh).toFixed(4)}))`;
              selState.vb=[vx,vy,vw,vh];
            }
          }
          selCam.style.transform=prevT;selState.fit=true;
        }
      }
      const n=selState.strokes.length;
      const step=n>1?Math.min(.12,1.2/(n-1)):0;
      selState.strokes.forEach(s=>{
        const a=kAt+.1+s.i*step;
        const p=reduced?1:ramp(time,a,a+1.5);
        s.el.style.strokeDashoffset=String((s.len*(1-p)).toFixed(2));
      });
      const fp=reduced?1:ramp(time,kAt+1.2,kAt+1.8);
      selState.fades.forEach(el=>{el.style.opacity=String(fp.toFixed(3));});
      return;
    }
    if(page.demoStage){
      // "Over sixty-two thousand people live within 1.5 kilometres" -> 62,009 then the 1.5 km circle;
      // "up fifty-eight percent" -> ↑58%; "nearly forty percent of them are students" -> Student 39.8%
      const Q_POP=/sixty-two thousand|62,0/, Q_UP=/fifty-eight|58/, Q_STU=/students\.?$|forty percent/;
      setDash(demoPop,cueRamp(page,time,reduced,[Q_POP,0],[Q_POP,.4]));
      setDash(demoRing,cueRamp(page,time,reduced,[Q_POP,.5],[Q_POP,.9]));
      setDash(demoGrow,cueRamp(page,time,reduced,[Q_UP,0],[Q_UP,.4]));
      setDash(demoStu,cueRamp(page,time,reduced,[Q_STU,.2],[Q_STU,.8]));
      return;
    }
    if(page.layout!=="chapter")return;
    const elapsed=Math.max(0,time-page.at);
    const span=Math.max(.01,page.end-page.at);
    const t=index===0?12*elapsed/span:elapsed;
    if(index===0) {
      // Cue-locked CSOT typography (4 fixed equal columns so C S O T never shift or clip T):
      // "We will walk through the project in four steps:" -> 4 equal neutral charcoal C S O T
      // "Collection." / "Selection." / "Organisation." / "And Transformation." -> each word pops its small baseline suffix
      // "We begin with Collection—" -> ONLY NOW C turns red (#c2422e), S/O/T fade away, and OLLECTION blooms up to full height
      // "reading the brief..." -> COLLECTION glides up-left as the site plan enters on the right
      const localScene = Math.max(0, time - page.scene.start);
      const cues = page.scene.cues || [];
      // word cues found BY TEXT (never by index) so script edits cannot desync the card
      const byText = (re) => cues.find((c) => re.test(c.text));
      const wordAt = (re, f = 0) => { const c = byText(re); return c ? c.start + f * (c.end - c.start) : null; };
      const cWord = [wordAt(/^Collection\./), wordAt(/^Selection\./), wordAt(/^Organisation\./), wordAt(/Transformation\.$/, .2)];
      const cBegin = wordAt(/We begin with Collection/) ?? (page.at - page.scene.start + 11.5);
      const cRead  = wordAt(/^reading the brief/) ?? (cBegin + 1.85);
      const select = reduced ? Number(localScene >= cBegin) : ramp(localScene, cBegin, cBegin + 0.42);
      const redP   = reduced ? Number(localScene >= cBegin) : ramp(localScene, cBegin - 0.04, cBegin + 0.42);
      const growP  = reduced ? Number(localScene >= cBegin) : ramp(localScene, cBegin + 0.34, cBegin + 1.15);
      const settle = reduced ? Number(localScene >= cRead) : ramp(localScene, cRead - 0.15, cRead + 1.35);
      grid.style.opacity = "1";
      incoming.style.opacity = "0";

      // Small suffix pops out right as each word is spoken and stays cleanly visible in its own 25% column!
      const pops = cWord.map((w) => {
        if (w == null) return 0;
        return reduced ? Number(localScene >= w) : ramp(localScene, w - 0.05, w + 0.36);
      });
      // Active word spotlight while enumerating the 4 steps
      const activeIdx = cWord.findLastIndex((w) => w != null && localScene >= w - 0.05);

      letters.forEach(({cell, init, rest}, i) => {
        const pop = pops[i];
        const inEnum = activeIdx >= 0 && localScene < cBegin;
        const baseOp = inEnum ? (i === activeIdx ? 1 : (i < activeIdx ? 0.62 : 0.32)) : 1;
        const op = i === 0 ? Math.max(baseOp, redP) : baseOp * (1 - select);
        cell.style.opacity = String(Math.max(0, Math.min(1, op)));

        if (i === 0) {
          const r = Math.round(22 + (194 - 22) * redP);
          const g = Math.round(22 + (66 - 22) * redP);
          const b = Math.round(21 + (46 - 21) * redP);
          init.style.color = `rgb(${r},${g},${b})`;
          const finalSc = 1 - 0.42 * settle;
          cell.style.transformOrigin = "left center";
          cell.style.transform = `translateY(${(-22 * settle).toFixed(2)}%) scale(${finalSc.toFixed(4)})`;
        } else {
          init.style.color = "#161615";
          cell.style.transform = "";
        }

        // Small baseline suffix (scale 0.24 at bottom-right foot) -> for C, smoothly blooms up to 1.0 on "We begin with Collection—"
        const scRest = i === 0 ? (0.24 + 0.76 * growP) : 0.24;
        const dxRest = (1 - pop) * -10 + (1 - (i === 0 ? growP : 0)) * 4;
        rest.style.opacity = String(pop);
        rest.style.clipPath = `inset(0 ${(100 * (1 - pop)).toFixed(1)}% 0 0)`;
        rest.style.transform = `translateX(${dxRest.toFixed(1)}px) scale(${scRest.toFixed(4)})`;
      });

      drawing.style.opacity = String(settle);
      drawing.style.transform = `translateX(${((1 - settle) * 4).toFixed(2)}%)`;
      note.style.opacity = String(ramp(localScene, cRead - 0.1, cRead + 0.85));
      strap.textContent = settle > 0.65 ? "01  /  Collection" : "Staff House   /   A proposal in four steps";
    } else if (index >= 1 && index <= 3) {
      // C -> S -> O -> T baton on the same 4-column grid, CUE-LOCKED to "Next is <Word>.":
      // 1) previous word shrinks back to its home column while the other letters reappear (before the voice);
      // 2) the new initial turns red only while its word is spoken;
      // 3) THEN every other letter fades out completely; 4) only then the new initial glides to the left margin
      //    (nothing left to collide with); 5) its suffix blooms. All finished ~0.9 s before the scene ends.
      const prev = index - 1;
      const curr = index;
      const c0 = page.scene.cues?.[0];
      const kw = c0 ? c0.start + 0.38 * (c0.end - c0.start) : 1.9;   // "Next is " ~38% of the cue
      const fadeA = kw + 0.48, fadeB = kw + 0.82;
      const shrinkP   = reduced ? 1 : ramp(t, 0.08, 0.85);
      const reappearP = reduced ? 1 : ramp(t, 0.55, 1.25);
      const batonP    = reduced ? 1 : ramp(t, kw - 0.06, kw + 0.40);
      const isolateP  = reduced ? 1 : ramp(t, fadeA, fadeB);
      const glideP    = reduced ? 1 : ramp(t, fadeB, fadeB + 0.70);
      const bloomP    = reduced ? 1 : ramp(t, fadeB + 0.45, fadeB + 1.25);
      grid.style.opacity = "1";

      const mixCol = (p) => {
        const r = Math.round(22 + (194 - 22) * p);
        const g = Math.round(22 + (66 - 22) * p);
        const b = Math.round(21 + (46 - 21) * p);
        return `rgb(${r},${g},${b})`;
      };

      letters.forEach(({cell, init, rest}, i) => {
        cell.style.transformOrigin = "left center";
        rest.style.opacity = "1";
        rest.style.clipPath = "none";

        if (i === prev) {
          cell.style.opacity = String(1 - isolateP);
          init.style.color = mixCol(1 - batonP);
          const xPct = -prev * 100 * (1 - shrinkP);
          cell.style.transform = `translateX(${xPct.toFixed(2)}%)`;
          const sc = 1 - 0.76 * shrinkP;
          rest.style.transform = `translateX(${(shrinkP * 4).toFixed(1)}px) scale(${sc.toFixed(4)})`;
        } else if (i === curr) {
          cell.style.opacity = String(reappearP);
          init.style.color = mixCol(batonP);
          const xPct = -curr * 100 * glideP;
          cell.style.transform = `translateX(${xPct.toFixed(2)}%)`;
          const sc = 0.24 + 0.76 * bloomP;
          rest.style.transform = `translateX(${((1 - bloomP) * 4).toFixed(1)}px) scale(${sc.toFixed(4)})`;
        } else {
          cell.style.opacity = String(reappearP * (1 - isolateP));
          init.style.color = "#161615";
          cell.style.transform = "";
          rest.style.transform = "translateX(4px) scale(0.24)";
        }
      });
      note.style.opacity = String(bloomP);
    } else {
      // R00 Epilogue: Renderings — cue-locked to "Finally, Renderings." (R turns red only as the word is spoken)
      const c0 = page.scene.cues?.[0];
      const w = c0 ? c0.start + 0.42 * (c0.end - c0.start) : 1.95;
      const collapse = reduced ? 1 : ramp(t, w - 1.6, w - .6);
      const swap     = reduced ? 1 : ramp(t, w - .5, w + .05);
      const popIn    = reduced ? 1 : ramp(t, w - .05, w + .6);
      const bloom    = reduced ? 1 : ramp(t, w + .35, w + 1.6);
      const redP     = reduced ? 1 : ramp(t, w - .05, w + .35);
      incoming.firstChild.style.color = `rgb(${Math.round(22 + 172 * redP)},${Math.round(22 + 44 * redP)},${Math.round(21 + 25 * redP)})`;

      outgoing.style.opacity = String(1 - swap);
      const outSc = 1 - 0.76 * collapse;
      outgoing.lastChild.style.transform = `scale(${outSc.toFixed(4)})`;
      outgoing.lastChild.style.opacity = String(1 - ramp(collapse, .65, 1));
      outgoing.lastChild.style.clipPath = "none";

      incoming.style.opacity = String(swap);
      const inSc = 0.24 + 0.76 * bloom;
      incoming.lastChild.style.transform = `translateX(${((1 - bloom) * 4).toFixed(1)}px) scale(${inSc.toFixed(4)})`;
      incoming.lastChild.style.opacity = String(popIn);
      incoming.lastChild.style.clipPath = `inset(0 ${(100 * (1 - popIn)).toFixed(1)}% 0 0)`;
      note.style.opacity = String(bloom);
    }
  }
  return draw;
}

