export function chapterPicker(tour, scenes, actions) {
  const panel = tour.querySelector("#tour-chapter-panel");
  const list = panel.querySelector("#tour-chapter-list");
  const trigger = tour.querySelector("#tour-chapters");
  const items = new Map();
  let group, previousName, selected, destination;
  for (const scene of scenes) {
    if (scene.chapter !== previousName) {
      group = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = scene.chapter;
      group.append(summary);
      list.append(group);
      previousName = scene.chapter;
    }
    const button = document.createElement("button");
    const name = document.createElement("span");
    const time = document.createElement("span");
    button.type = "button";
    button.dataset.scene = scene.id;
    name.textContent = scene.title;
    time.textContent = Math.floor(scene.start/60)+":"+String(Math.floor(scene.start%60)).padStart(2,"0");
    button.append(name,time);
    button.onclick = () => {destination=scene.start;panel.close()};
    group.append(button);
    items.set(scene.id,button);
  }
  function position() {
    if (!panel.open) return;
    const dock = tour.querySelector(".tour-dock").getBoundingClientRect();
    panel.style.bottom = (innerHeight-dock.top+8)+"px";
    panel.style.left = Math.max(10,Math.min(trigger.getBoundingClientRect().left,innerWidth-panel.offsetWidth-10))+"px";
    panel.style.maxHeight = Math.max(80,dock.top-22)+"px";
  }
  trigger.onclick = () => {
    actions.open();
    destination=undefined;
    for (const section of list.children) section.open=section.contains(selected);
    panel.showModal();position();
    trigger.setAttribute("aria-expanded","true");
    selected?.focus({preventScroll:true});
    selected?.scrollIntoView({block:"nearest"});
  };
  panel.querySelector("#tour-close-chapters").onclick=()=>panel.close();
  panel.addEventListener("click",event=>{
    if(event.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close();
  });
  panel.addEventListener("close",()=>{
    trigger.setAttribute("aria-expanded","false");
    trigger.focus({preventScroll:true});
    actions.close(destination);
  });
  panel.addEventListener("keydown",event=>{
    if (event.key==="Escape") {
      event.preventDefault();event.stopPropagation();panel.close();return;
    }
    if (!["ArrowDown","ArrowUp","Home","End"].includes(event.key)) return;
    const choices=[...list.querySelectorAll("summary,details[open] > button")];
    const ix=choices.indexOf(document.activeElement);
    const target=event.key==="Home"?0:event.key==="End"?choices.length-1:
      Math.max(0,Math.min(choices.length-1,ix+(event.key==="ArrowDown"?1:-1)));
    choices[target].focus();event.preventDefault();
  });
  window.addEventListener("resize",position);
  return {
    isOpen:()=>panel.open,
    setCurrent(id) {
      selected?.removeAttribute("aria-current");
      selected=items.get(id);
      selected?.setAttribute("aria-current","true");
    }
  };
}
