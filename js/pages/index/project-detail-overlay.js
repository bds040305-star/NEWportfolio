(function(){
  const overlay=document.getElementById('caseStudyOverlay');
  const frame=document.getElementById('caseStudyFrame');
  const closeBtn=document.getElementById('caseStudyClose');
  const confirmDialog=document.getElementById('projectDetailConfirm');
  const confirmTitle=document.getElementById('projectDetailConfirmTitle');
  const confirmAccept=document.getElementById('projectDetailConfirmAccept');
  const confirmCancel=confirmDialog.querySelector('.project-detail-confirm__cancel');
  const pageRegions=document.querySelectorAll('body > header, #portfolio-main, #contact');
  const cards=[...document.querySelectorAll('.v-project-card')];
  const keys=['apple','razer','haevichi','lh','wells'];
  cards.forEach((card,i)=>{ if(!card.dataset.case) card.dataset.case=keys[i]||''; });

  const APPLE_CASE_STANDALONE = "apple-detail.html?v=20261208-common-section-motion-v1";
  const WELLS_CASE_STANDALONE = "wells-detail.html?v=20261208-common-section-motion-v1";
  let opener;
  function setBackgroundInert(inert) {
    pageRegions.forEach(region => { region.inert = inert; });
  }
  function restoreProjectFocus() {
    setBackgroundInert(false);
    opener?.focus({preventScroll:true});
    opener=null;
  }
  async function openCase(key){
    overlay.inert=false;
    if(key==='razer'){
      overlay.classList.remove('is-loaded');
      overlay.style.display='block';
      requestAnimationFrame(()=>overlay.classList.add('is-open'));
      overlay.setAttribute('aria-hidden','false');
      document.body.classList.add('case-overlay-open');
      closeBtn.style.display='';
      frame.onload=()=>{overlay.classList.add('is-loaded');try{frame.contentWindow.scrollTo(0,0)}catch(err){}};
      frame.removeAttribute('srcdoc');
      frame.src=new URL('razer-detail.html?v=20261208-progress-visible',document.baseURI).href;
      return;
    }
    if(key==='haevichi'){
      overlay.classList.remove('is-loaded');
      overlay.style.display='block';
      requestAnimationFrame(()=>overlay.classList.add('is-open'));
      overlay.setAttribute('aria-hidden','false');
      document.body.classList.add('case-overlay-open');
      closeBtn.style.display='';
      frame.onload=()=>{overlay.classList.add('is-loaded');try{frame.contentWindow.scrollTo(0,0)}catch(err){}};
      frame.removeAttribute('srcdoc');
      frame.src=new URL('haevichi-detail.html?v=20261208-haevichi-transition-fullwidth',document.baseURI).href;
      return;
    }
    if(key==='lh'){
      overlay.classList.remove('is-loaded');
      overlay.style.display='block';
      requestAnimationFrame(()=>overlay.classList.add('is-open'));
      overlay.setAttribute('aria-hidden','false');
      document.body.classList.add('case-overlay-open');
      closeBtn.style.display='';
      frame.onload=()=>{ overlay.classList.add('is-loaded'); try{frame.contentWindow.scrollTo(0,0)}catch(err){} };
      frame.removeAttribute('srcdoc');
      frame.src=new URL('lh.html?v=20261208-common-section-motion-v1',document.baseURI).href;
      return;
    }
    if(key==='wells'){
      overlay.classList.remove('is-loaded');
      overlay.style.display='block';
      requestAnimationFrame(()=>overlay.classList.add('is-open'));
      overlay.setAttribute('aria-hidden','false');
      document.body.classList.add('case-overlay-open');
      document.getElementById('caseStudyClose').style.display='';
      frame.onload=()=>{overlay.classList.add('is-loaded');try{frame.contentWindow.scrollTo(0,0)}catch(err){}};
      frame.removeAttribute('srcdoc');frame.src=new URL(WELLS_CASE_STANDALONE,document.baseURI).href;
      return;
    }
    if(!['haevichi','lh','apple'].includes(key)){
      const oldModal=document.querySelector('.soi-project-modal');
      if(oldModal){
        const title=oldModal.querySelector('.soi-modal-title');
        if(title) title.textContent='WELLS FARM';
        oldModal.classList.add('open');oldModal.setAttribute('aria-hidden','false');
      }
      return;
    }
    overlay.classList.remove('is-loaded');
    overlay.style.display='block';
    requestAnimationFrame(()=>overlay.classList.add('is-open'));
    overlay.setAttribute('aria-hidden','false');
    document.body.classList.add('case-overlay-open');
    try{
      if(key==='apple'){
        document.getElementById('caseStudyClose').style.display='';
        frame.onload=()=>{ overlay.classList.add('is-loaded'); try{frame.contentWindow.scrollTo(0,0)}catch(err){} };
        frame.removeAttribute('srcdoc');frame.src=new URL(APPLE_CASE_STANDALONE,document.baseURI).href;
        return;
      }
    }catch(err){
      const loading=document.getElementById('caseStudyLoading');
      if(loading) { loading.style.display='grid'; loading.innerHTML='<p style="font-size:13px;letter-spacing:0;max-width:360px;text-align:center;line-height:1.7;color:#fff;padding:24px">상세페이지를 불러오지 못했어요. 페이지를 새로고침한 뒤 다시 시도해 주세요.<br><small>'+String(err.message||err).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]))+'</small></p>'; }
    }
  }

  window.addEventListener('message', (event) => {
    if (event.origin === location.origin && event.source === frame.contentWindow &&
        event.data?.type === 'apple-case-ready' && overlay.getAttribute('aria-hidden') === 'false') {
      overlay.classList.add('is-loaded');
    }
  });
  window.addEventListener('message',(e)=>{if(e.source===frame.contentWindow && e.data && e.data.type==='apple-case-close'){ const btn=document.getElementById('caseStudyClose'); if(btn)btn.click(); }});
  window.addEventListener('message',(e)=>{if(e.origin===location.origin && e.source===frame.contentWindow && e.data && e.data.type==='haevichi-case-close')closeBtn.click();});
  window.addEventListener('message',(e)=>{if(e.source===frame.contentWindow && e.data && e.data.type==='wells-case-close'){ const btn=document.getElementById('caseStudyClose'); if(btn)btn.click(); }});
  window.addEventListener('message',event=>{
    if(event.origin===location.origin && event.source===frame.contentWindow && event.data?.type==='lh-case-close') closeBtn.click();
  });
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow ||
        overlay.inert || event.data?.type !== 'lh-case-navigate' ||
        !['haevichi', 'wells'].includes(event.data.key)) return;
    opener = cards.find(card => card.dataset.case === event.data.key && card.tabIndex >= 0) || opener;
    openCase(event.data.key);
    closeBtn.focus({preventScroll:true});
  });
  let pendingCaseKey=null;
  const caseTitles={haevichi:'해비치 호텔앤리조트 제주',lh:'LH 청약플러스',apple:'Apple TV',wells:'Wells Mini Farm',razer:'RAZER'};
  function showConfirm(key, card){
    opener=cards.find(item=>item.dataset.case===key && item.tabIndex>=0) || card;
    pendingCaseKey=key;
    if(confirmTitle) confirmTitle.textContent=caseTitles[key]||'선택한 프로젝트';
    setBackgroundInert(true);
    confirmDialog.inert=false;
    confirmDialog.classList.add('is-open');
    confirmDialog.setAttribute('aria-hidden','false');
    document.body.classList.add('project-confirm-open');
    if(confirmAccept) confirmAccept.focus({preventScroll:true});
  }
  function hideConfirm(restoreFocus=true){
    confirmDialog.classList.remove('is-open');
    confirmDialog.inert=true;
    confirmDialog.setAttribute('aria-hidden','true');
    document.body.classList.remove('project-confirm-open');
    pendingCaseKey=null;
    if(restoreFocus) restoreProjectFocus();
  }
  confirmDialog.querySelectorAll('[data-confirm-cancel]').forEach(btn=>btn.addEventListener('click',()=>hideConfirm()));
  confirmAccept.addEventListener('click',function(){
    const key=pendingCaseKey;
    hideConfirm(!key);
    if(!key) return;
    openCase(key);
    closeBtn.focus({preventScroll:true});
  });

  function closeCase(){
    overlay.classList.remove('is-open','is-loaded');
    overlay.inert=true;
    overlay.setAttribute('aria-hidden','true');
    document.body.classList.remove('case-overlay-open');
    restoreProjectFocus();
    setTimeout(()=>{
      if(!overlay.inert) return;
      overlay.style.display='none';frame.removeAttribute('srcdoc');frame.src='about:blank';
    },300);
  }

  // Project cards: use one click path only. The old pointerup handler opened
  // the confirmation first and then suppressed the browser click, which could
  // leave card navigation and the marquee drag handler fighting each other.
  // A normal click opens the confirmation; a drag is filtered by the marquee
  // handler below and never navigates.
  let projectPointerStart = null;
  let lastPressedProjectCard = null;
  let suppressProjectClickUntil = 0;

  document.addEventListener('pointerdown', function(e) {
    const card = e.target.closest && e.target.closest('.v-project-card');
    lastPressedProjectCard = card || null;
    projectPointerStart = card
      ? { card, x: e.clientX, y: e.clientY, pointerId: e.pointerId }
      : null;
  }, true);

  document.addEventListener('pointerup', function(e) {
    if (!projectPointerStart || projectPointerStart.pointerId !== e.pointerId) return;
    const start = projectPointerStart;
    projectPointerStart = null;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) {
      suppressProjectClickUntil = Date.now() + 500;
      // Clear the guard after the browser's immediate post-drag click dispatch.
      setTimeout(() => { suppressProjectClickUntil = 0; }, 0);
    }
  }, true);

  document.addEventListener('click', function(e) {
    // The marquee uses setPointerCapture(viewport), so after a pointer interaction
    // the browser may retarget click to the viewport instead of the original card.
    const card = (e.target.closest && e.target.closest('.v-project-card')) || lastPressedProjectCard;
    lastPressedProjectCard = null;
    if (!card) return;

    // Ignore the synthetic click generated at the end of a horizontal drag.
    if (Date.now() < suppressProjectClickUntil) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      suppressProjectClickUntil = 0;
      return;
    }

    const key = card.dataset.case;
    if (!['haevichi', 'lh', 'apple', 'wells', 'razer'].includes(key)) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    showConfirm(key, card);
  }, true);


  closeBtn.addEventListener('click',closeCase);
  frame.addEventListener('load',()=>{
    if(overlay.inert || !frame.contentDocument) return;
    frame.contentWindow.addEventListener('keydown',event=>{
      if(event.key==='Escape' && !event.defaultPrevented && !event.target.closest?.('dialog,[role="dialog"]')){
        closeCase();
      }
    });
  });
  confirmDialog.addEventListener('keydown',e=>{
    if(e.key!=='Tab') return;
    e.preventDefault();
    (document.activeElement===confirmAccept ? confirmCancel : confirmAccept).focus();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&confirmDialog.classList.contains('is-open')) hideConfirm();
    else if(e.key==='Escape'&&overlay.classList.contains('is-open')) closeCase();
  });
})();
