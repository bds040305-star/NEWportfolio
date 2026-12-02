const IMAGES = {"lh-home": "../images/portfolio-media/7d9a991a3e150ed0d897cfc5.webp", "lh-condition": "../images/portfolio-media/b4507b1bb14c591dc0190b43.webp", "lh-list": "../images/portfolio-media/207560b13c4d270746c91755.webp", "before-facility-twinpool": "../images/portfolio-media/2ed164fa0355e0595d24e9d6.jpg", "after-facility-twinpool": "../images/portfolio-media/4c3f4d18e2294762cb035468.jpg", "after-full-page": "../images/portfolio-media/8b4a404bd5002b0bdc263f3e.jpg", "before-live-site": "../images/portfolio-media/4a6e25587fde7bfe3f8e4568.jpg", "ia-map": "../images/portfolio-media/cbb437a1d805888610556003.jpg", "before-rooms": "../images/portfolio-media/281172ac908a219171d04219.jpg", "after-rooms": "../images/portfolio-media/59ce2e5ee5218f98bc715786.jpg", "before-moments": "../images/portfolio-media/c95d7981fc82f08c4f18a78c.jpg", "before-hashtag": "../images/portfolio-media/cd677accaa5d37ce4136ea26.jpg", "before-home": "../images/portfolio-media/dd21b933256f81bb2c168163.jpg", "thumb-hero-2": "../images/portfolio-media/ad8e10ac7bbb9c92d340319d.jpg", "ds-colors": "../images/portfolio-media/00019599a79c0eaa899e8972.jpg", "ds-typography": "../images/portfolio-media/21f7db58112f2797c2193ad5.jpg", "ds-buttons": "../images/portfolio-media/4497000f9d771ac5fa90bf5c.jpg", "thumb-hero-3": "../images/portfolio-media/fc80c485a7adcabce4a56f52.jpg", "before-offer": "../images/portfolio-media/aa08bd71119579d96734f26c.jpg", "after-hero-1": "../images/portfolio-media/81f9613713c654a2a7b97a50.jpg", "after-hero-2": "../images/portfolio-media/1debf32d2fa4d9b9df503e1d.jpg", "ds-navigation": "../images/portfolio-media/1bd4f81339e330ccd972adf8.jpg", "after-hero-main": "../images/portfolio-media/1ea34db585d4f3a5c2ffa893.jpg", "ds-spacing": "../images/portfolio-media/cfcf864f8dc3ae9b2b327876.jpg", "wireframe": "../images/portfolio-media/62ab535c6988115097ca3bd3.jpg", "after-concierge-membership": "../images/portfolio-media/8e6a3c0e13c70c4506752ffa.jpg", "after-facility": "../images/portfolio-media/54b5bb304837988963bffb2a.jpg", "ux-test-renewal": "../images/portfolio-media/b56c074000a50ce8435d4af2.jpg", "after-hero-3": "../images/portfolio-media/4ad12e3eadb1fe4a79b672ac.jpg", "thumb-hero-4": "../images/portfolio-media/347b07f0cc3efd58ddfe0f83.jpg", "after-hero-4": "../images/portfolio-media/63f82a107bacd346caa4f804.jpg", "ds-bookingbar": "../images/portfolio-media/805f6caee77f5748b00393d8.jpg", "callout-facility-all": "../images/portfolio-media/e2ca1573157038872fda979a.jpg", "resv-compare": "../images/portfolio-media/258d57e507681d5bd0a2a92a.jpg", "login-guest": "../images/portfolio-media/243b6a0621d99bca0d77f668.jpg", "fac-convenience1": "../images/portfolio-media/3092b9da5da93a1ca348058a.jpg", "fac-convenience2": "../images/portfolio-media/4d73800aabd04915c171d742.jpg", "fac-convenience3": "../images/portfolio-media/3a2b70b19f178cd29344d644.jpg", "fac-fitness1": "../images/portfolio-media/f6f25d8247d2a4b657dab5e3.jpg", "fac-fitness2": "../images/portfolio-media/74f0bf13877a96b7003f9d72.jpg", "fac-fitness3": "../images/portfolio-media/11e48b866f28e8ab2fe28894.jpg", "fac-fitness4": "../images/portfolio-media/167ad412ac126534fbc9075a.jpg", "fac-gallery1": "../images/portfolio-media/7b7442dd841bfc0634cf16f9.jpg", "fac-kids1": "../images/portfolio-media/1cc2470a09f643c20ede364e.jpg", "fac-kids2": "../images/portfolio-media/76c9b9489df94deef9e0a865.jpg", "after-offer": "../images/portfolio-media/816550789ba666cb4e7c45b3.jpg", "ux-test-current": "../images/portfolio-media/5de76ded2c0ee969bb8b7e40.jpg", "ux-questions": "../images/portfolio-media/76459ad54c65dd9ee3585416.jpg", "before-event": "../images/portfolio-media/fd4b3b1307ee2d5d978e28df.jpg", "after-dining": "../images/portfolio-media/7731915de180465a2d4e1068.jpg", "thumb-hero-1": "../images/portfolio-media/fa7dc58aeeb92811d3f5ae77.jpg"};
document.querySelectorAll('img[data-img]').forEach(function(img){
  var key = img.getAttribute('data-img');
  if(IMAGES[key]) img.src = IMAGES[key];
});

function goView(name){
  var showHaevichi = (name === 'haevichi');
  var showLh = (name === 'lh');
  var showApple = (name === 'apple-tv');
  var showHome = !showHaevichi && !showLh && !showApple;
  var appleEl = document.getElementById('view-apple-tv');
  var homeEl = document.getElementById('view-home');
  var haeEl = document.getElementById('view-haevichi');
  var lhEl = document.getElementById('view-lh');

  function applyDisplay(){
    homeEl.style.display = showHome ? 'block' : 'none';
    haeEl.style.display = showHaevichi ? 'block' : 'none';
    lhEl.style.display = showLh ? 'block' : 'none';
    appleEl.style.display = showApple ? 'block' : 'none';
    window.scrollTo(0,0);
    if(showHaevichi){ heroEntrance('view-haevichi'); initSectionReveal('view-haevichi'); }
    if(showLh){ heroEntrance('view-lh'); initSectionReveal('view-lh'); }
    if(showHome){ heroEntrance('view-home'); }
  }

  if(!goView._ran){
    goView._ran = true;
    applyDisplay();
    return;
  }

  var outgoing = [homeEl, haeEl, lhEl, appleEl].find(function(el){ return el.style.display !== 'none'; });
  if(outgoing) outgoing.classList.add('view-fading');

  setTimeout(function(){
    applyDisplay();
    if(outgoing) outgoing.classList.remove('view-fading');
    var incoming = showApple ? appleEl : (showHaevichi ? haeEl : (showLh ? lhEl : homeEl));
    incoming.classList.add('view-entering');
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ incoming.classList.remove('view-entering'); });
    });
  }, 200);
}

/* ---- Hero entrance ---- */
function heroEntrance(scopeId){
  if(typeof gsap === 'undefined') return;
  var scope = scopeId ? '#' + scopeId + ' ' : '';
  gsap.fromTo(scope + '.hero-anim', {opacity:0, y:30},
    {opacity:1, y:0, duration:0.9, ease:'power2.out', stagger:0.08});
  gsap.fromTo(scope + '.hero-anim-2', {opacity:0, y:24},
    {opacity:1, y:0, duration:0.9, ease:'power2.out', delay:0.25, stagger:0.1});
}

/* ---- Section reveal on scroll ---- */
var sectionRevealInitMap = {};
function initSectionReveal(scopeId){
  if(typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);
  if(sectionRevealInitMap[scopeId]){ ScrollTrigger.refresh(); return; }
  sectionRevealInitMap[scopeId] = true;
  document.querySelectorAll('#' + scopeId + ' .section .wrap').forEach(function(wrap){
    gsap.from(wrap.children, {
      opacity:0, y:36, duration:0.7, ease:'power2.out', stagger:0.1,
      scrollTrigger:{ trigger: wrap, start:'top 82%' }
    });
  });
}

/* ---- Scroll progress + sticky header shadow ---- */
(function(){
  var views = [
    { id:'view-haevichi', bar:'scrollProgress' },
    { id:'view-lh', bar:'scrollProgressLh' }
  ];
  window.addEventListener('scroll', function(){
    var active = views.find(function(v){
      return document.getElementById(v.id).style.display === 'block';
    });
    if(!active) return;
    var bar = document.getElementById(active.bar);
    var header = document.querySelector('#' + active.id + ' header');
    var h = document.documentElement;
    var scrolled = h.scrollTop;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (scrolled / max) * 100 : 0;
    if(bar) bar.style.width = pct + '%';
    if(header) header.classList.toggle('is-scrolled', scrolled > 10);
  }, { passive:true });
})();

/* ---- Before/After drag comparison (multiple instances) ---- */
document.querySelectorAll('.ba-media').forEach(function(media){
  var afterWrap = media.querySelector('.ba-after-wrap');
  var handle = media.querySelector('.ba-handle');
  var dragging = false;

  function setPercent(pct){
    pct = Math.max(0, Math.min(100, pct));
    afterWrap.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
    handle.style.left = pct + '%';
  }
  function fromEvent(e){
    var rect = media.getBoundingClientRect();
    var x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    setPercent((x / rect.width) * 100);
  }
  media.addEventListener('pointerdown', function(e){ dragging = true; fromEvent(e); });
  window.addEventListener('pointermove', function(e){ if(dragging) fromEvent(e); });
  window.addEventListener('pointerup', function(){ dragging = false; });
  media.addEventListener('touchstart', function(e){ dragging = true; fromEvent(e); }, {passive:true});
  window.addEventListener('touchmove', function(e){ if(dragging) fromEvent(e); }, {passive:true});
  window.addEventListener('touchend', function(){ dragging = false; });

  setPercent(50);
});

/* ---- Interaction section: smooth scroll demo links ---- */
document.querySelectorAll('.ix-link').forEach(function(link){
  link.addEventListener('click', function(e){
    e.preventDefault();
    var target = document.querySelector(link.getAttribute('href'));
    if(target) target.scrollIntoView({behavior:'smooth', block:'center'});
  });
});
document.getElementById('open-haevichi').addEventListener('click', function(e){
  e.preventDefault();
  goView('haevichi');
});
document.getElementById('open-lh').addEventListener('click', function(e){
  e.preventDefault();
  goView('lh');
});
['back-home', 'back-home-lh', 'footer-home', 'footer-home-lh', 'back-home-apple', 'footer-home-apple'].forEach(function(id){
  var el = document.getElementById(id);
  if(el) el.addEventListener('click', function(e){
    e.preventDefault();
    history.replaceState(null,'','#home');
    goView('home');
  });
});

goView(location.hash === '#apple-tv' ? 'apple-tv' : 'home');
document.getElementById('open-apple-tv').addEventListener('click', function(e){e.preventDefault();if(location.hash==='#apple-tv')goView('apple-tv');else location.hash='apple-tv';});
window.addEventListener('hashchange',function(){if(location.hash==='#apple-tv')goView('apple-tv');else if(document.getElementById('view-apple-tv').style.display==='block' && !location.hash.startsWith('#at-'))goView('home');});
