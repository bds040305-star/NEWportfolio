/* Responsive layout and interactive states from the authored Wells prototype.
   The case-study does not submit account or device information. */
(() => {
  "use strict";
  const root = document.getElementById("wf-page");
  if (!root) return;
  const sections = [...root.querySelectorAll(".wf-source-section")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const media = matchMedia("(min-width: 1024px)");
  const resize = () => {
    const width = Math.min(root.clientWidth, 1920);
    for (const section of sections) {
      const canvas = section.querySelector(".wf-source-canvas");
      const w = Number(section.style.getPropertyValue("--wf-source-w"));
      canvas.style.setProperty("--wf-scale", String(width / w));
      const scene = canvas.firstElementChild;
      const bg = getComputedStyle(scene).backgroundColor;
      if (bg !== "rgba(0, 0, 0, 0)") section.style.backgroundColor = bg;
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  const node = id => root.querySelector('.wf-source-section [data-node-id="'+id+'"]');
  const focusScene = id => {
    const target = node(id);
    if (!target) return;
    target.scrollIntoView({behavior: reduce.matches ? "instant" : "smooth", block:"center"});
    target.setAttribute("tabindex","-1");
    target.focus({preventScroll:true});
  };
  const activate = (id, action) => {
    const element = node(id);
    if (!element) return;
    if (element.tagName !== "BUTTON" && element.tagName !== "A") {
      element.setAttribute("role","button");
      element.tabIndex = 0;
      element.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();action(element)}});
    } else if (element.tagName==="BUTTON") element.type="button";
    element.addEventListener("click",e=>{e.preventDefault();action(element)});
  };
  activate("389:3984",()=>focusScene("389:3997"));
  activate("389:3986",()=>focusScene("389:3997"));
  activate("389:3997",el=>{el.dataset.read="true";el.setAttribute("aria-pressed","true");focusScene("389:3894")});
  activate("389:3998",el=>{el.dataset.read="true";el.setAttribute("aria-pressed","true");focusScene("389:3466")});
  activate("529:3047",()=>focusScene("389:2899"));
  activate("529:3123",()=>focusScene("389:2899"));
  activate("389:2674",()=>focusScene("389:2690"));
  // Keep browser history and internal anchors aligned with whichever view is visible.
  const anchor = location.hash.slice(1);
  if (anchor && media.matches && !anchor.startsWith("desktop-")) {
    const desktop = document.getElementById("desktop-"+anchor);
    desktop?.scrollIntoView({block:"start"});
  }
  window.addEventListener("pagehide",()=>observer.disconnect(),{once:true});
})();
