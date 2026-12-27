(function () {
  'use strict';
  if (window.__haevichiDetail) return;
  const page = document.getElementById('hae-page');
  if (!page) return;
  const abort = new AbortController(), signal = abort.signal;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const designMode = new URLSearchParams(location.search).has('haevichi-design');
  const base = new URL('../Haevichi/', location.href).href;
  const node = id => page.querySelector('[data-node-id="' + id + '"]');
  const on = (el, type, fn, options) => el.addEventListener(type, fn, { ...options, signal });
  const live = [], selectedRooms = new Set(), disposers = [];
  let active = null, motion = null, resizeFrame = 0;
  const legacyCanvas = page.querySelector('.hae-legacy-canvas');
  const compactLayout = matchMedia('(max-width: 1024px)');
  const roomSection = document.getElementById('haevichi-section-12');
  const fluidSections = Array.from(legacyCanvas.querySelectorAll(
    ':scope > :is(#haevichi-section-13, #haevichi-section-14, #haevichi-section-15, #haevichi-section-16, #haevichi-section-17, #haevichi-section-18, #haevichi-final-design)'
  ), (section) => {
    const board = section.querySelector(':scope > .hae-legacy-artboard');
    return { section, board, children: Array.from(board.childNodes),
      headings: Array.from(board.querySelectorAll(':scope > .case-heading--section')),
      tail: null };
  }).filter(({ headings }) => headings.length);

  function placeFluidHeadings(mobile) {
    // Measure before moving any title or resizing an artboard.
    const changes = fluidSections.filter(({ section }) =>
      section.classList.contains('hae-fluid-editorial') !== mobile);
    const heights = mobile ? changes.map(({ board }) => getComputedStyle(board).height) : [];
    for (const [index, record] of changes.entries()) {
      const { section, board, children, headings } = record;
      if (mobile) {
        section.style.setProperty('--hae-fluid-art-height', heights[index]);
        section.classList.add('hae-fluid-editorial');
        for (const h of headings) h.classList.add('hae-fluid-heading');
        section.insertBefore(headings[0], board);
        if (headings.length === 2 && section.id === 'haevichi-section-15') {
          const tail = document.createElement('div');
          tail.className = 'hae-facility-tail';
          const art = document.createElement('div');
          art.className = 'hae-facility-tail__art';
          art.append(...children.slice(children.indexOf(headings[1]) + 1));
          tail.append(art);
          section.append(headings[1], tail);
          record.tail = tail;
        }
      } else {
        board.replaceChildren(...children);
        record.tail?.remove();
        record.tail = null;
        for (const h of headings) h.classList.remove('hae-fluid-heading');
        section.classList.remove('hae-fluid-editorial');
        section.style.removeProperty('--hae-fluid-art-height');
      }
    }
  }
  function resize() {
    const viewportWidth = document.documentElement.clientWidth;
    legacyCanvas.style.width = Math.max(1920, viewportWidth) + 'px';
    const artboardZoom = Math.min(viewportWidth / 1920, 1);
    legacyCanvas.style.zoom = String(artboardZoom);
    legacyCanvas.style.setProperty('--hae-legacy-zoom', String(artboardZoom));
    placeFluidHeadings(compactLayout.matches);
    if (roomSection && compactLayout.matches) {
      const roomContentWidth = Math.min(viewportWidth - 40, 544);
      roomSection.style.setProperty('--hae-room-viewport', viewportWidth + 'px');
      roomSection.style.setProperty('--hae-room-counter-zoom', String(1 / artboardZoom));
      roomSection.style.setProperty('--hae-room-detail-desktop-zoom', String(roomContentWidth / 628));
      roomSection.style.setProperty('--hae-room-detail-phone-zoom', String(Math.min(roomContentWidth * .76, 264) / 297));
    }
  }
  resize();
  // Coordinate-only groups span the design canvas. Their transparent extent
  // must not intercept clicks intended for a neighbouring mockup.
  page.querySelectorAll('.hae-layer > div').forEach(el => {
    if (el.style.position === 'relative' && el.style.transform.includes('translate(')) el.classList.add('hae-coordinate-group');
  });
  on(window, 'resize', () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => { resize(); window.ScrollTrigger?.refresh(); }); }, { passive: true });
  function button(label, action, cls) {
    const el = document.createElement('button'); el.type = 'button'; el.textContent = label;
    el.dataset.haeAction = action; el.className = cls || ''; return el;
  }
  // Mount the live personal demo in the real screen area. Keep the original
  // mockup art visible until the document has rendered and retain at most two
  // active frames, so the long portfolio does not load every site at once.
  function sizeLive(item) {
    const ratio = item.host.clientWidth / item.width;
    if (!item.iframe || !ratio || !item.host.clientHeight) return;
    Object.assign(item.iframe.style, {
      width: item.width + 'px',
      height: Math.ceil(item.host.clientHeight / ratio) + 'px',
      transform: 'scale(' + ratio + ')'
    });
  }
  function remember(item) {
    try {
      const url = item.iframe?.contentWindow.location.href;
      if (url && url.startsWith(base)) item.lastURL = url;
    } catch (_) {}
  }
  function closeItem(item) {
    clearTimeout(item.timer);
    if (!item.locked) remember(item);
    item.iframe?.remove();
    item.iframe = null;
    item.host.dataset.liveState = 'idle';
    item.host.tabIndex = item.locked ? -1 : 0;
    if (!item.locked) item.host.setAttribute('role','button');
    if (active === item) active = null;
  }
  function closeLive() { live.forEach(closeItem); active = null; }
  function getSessionState() {
    try { return JSON.parse(sessionStorage.getItem('haevichi-demo-v1') || 'null') || {}; } catch (_) { return {}; }
  }
  const hasPlan = () => { const s = getSessionState(); return !!(s.room && s.plan && s.bookingMode); };
  const hasBooking = () => !!getSessionState().booking;
  function routeFor(item, manual) {
    if (!item.guard || item.guard()) return item.lastURL || item.url;
    // No fabricated booking state: completion/form designs stay illustrative
    // until the corresponding state exists. An explicit click starts the flow.
    return manual ? new URL('reservation.html?room=ocean&plan=1', base).href : null;
  }
  function score(item) {
    const r = item.host.getBoundingClientRect();
    const visibleW = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
    const visibleH = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
    return visibleW * visibleH;
  }
  function openLive(item, manual = false) {
    if (!item || item.iframe || !item.host.clientWidth || !item.host.clientHeight) return;
    const url = routeFor(item, manual);
    if (!url) {
      item.host.dataset.liveState = 'awaiting';
      item.host.setAttribute('aria-label', item.label + ' · 클릭하여 예약 시연 시작');
      return;
    }
    if (live.filter(x => x.iframe).length >= 2) {
      const candidates = live.filter(x => x.iframe && x !== item).sort((a,b) => score(a)-score(b));
      const evict = candidates.find(x => document.activeElement !== x.iframe && score(x) === 0)
        || (manual ? candidates.find(x => document.activeElement !== x.iframe) : null);
      if (!evict) return;
      closeItem(evict);
    }
    const iframe = document.createElement('iframe');
    item.iframe = iframe;
    active = item;
    iframe.className = 'hae-live-frame';
    iframe.title = item.label + ' — 실제 퍼블리싱 사이트';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
    iframe.loading = 'eager';
    if(item.locked){iframe.tabIndex=-1;iframe.setAttribute('inert','');iframe.setAttribute('scrolling','no');iframe.setAttribute('aria-hidden','true');}
    item.host.dataset.liveState = 'pending';
    item.host.tabIndex = -1;
    item.host.setAttribute('aria-label', item.label + ' · 실제 사이트');
    const fail = () => {
      if (item.iframe !== iframe) return;
      closeItem(item);
      item.host.dataset.liveState = 'fallback';
    };
    iframe.addEventListener('load', () => {
      if (item.iframe !== iframe) return;
      let doc; try { doc = iframe.contentDocument; } catch (_) { fail(); return; }
      if (!doc?.body || !doc.body.innerText.trim() || doc.URL === 'about:blank' ||
          !doc.URL.startsWith(base)) { fail(); return; }
      clearTimeout(item.timer);
      if (!item.locked) remember(item);
      else { try { iframe.contentWindow.scrollTo(0,0); } catch (_) {} }
      item.host.dataset.liveState = 'ready';
      item.host.removeAttribute('role');
    });
    iframe.addEventListener('error', fail);
    item.timer = setTimeout(fail, 18000);
    iframe.src = url;
    item.host.append(iframe);
    sizeLive(item);
  }
  function addLive(target, label, path, width, region = {}, guard = null, locked = false) {
    if (!target || designMode) return;
    const host = document.createElement('div');
    host.className = 'hae-live hae-live-current';
    host.dataset.liveState = 'idle';
    host.dataset.liveLabel = label;
    host.dataset.nativeWidth = String(width);
    host.tabIndex = locked ? -1 : 0;
    if (locked) { host.dataset.liveLocked = 'true'; host.setAttribute('aria-hidden','true'); }
    else { host.setAttribute('role','button'); host.setAttribute('aria-label', label + ' · 실제 사이트 시연 열기'); }
    Object.assign(host.style, region);
    target.append(host);
    const item = { host, label, width, url: new URL(path, base).href, iframe: null, guard, locked };
    live.push(item);
    on(host, 'click', e => { if (!locked && e.target === host && !item.iframe) { e.stopPropagation(); openLive(item, true); } });
    on(host, 'keydown', e => { if (!locked && e.target === host && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLive(item, true); } });
    return item;
  }
  function addImageLive(img, regions) {
    if (!img || designMode) return;
    const wrap = document.createElement('div');
    wrap.className = 'hae-live-image' + (img.className ? ' ' + img.className : '');
    const [imageW,imageH] = regions[0][4];
    wrap.style.aspectRatio = imageW + ' / ' + imageH;
    if (img.className) img.className = '';
    img.parentElement.insertBefore(wrap,img);
    wrap.append(img);
    for (const [label,path,width,rect,dimensions,guard,clipPath] of regions) {
      const [x,y,w,h] = rect, [iw,ih] = dimensions;
      addLive(wrap,label,path,width,{
        left: (x/iw*100)+'%', top:(y/ih*100)+'%', width:(w/iw*100)+'%', height:(h/ih*100)+'%',
        right:'auto', bottom:'auto', borderRadius:width===390?'8%':'0',
        ...(clipPath?{clipPath}:{}), zIndex: width===390?'10':'8'
      },guard);
    }
  }
  const q = sel => document.querySelector(sel);
  addLive(q('.hae-hero-preview'), '메인 · 호텔/리조트 · 예약바', '', 1920);
  addLive(q('.hae-hero-phone-screen'), '모바일 예약 완료', 'reservation-complete.html', 390, {}, hasBooking);
  // The comparison's numbered leaders are tied to the authored static screen.
  addLive(q('.hae-facility-window--main'), '부대시설 탐색', 'facility.html', 1920, {left:'0',right:'0',top:'calc(47.8 * var(--fwu))',bottom:'0'});
  addLive(q('.hae-facility-detail-screen'), '트윈 풀 실내 상세', 'facility-ss.html', 1920);
  const loginScreens = q('.hae-login__grid')?.querySelectorAll('.hae-login-phone__screen');
  addLive(loginScreens?.[0], '회원 로그인', 'login.html?tab=member', 390);
  addLive(loginScreens?.[1], '비회원 예약 조회', 'login.html?tab=guest', 390);
  const phonePreviews = [...page.querySelectorAll('.hae-mobile-preview__grid figure img')];
  ['','room-detail.html?room=superior','facility-ss.html'].forEach((path,i) => {
    addImageLive(phonePreviews[i], [[['모바일 메인','모바일 객실 상세','모바일 트윈 풀 상세'][i], path, 390, [61,48,226,459],[350,524]]]);
    const wrap = phonePreviews[i]?.parentElement;
    if (wrap?.classList.contains('hae-live-image')) {
      wrap.classList.add('hae-live-phone-preview');
      const host = wrap.querySelector('.hae-live-current');
      if (host) {
        host.style.borderRadius = '0 0 8% 8%';
        const status = document.createElement('div');
        status.className = 'hae-live-phone-status';
        status.setAttribute('aria-hidden', 'true');
        status.innerHTML = '<span>9:41</span><i></i><svg viewBox="0 0 42 12" fill="currentColor" aria-hidden="true"><path d="M0 8h2v4H0zm4-2h2v6H4zm4-3h2v9H8zm4-3h2v12h-2z"/><path d="M18 4a9 9 0 0 1 12 0l-2 2a6 6 0 0 0-8 0zm3 3a5 5 0 0 1 6 0l-3 3z"/><rect x="31" y="2" width="10" height="8" rx="2" fill="none" stroke="currentColor"/><rect x="33" y="4" width="6" height="4" rx="1"/></svg>';
        wrap.append(status);
      }
    }
  });
  const stepImage = (n,kind) => q('.hae-reservation__step--'+n+' .hae-reservation__'+kind);
  addImageLive(stepImage(1,'desktop'), [
    ['객실 상세','room-detail.html?room=superior',1920,[115,74,653,409],[908,641],null,'polygon(0 0,100% 0,100% 25%,85% 25%,85% 100%,0 100%)'],
    ['모바일 객실 상세','room-detail.html?room=superior',390,[685,212,202,412],[908,641]]
  ]);
  addImageLive(stepImage(2,'desktop'), [['객실 선택 및 비교','reservation.html',1920,[115,64,653,411],[894,561]]]);
  addImageLive(stepImage(2,'mobile'), [['모바일 객실 비교','reservation.html',390,[21,44,211,429],[252,489]]]);
  addImageLive(stepImage(3,'desktop'), [
    ['예약 항목 선택','reservation.html?room=superior&plan=1',1920,[115,64,653,412],[943,561],null,'polygon(0 0,100% 0,100% 8%,90% 8%,90% 100%,0 100%)'],
    ['모바일 예약 항목 선택','reservation.html?room=superior&plan=1',390,[730,125,193,412],[943,561]]
  ]);
  addImageLive(stepImage(4,'desktop'), [['예약자 정보 입력','reservation-guest.html',1920,[115,60,653,424],[894,561],hasPlan]]);
  addImageLive(stepImage(4,'mobile'), [['모바일 예약자 정보 입력','reservation-guest.html',390,[21,44,211,429],[252,489],hasPlan]]);
  addImageLive(stepImage(5,'desktop'), [['예약 완료','reservation-complete.html',1920,[115,64,653,412],[894,561],hasBooking]]);
  addImageLive(stepImage(5,'mobile'), [['모바일 예약 완료','reservation-complete.html',390,[18,108,179,364],[302,487],hasBooking]]);


  let scheduled = false;
  function refreshLive() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      for (const item of live) {
        if (!item.iframe) continue;
        const r = item.host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200 || r.right < 0 || r.left > innerWidth) closeItem(item);
      }
      live.filter(x => !x.iframe && score(x) > 0 && x.host.dataset.liveState !== 'fallback')
        .sort((a,b) => score(b)-score(a)).forEach(x => openLive(x));
    });
  }
  const liveObserver = 'IntersectionObserver' in window ? new IntersectionObserver(refreshLive, {threshold:[0,.1,.5,1]}) : null;
  const liveResize = 'ResizeObserver' in window ? new ResizeObserver(entries => {
    for (const entry of entries) {
      const item = live.find(item => item.host === entry.target);
      if (item) sizeLive(item);
    }
  }) : null;
  live.forEach(item => { liveObserver?.observe(item.host); liveResize?.observe(item.host); });
  on(window, 'resize', () => { live.forEach(sizeLive); refreshLive(); }, { passive:true });
  on(window, 'scroll', refreshLive, {passive:true});
  on(window, 'storage', refreshLive);
  refreshLive();
  disposers.push(() => { liveObserver?.disconnect(); liveResize?.disconnect(); });

  function mockupButton(text) {
    let parent = text.parentElement;
    while (parent && parent !== page) {
      const r = parent.getBoundingClientRect();
      if (r.width >= 24 && r.width <= 180 && r.height >= 10 && r.height <= 45) return parent;
      parent = parent.parentElement;
    }
    return text.parentElement;
  }
  const compareIds = ['113:13465', '113:13501', '113:13535', '113:13664', '113:13690', '113:13677'];
  const roomNames = ['수페리어', '디럭스', '이그제큐티브'];
  compareIds.forEach((id, index) => {
    const text = node(id); if (!text) return;
    const el = mockupButton(text); el.dataset.haeAction = 'select-room'; el.dataset.room = roomNames[index % 3];
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-pressed', 'false');
    el.setAttribute('aria-label', el.textContent.trim() + ' · ' + roomNames[index % 3] + ' 객실 비교');
  });
  ['113:13633', '113:13788'].forEach(id => {
    const text = node(id); if (!text) return;
    const el = mockupButton(text); el.dataset.haeAction = 'compare'; el.setAttribute('role', 'button'); el.tabIndex = 0;
    el.setAttribute('aria-label', el.textContent.trim() + ' · 선택 객실 비교 목록 확인');
  });
  const status = document.createElement('span'); status.className = 'hae-sr-only'; status.setAttribute('aria-live', 'polite'); page.append(status);
  ['113:12067', '113:12073', '113:12081'].forEach(id => {
    const el = node(id); if (!el) return;
    el.dataset.haeAction = 'demo-button'; el.setAttribute('role', 'button'); el.tabIndex = 0;
    el.setAttribute('aria-pressed', 'false');
  });

  // In-place design prototypes, not a claim of a published room-booking route.
  function gallery(id) {
    const root = node(id); if (!root) return;
    const images = [...root.querySelectorAll('img')].filter(img => {
      const r = img.getBoundingClientRect();
      return !/\.svg(?:$|\?)/.test(img.src) && r.width > 60 && r.height > 20 && r.width / r.height > 1.15;
    });
    const main = images.reduce((best, img) => {
      const r = img.getBoundingClientRect(), old = best?.getBoundingClientRect();
      return !old || r.width * r.height >= old.width * old.height - 1 ? img : best;
    }, null); if (!main) return;
    const sources = [...new Set(images.map(img => img.getAttribute('src')))]; if (sources.length < 2) return;
    let current = Math.max(0, sources.indexOf(main.getAttribute('src'))), pointerX = 0;
    function change(step) {
      current = (current + step + sources.length) % sources.length; main.src = sources[current]; root.dataset.galleryIndex = String(current);
      if (!reduced && window.gsap) gsap.fromTo(main, { opacity: .45 }, { opacity: 1, duration: .35, clearProps: 'opacity' });
    }
    root.dataset.gallery = id; root.setAttribute('aria-label', '객실 사진 슬라이더 — Figma 시안'); root.tabIndex = 0;
    on(root, 'keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); change(e.key === 'ArrowRight' ? 1 : -1); } });
    on(root, 'pointerdown', e => { pointerX = e.clientX; });
    on(root, 'pointerup', e => { if (Math.abs(e.clientX - pointerX) > 25) change(e.clientX < pointerX ? 1 : -1); });
    images.forEach(image => { if (image !== main) { image.style.pointerEvents = 'auto'; image.style.cursor = 'pointer'; on(image, 'click', () => { current = Math.max(0, sources.indexOf(image.getAttribute('src'))); change(0); }); } });
    root.dataset.galleryIndex = String(current);
  }
  ['113:13371', '113:12168', '113:8523'].forEach(gallery);

  function link(id, url, label) {
    const el = node(id); if (!el) return;
    el.dataset.haeAction = 'external'; el.dataset.url = url; el.setAttribute('role', 'link'); el.tabIndex = 0;
    if (label) el.setAttribute('aria-label', label);
  }
  link('113:8804', base, '실제 메인 사이트 새 창에서 열기');
  node('113:11797')?.querySelectorAll('p').forEach(text => {
    const name = text.textContent.trim().toLowerCase();
    const compact = name.replace(/\s/g, '');
    const parentBounds = text.parentElement.getBoundingClientRect();
    const target = parentBounds.width <= 600 && parentBounds.height <= 140 ? text.parentElement : text;
    if (name === 'github' || compact === 'livesite' || compact === '라이브사이트') {
      const el = target; el.dataset.haeAction = 'external';
      el.dataset.url = name === 'github' ? 'https://github.com/bds040305-star/Haevichi' : base;
      el.setAttribute('role', 'link'); el.tabIndex = 0;
    }
    if (compact === '전체프로젝트로돌아가기' || compact === '다음프로젝트') {
      const el = target;
      el.dataset.haeAction = compact === '다음프로젝트' ? 'next-project' : 'back';
      el.setAttribute('role', 'link'); el.tabIndex = 0;
    }
  });
  function action(el, event) {
    switch (el.dataset.haeAction) {
      case 'back': goBack(event); break;
      case 'next-project': location.href = new URL('lh.html', document.baseURI).href; break;
      case 'demo-button': el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true')); break;
      case 'external': window.open(el.dataset.url, '_blank', 'noopener'); break;
      case 'select-room': {
        const room = el.dataset.room; selectedRooms.has(room) ? selectedRooms.delete(room) : selectedRooms.add(room);
        page.querySelectorAll('[data-room="' + room + '"]').forEach(e => e.setAttribute('aria-pressed', String(selectedRooms.has(room))));
        status.textContent = 'Figma 비교 시안: ' + [...selectedRooms].join(', '); break;
      }
      case 'compare': {
        const rooms = [...selectedRooms];
        status.textContent = rooms.length
          ? '비교에 담은 객실: ' + rooms.join(', ')
          : '비교할 객실을 담아 주세요.';
        break;
      }
    }
  }
  on(document, 'click', e => {
    const target = e.target.closest('[data-hae-action]');
    if (target) { e.preventDefault(); action(target, e); return; }
  });
  on(document, 'keydown', e => {
    const target = e.target.closest('[data-hae-action]');
    if (target && e.target.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); action(target, e); }
  });
  let back = document.getElementById('hae-back');
  if (back?.classList.contains('hae-coordinate-group')) {
    const visibleLogo = back.querySelector('img')?.parentElement;
    if (visibleLogo) {
      ['id', 'role', 'tabindex', 'aria-label'].forEach(name => back.removeAttribute(name));
      visibleLogo.id = 'hae-back'; visibleLogo.setAttribute('role', 'link'); visibleLogo.tabIndex = 0;
      visibleLogo.setAttribute('aria-label', '프로젝트로 돌아가기'); back = visibleLogo;
    }
  }
  function goBack(e) {
    e.preventDefault(); closeLive();
    if (parent !== window) parent.postMessage({ type: 'haevichi-case-close' }, location.origin);
    else location.href = 'index.html#works';
  }
  if (back) { on(back, 'click', goBack); on(back, 'keydown', e => { if (e.key === 'Enter') goBack(e); }); }

  function initMotion() {
    if (reduced || designMode || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    motion = gsap.context(() => {
      gsap.fromTo(document.querySelector('.hae-portfolio-hero__device'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.25, ease: 'power3.inOut', clearProps: 'clipPath' });
      page.querySelectorAll('.hae-section').forEach((section, index) => {
        if (!index) return;
        const titles = [...section.querySelectorAll('[data-node-id]')].filter(el => parseFloat(getComputedStyle(el).fontSize) >= 40 && el.getBoundingClientRect().height > 0 && el.textContent.trim() && !el.querySelector('[data-node-id]'));
        if (titles.length) gsap.fromTo(titles, { clipPath: 'inset(0 0 100% 0)', opacity: .25 }, {
          clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 1.05, stagger: .13, ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 78%', once: true }, clearProps: 'clipPath,opacity'
        });
        const pictures = [...section.querySelectorAll('img')].filter(img => {
          const r = img.getBoundingClientRect(); return r.width > 240 && r.height > 160 && !/\.svg$/.test(img.getAttribute('src') || '');
        }).slice(0, index === 15 ? 2 : 4);
        if (pictures.length) gsap.fromTo(pictures, { opacity: .2, clipPath: index % 2 ? 'inset(0 8% 0 8%)' : 'inset(12% 0 0 0)' }, {
          opacity: 1, clipPath: 'inset(0 0 0 0)', duration: 1.3, stagger: .12, ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 72%', once: true }, clearProps: 'opacity,clipPath'
        });
      });
      const journey = document.getElementById('haevichi-section-7');
      const line = journey?.querySelector('.hae-portfolio-journey__curve img');
      if (line) gsap.fromTo(line, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: journey, start: 'top 70%', end: 'top 20%', scrub: .65 } });
      const facility = node('113:10253');
      if (facility) gsap.fromTo(facility, { y: 44 }, { y: 0, ease: 'none', scrollTrigger: { trigger: facility, start: 'top bottom', end: 'top 40%', scrub: .8 } });
      if (innerWidth >= 1600 && node('113:9293')) ScrollTrigger.create({ trigger: '#haevichi-section-11', start: 'top top', end: '+=150', pin: node('113:9293'), pinSpacing: false, pinType: 'transform', onLeave: self => self.kill(true) });
    }, page);
    page.dataset.motionReady = 'true';
  }
  initMotion();
  if (!reduced && !designMode && window.gsap) ['113:9006', '113:9013', '113:9020', '113:9728', '113:9782', '113:10411'].forEach(id => {
    const root = node(id), image = root && [...root.querySelectorAll('img')]
      .filter(el => !/\.svg(?:$|\?)/.test(el.getAttribute('src') || ''))
      .sort((a, b) => { const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect(); return br.width * br.height - ar.width * ar.height; })[0];
    if (!root || !image) return;
    let raf = 0;
    on(root, 'pointermove', e => {
      if (e.pointerType === 'touch' || live.some(item => item.iframe && item.host.parentElement === root)) return;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
        const r = root.getBoundingClientRect(); gsap.to(image, { x: ((e.clientX - r.x) / r.width - .5) * 5, y: ((e.clientY - r.y) / r.height - .5) * 5, scale: 1.012, duration: .55, overwrite: 'auto' });
      });
    });
    on(root, 'pointerleave', () => { cancelAnimationFrame(raf); gsap.to(image, { x: 0, y: 0, scale: 1, duration: .6, overwrite: 'auto', clearProps: 'transform' }); });
    disposers.push(() => cancelAnimationFrame(raf));
  });
  function settle() { motion?.revert(); motion = null; page.dataset.motionReady = 'settled'; window.HaevichiOcean?.stop(); }
  const api = { live, selectedRooms, settle, closeLive, get active() { return active; }, destroy() { closeLive(); settle(); abort.abort(); cancelAnimationFrame(resizeFrame); placeFluidHeadings(false); disposers.forEach(fn => fn()); } };
  window.__haevichiDetail = api;
  on(window, 'pagehide', () => api.destroy(), { once: true });
})();
