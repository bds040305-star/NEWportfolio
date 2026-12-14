/* One shared, additive motion language for comparable case-study sections.
   Only explicitly listed editorial sections; no hero, footer, demos or live controls. */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  if (params.has('design') || params.has('haevichi-design') || params.get('detail-motion') === 'off') return;
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const configs = {
    'apple-main': [
      ['apple-contribution','contribution','.apple-contribution__work > div'],
      ['apple-overview','overview','.apple-overview__details > section'],
      ['apple-research','research','.apple-research__card'],
      ['apple-persona','persona','.apple-persona__row'],
      ['apple-design-direction','strategy','.apple-direction__row'],
      ['apple-information-architecture','architecture','.apple-ia__diagram'],
      ['apple-user-flow','journey','.apple-flow__steps > li'],
      ['apple-style-guide','style-guide','.apple-guide__layout > section'],
      ['apple-reflection','reflection','.apple-reflection__notes > li']
    ],
    'hae-page': [
      ['haevichi-contribution','contribution','.hae-portfolio-contribution__tasks > li'],
      ['haevichi-section-1','overview',''],
      ['haevichi-research','research','.hae-portfolio-research__sources > li'],
      ['haevichi-section-3','persona','.hae-target__card'],
      ['haevichi-section-6','strategy','.hae-strategy__pair'],
      ['haevichi-section-7','journey','.hae-portfolio-journey__phases > li'],
      ['haevichi-section-9','architecture','.hae-architecture__map,.hae-architecture__steps > li'],
      ['haevichi-section-10','style-guide','.hae-guide__panel']
    ],
    'view-lh': [
      ['lh-contribution','contribution','.lh-contribution__tasks > li'],
      ['lh-project-origin','overview',''],
      ['lh-problem-evidence','research','.lh-problem-evidence__card'],
      ['lh-persona','persona','.lh-persona__card'],
      ['lh-design-strategy','strategy',''],
      ['lh-information-architecture','architecture','.lh-information-architecture__tree > img'],
      ['style-guide','style-guide','.lh-style-guide__panel'],
      ['project-reflection','reflection','.lh-project-reflection__notes > article']
    ],
    'razer-main': [
      ['razer-contribution','contribution','[data-name*="Contribution Card"]'],
      ['razer-overview','overview',''],
      ['razer-research','research','[data-name^="Research / column"]'],
      ['razer-persona','persona','[data-name^="Persona / card"]'],
      ['razer-strategy','strategy',''],
      ['razer-architecture','architecture',''],
      ['razer-style-guide','style-guide',''],
      ['razer-reflection','reflection','[data-name="Reflection / editorial rows"] > div']
    ],
    'wf-page': [
      ['wells-contribution','contribution','.wf-contribution-roles > li'],
      ['wells-overview','overview',''],
      ['wells-section-1','research','.wf-background-cards > *'],
      ['wells-section-2','persona','.wf-target-card'],
      ['wells-section-4','strategy','.wf-strategy-pair'],
      ['wells-section-5','journey','.wf-journey-map'],
      ['wells-section-7','style-guide','.wf-style-panel'],
      ['wells-reflection','reflection','.wf-reflection-notes > li']
    ]
  };
  const rootId = Object.keys(configs).find(id => document.getElementById(id));
  if (!rootId) return;
  const root = document.getElementById(rootId);
  const entryDirection = root.dataset.caseMotionEnter === 'top' ? -1 : 1;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const pending = new Map(), active = new Map(), done = new Set();
  const stats = { root: rootId, sections: {}, registered: 0, played: 0 };
  window.__caseCommonMotion = stats;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target, spec = pending.get(element);
      observer.unobserve(element);
      if (!spec || preference.matches) continue;
      pending.delete(element);
      done.add(element);
      if (element.matches(':focus-within')) continue;
      const animation = element.animate(
        [{ transform: 'translateY(' + spec.distance + 'px)', composite: 'add' },
         { transform: 'translateY(0px)', composite: 'add' }],
        { duration: spec.duration, delay: spec.delay, easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'backwards' }
      );
      active.set(element, animation);
      element.dataset.caseMotionState = 'playing';
      stats.played++;
      animation.finished.catch(() => {}).finally(() => {
        if (active.get(element) === animation) active.delete(element);
        element.dataset.caseMotionState = 'finished';
      });
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  function register(element, role, index, section) {
    if (!element || pending.has(element) || done.has(element) ||
        element.closest('[hidden], [aria-hidden="true"], .portfolio-sr-only, .wf-visually-hidden') ||
        element.matches('a,button,input,select,textarea,iframe,video,canvas') ||
        !element.getClientRects().length || getComputedStyle(element).display === 'contents') return;
    const heading = role === 'heading';
    const spec = { distance: (heading ? 9 : 14) * entryDirection, duration: heading ? 420 : 520,
      delay: Math.min(index, 4) * (heading ? 45 : 65) };
    element.dataset.caseMotionTarget = role;
    element.dataset.caseMotionState = 'ready';
    pending.set(element, spec);
    stats.registered++;
    stats.sections[section.id]++;
    if (!preference.matches) observer.observe(element);
  }

  for (const [id, family, groups] of configs[rootId]) {
    const section = document.getElementById(id);
    if (!section || !root.contains(section)) continue;
    section.dataset.caseMotionFamily = family;
    stats.sections[id] = 0;
    const headingId = section.getAttribute('aria-labelledby');
    const heading = headingId ? document.getElementById(headingId) : null;
    if (heading && section.contains(heading)) {
      const header = heading.closest('.case-heading, header') || (rootId === 'razer-main' ? heading.parentElement : null);
      const label = header?.querySelector(':scope > .case-heading__eyebrow, :scope > p[lang="en"], :scope > .wf-section-kicker, :scope > .hae-section-label, :scope > [data-razer-copy="eyebrow"]');
      if (label && label !== heading) register(label, 'heading', 0, section);
      register(heading, 'heading', label ? 1 : 0, section);
    }
    if (groups) {
      Array.from(section.querySelectorAll(groups)).forEach((element,index) => register(element,'item',index,section));
    }
  }
  root.addEventListener('focusin', event => {
    for (const [element, animation] of active) if (element.contains(event.target)) animation.cancel();
  });
  preference.addEventListener('change', () => {
    if (preference.matches) {
      observer.disconnect();
      for (const animation of active.values()) animation.cancel();
    } else for (const element of pending.keys()) observer.observe(element);
  });
  window.addEventListener('pagehide', () => {
    observer.disconnect();
    for (const animation of active.values()) animation.cancel();
  }, {once:true});
})();
