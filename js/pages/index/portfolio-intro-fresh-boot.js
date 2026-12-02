// EVERY top-level page load, including F5 / Ctrl+R, starts at the shutter.
  // Disable native restoration before the browser parses its scrollable sections.
  (() => {
    if (window.self !== window.top) return; // leave embedded case-study frames alone
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    document.documentElement.style.setProperty('scroll-behavior','auto','important');
    let released = false;
    let correcting = false;
    const release = () => {
      if (released) return;
      released = true;
      window.removeEventListener('scroll',onScroll);
      watcher?.disconnect();
    };
    const forceTop = () => {
      if (released) return;
      if (document.body?.classList.contains('vertical-ready')) { release(); return; }
      if (correcting) return;
      correcting = true;
      try {
        if (window.scrollY || window.scrollX) window.scrollTo({left:0,top:0,behavior:'instant'});
        const el = document.scrollingElement;
        if (el && el.scrollTop) el.scrollTop = 0;
        if (document.body && document.body.scrollTop) document.body.scrollTop = 0;
      } finally { correcting = false; }
    };
    const onScroll = () => forceTop();
    let watcher = null;
    forceTop();
    window.addEventListener('scroll',onScroll,{passive:true});
    document.addEventListener('DOMContentLoaded',() => {
      forceTop();
      watcher = new MutationObserver(() => {
        if (document.body.classList.contains('vertical-ready')) release();
        else forceTop();
      });
      watcher.observe(document.body,{attributes:true,attributeFilter:['class']});
      requestAnimationFrame(forceTop);
    },{once:true});
    window.addEventListener('load',() => {
      forceTop();
      requestAnimationFrame(() => {forceTop();requestAnimationFrame(forceTop);});
    },{once:true});
    window.addEventListener('pageshow',forceTop);
  })();
