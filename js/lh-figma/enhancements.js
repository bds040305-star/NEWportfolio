(() => {
  'use strict';
  const root = document.getElementById('view-lh');
  if (!root || root.dataset.lhEnhanced === 'true') return;
  root.dataset.lhEnhanced = 'true';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const originalArt = matchMedia('(max-width: 760px)');
  const motion = window.gsap;

  const strategy = root.querySelector('#lh-design-strategy');
  const motionParams = new URLSearchParams(location.search);
  if (strategy && !reduced && 'IntersectionObserver' in window &&
      !motionParams.has('design') && motionParams.get('detail-motion') !== 'off') {
    const pairs = strategy.querySelectorAll('.lh-design-strategy__pair');
    if (pairs.length) {
      // Wait until each pair is comfortably in view, rather than starting every row at once.
      const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < .4) continue;
          entry.target.classList.add('is-revealed');
          strategy.classList.add('lh-design-strategy--revealed');
          reveal.unobserve(entry.target);
        }
      }, {threshold: .4});
      for (const pair of pairs) reveal.observe(pair);
      strategy.classList.add('lh-design-strategy--reveal');
    }
  }

  const decisions = root.querySelector('#lh-design-decisions');
  if (decisions && !reduced && 'IntersectionObserver' in window &&
      !motionParams.has('design') && motionParams.get('detail-motion') !== 'off') {
    const items = decisions.querySelectorAll(
      '.lh-design-decisions__card, .lh-design-decisions__arrow, .lh-design-decisions__flow'
    );
    const show = item => {
      item.dataset.lhDecisionReveal = 'shown';
      readingRows.unobserve(item);
    };
    const readingRows = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= .14) show(entry.target);
      }
    }, {threshold: .14});

    for (const item of items) {
      readingRows.observe(item);
      item.dataset.lhDecisionReveal = 'waiting';
    }
    decisions.addEventListener('focusin', event => {
      const item = event.target.closest('[data-lh-decision-reveal="waiting"]');
      if (item) show(item);
    });
  }

  const componentDemo = root.querySelector('[data-lh-component-demo]');
  if (componentDemo) {
    componentDemo.addEventListener('click', event => {
      const action = event.target.closest('button[aria-pressed]');
      if (!action || !componentDemo.contains(action)) return;
      const selected = action.getAttribute('aria-pressed') !== 'true';
      for (const button of componentDemo.querySelectorAll('button[aria-pressed]')) {
        button.setAttribute('aria-pressed', String(button === action && selected));
      }
    });
  }

  const APP_BASE = 'https://bds040305-star.github.io/LH/';
  const routes = {
    '01': ['index.html', '홈'],
    '03': ['custom-conditions.html', '맞춤 조건 설정'],
    '05': ['custom-list.html', '맞춤 공고'],
    '06': ['notice-detail.html', '공고 상세'],
    '07': ['document-checklist.html', '서류 준비'],
    '08': ['signature-share.html', '가족에게 서명 요청'],
    '11': ['signature-request.html', '서류 내용 확인'],
    '15': ['signature-opened.html', '서명 진행 현황'],
    '16': ['document-signed.html', '서명이 도착한 서류 준비'],
    '19': ['schedule.html', '내 일정'],
    map: ['estate-map.html', '부동산맵'],
    status: ['application-status.html', '신청 현황']
  };
  const sections = [...root.querySelectorAll('.figma-section:not(.lh-hero, .lh-contribution, .lh-project-origin, .lh-problem-evidence, .lh-persona, .lh-design-strategy, .lh-core-problem, .lh-design-decisions, .lh-before-after, .lh-information-architecture, .lh-style-guide, .lh-implementation, .lh-matched-notices, .lh-design-solution, .lh-document-preparation, .lh-family-signature, .lh-project-reflection, .lh-project-takeaway)')];
  for (const section of sections) {
    const originalHeight = parseFloat(section.style.height);
    const frame = document.createElement('div');
    frame.className = 'lh-design-frame';
    frame.append(...section.childNodes);
    section.style.setProperty('--lh-design-height', `${originalHeight}px`);
    section.dataset.designHeight = String(originalHeight);
    section.append(frame);
  }
  const fitPage = () => {
    const scale = Math.min(1, document.documentElement.clientWidth / 1920);
    root.style.setProperty('--lh-layout-scale', String(scale));
    for (const section of sections) section.style.height = `${Number(section.dataset.designHeight) * scale}px`;
  };
  fitPage();
  let resizeTask = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeTask);
    resizeTask = requestAnimationFrame(fitPage);
  }, {passive:true});

  const sizes = new ResizeObserver(entries => {
    for (const {target} of entries) fitScreen(target);
  });
  function fitScreen(viewport) {
    const frame = viewport.querySelector('iframe');
    const surface = viewport.querySelector('.lh-live-surface');
    if (!frame || !surface) return;
    // Layout values retain fractional pixels without including the device's rotation.
    const style = getComputedStyle(viewport);
    const width = parseFloat(style.width);
    const fittedHeight = parseFloat(style.height);
    if (!(width > 0 && fittedHeight > 0)) return;
    const scale = width / 390;
    const height = `${fittedHeight / scale}px`;
    frame.style.height = height;
    surface.style.height = height;
    surface.style.transform = `scale(${scale})`;
    surface.dataset.screenScale = String(scale);
    viewport.dataset.screenScale = String(scale);
  }
  function mountScreen(glass, route, statusHeight) {
    if (originalArt.matches || glass.dataset.livePage) return;
    if (getComputedStyle(glass).position === 'static') glass.style.position = 'relative';
    glass.classList.add('lh-live-mockup');
    glass.dataset.livePage = route[0];
    glass.dataset.liveState = 'idle';
    const viewport = document.createElement('div');
    viewport.className = 'lh-live-viewport';
    viewport.style.top = statusHeight ? `${statusHeight}px` : 'var(--lh-live-status-inset, 0px)';
    viewport.dataset.state = 'idle';
    const frame = document.createElement('iframe');
    frame.className = 'lh-live-iframe';
    frame.title = `LH 청약플러스 · ${route[1]} · 목업 안에서 직접 탐색`;
    frame.loading = 'lazy';
    frame.tabIndex = -1;
    frame.setAttribute('allow', 'clipboard-write; web-share');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const url = new URL(route[0], APP_BASE).href;
    const fallback = document.createElement('a');
    fallback.className = 'lh-live-retry';
    fallback.href = url;
    fallback.target = '_blank';
    fallback.rel = 'noopener';
    fallback.textContent = '실제 화면 새 탭에서 열기 ↗';
    const surface = document.createElement('div');
    surface.className = 'lh-live-surface';
    surface.append(frame);
    viewport.append(surface);
    glass.append(viewport, fallback);
    sizes.observe(viewport);
    fitScreen(viewport);
    let timeout;
    frame.addEventListener('load', () => {
      if (!frame.hasAttribute('src')) return;
      try { if (frame.contentDocument?.URL === 'about:blank') return; } catch (_) { /* Loaded cross-origin app. */ }
      clearTimeout(timeout);
      fitScreen(viewport);
      frame.removeAttribute('tabindex');
      viewport.dataset.state = 'ready';
      glass.dataset.liveState = 'ready';
      if (motion && !reduced) motion.fromTo(viewport, {opacity:0}, {opacity:1,duration:.35,ease:'power1.out'});
    });
    frame.addEventListener('error', () => {
      viewport.dataset.state = 'unavailable';
      glass.dataset.liveState = 'unavailable';
    });
    const load = () => {
      if (originalArt.matches || frame.hasAttribute('src')) return;
      viewport.dataset.state = 'loading';
      glass.dataset.liveState = 'loading';
      frame.src = url;
      timeout = setTimeout(() => {
        if (viewport.dataset.state !== 'ready') glass.dataset.liveState = 'unavailable';
      }, 18000);
    };
    // Preserve the exact Figma fallback until this phone is actually explored.
    // Scrolling past a section must not boot many complete apps in parallel.
    glass.tabIndex=0;
    glass.setAttribute('aria-label',frame.title);
    glass.addEventListener('pointerenter',load,{once:true});
    glass.addEventListener('focusin',load,{once:true});
    glass.addEventListener('pointerdown',load,{once:true});
  }
  for (const status of root.querySelectorAll('.lh-design-frame [data-name="Status bar"]')) {
    const glass = status.parentElement;
    const number = glass.dataset.name?.match(/^\d+/)?.[0];
    if (!routes[number]) continue;
    mountScreen(glass, routes[number], status.offsetTop + status.offsetHeight);
  }
  for (const screen of root.querySelectorAll('[data-lh-preview]')) {
    mountScreen(screen, routes[screen.dataset.lhPreview], 0);
  }
  const evidenceTags = root.querySelector('#lh-evidence-tags');
  if (evidenceTags && !reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .3)) return;
      evidenceTags.classList.add('is-floating');
      observer.disconnect();
    }, { threshold: .3 });
    observer.observe(evidenceTags);
  }

  const results = root.querySelector('.lh-implementation');
  if (results) {
    const gallery = results.querySelector('#lh-results-gallery');
    const previous = results.querySelector('[data-lh-results-prev]');
    const next = results.querySelector('[data-lh-results-next]');
    const [first, second] = gallery.children;
    const syncButtons = () => {
      previous.disabled = gallery.scrollLeft <= 1;
      next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1;
    };
    const move = direction => gallery.scrollBy({
      left: direction * (second.offsetLeft - first.offsetLeft),
      behavior: reduced ? 'auto' : 'smooth'
    });
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    gallery.addEventListener('scroll', syncButtons, { passive: true });
    new ResizeObserver(syncButtons).observe(gallery);
    syncButtons();
  }

  // No scale/rotation/parallax is applied to the original elements. Reveals and
  // focus/hover feedback use paint-only opacity, filter and outline changes.
  const targets = new Set();
  for (const section of sections) {
    const designRoot = section.querySelector(`[data-node-id="${section.dataset.frameId}"]`);
    for (const el of designRoot.children) {
      if (el.tagName === 'P' && parseFloat(getComputedStyle(el).fontSize) >= 25) targets.add(el);
    }
  }
  const cardIds = ['124:16337','124:16345','124:16354','124:16365','124:16373','124:16381','124:17691','124:17697','124:17705'];
  for (const id of cardIds) {
    const card = root.querySelector(`[data-node-id="${id}"]`);
    if (!card) continue;
    card.classList.add('lh-interaction-card');
    card.tabIndex = 0;
    card.setAttribute('role','group');
    targets.add(card);
  }
  if (!reduced) {
    for (const row of root.querySelectorAll('.lh-persona-row')) {
      const group = document.createElement('div');
      group.className = 'lh-persona-repeat';
      group.append(...row.children);

      const copyGroup = () => {
        const copy = group.cloneNode(true);
        copy.inert = true;
        copy.setAttribute('aria-hidden', 'true');
        for (const element of copy.querySelectorAll('[id], [data-node-id], [tabindex]')) {
          element.removeAttribute('id');
          element.removeAttribute('data-node-id');
          element.removeAttribute('tabindex');
        }
        return copy;
      };

      row.append(copyGroup(), group, copyGroup(), copyGroup());
      row.classList.add('lh-persona-row--loop');
    }
  }
  for (const glass of root.querySelectorAll('.lh-design-frame .lh-live-mockup')) targets.add(glass);
  if (!reduced) {
    const reveal = new IntersectionObserver(entries => {
      let order = 0;
      for (const entry of entries) if (entry.isIntersecting) {
        const el = entry.target;
        if (motion) motion.to(el, {opacity:1,duration:.7,delay:Math.min(order++,3)*.07,ease:'power2.out',onComplete:() => {el.style.willChange='auto';}});
        else {el.style.transition='opacity .7s ease';el.style.opacity='1';}
        el.dataset.revealed = 'true';
        reveal.unobserve(el);
      }
    }, {threshold:.12});
    for (const el of targets) {
      el.classList.add('lh-motion-target');
      if (motion) motion.set(el, {opacity:0}); else el.style.opacity='0';
      reveal.observe(el);
    }
    root.dataset.motionEngine = motion ? 'gsap' : 'css';
  } else root.dataset.motionEngine = 'reduced';
})();
