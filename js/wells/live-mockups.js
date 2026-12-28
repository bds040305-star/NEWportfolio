(()=>{'use strict';
const page=document.getElementById('wf-page');if(!page)return;
const demo=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?location.origin+'/Wells-Mini-Farm/':'https://bds040305-star.github.io/Wells-Mini-Farm/';
const assets='assets/images/wells/live-20261227/';
const node=id=>page.querySelector('[data-node-id="'+id+'"]');
const specs={
home:['/','메인'],structure:['/','제품 구조'],control:['/control/3','스마트 제어'],
care:['/notifications/5','오늘의 관리'],journal:['/journal/2','성장 일지'],photo:['/journal/3','재배 기록'], 'photo-filled':['/journal/4','사진 기록'],
harvest:['/journal/8','성장 확인'],history:['/journal/9','수확 이력'],notifications:['/notifications/1','알림 설정'],inbox:['/notifications/3','알림 내역'],'water-guide':['/notifications/6','물 보충 안내'],
 'product-compare':['/rental/1','제품 상세 · 비교'],'rental-form':['/rental/2','렌탈 상담 신청'],'rental-complete':['/rental/4','상담 완료 체험'],'grow-plant':['/experience/1','모종 장착'],'grow-water':['/experience/2','물 채우기'],'grow-light':['/experience/3','조명 켜기'],'grow-harvest':['/experience/4','수확하기'],'grow-complete':['/experience/5','수확 완료'],
my:['/my/1','마이페이지'],fami:['/fami/5','팜이 상담 · 물 보충 안내'],signup:['/signup/1','회원가입'],login:['/login/1','로그인'],reset:['/login/6','비밀번호 찾기']};
let active=null;
const originalArt=matchMedia('(max-width: 767px)');
const entries=[];
// Match the portfolio's latest Figma copy only in its embedded personal-demo previews.
// Restrict edits to the specific authored labels; standalone demo and input behavior stay intact.
const previewCopy=[
 ['389:14385','물 채우기','물 빼기'],
 ['389:12249','체험 3일차 · 새잎이 보였어요','재배 3일차 · 새잎이 보였어요'],
 ['531:1969','29 / 200','28 / 200'],
 ['531:1984','29 / 200','28 / 200'],
 ['389:12790','청경체 · 물 보충 안내','청경채 · 물 보충 안내']
];
function alignPreviewCopy(d,key){
 if(key==='care'&&d.querySelector('.wf-canvas[data-view="389:14035"]')&&!d.getElementById('wf-case-care-style')){
  const sheet=d.createElement('style');sheet.id='wf-case-care-style';
  sheet.textContent='[data-node-id="389:14053"],[data-node-id="529:2878"],.wf-hotspot[data-action-id="529:2886"],.wf-hotspot[data-action-id="529:3290"]{display:none!important}[data-node-id="389:14046"]{width:280px!important;white-space:nowrap}';d.head.append(sheet);
 }
 for(const [id,old,label] of previewCopy){
  const n=d.querySelector('[data-node-id="'+id+'"]');
  if(n?.textContent.trim()===old)n.textContent=label;
 }
}
function install(host,key,image=null,geometry=null){
 if(!host||!specs[key])return;
 const [route,label,scroll]=specs[key];
 const layer=document.createElement('div');layer.className='wf-current-preview'+(image?' wf-current-image-layer':'');layer.dataset.wellsScreen=key;
 const shot=document.createElement('img');shot.className='wf-current-shot';shot.src=assets+key+'.webp?v=20261227-figma-sync';shot.alt='현재 웹 구현 · '+label;shot.loading='eager';shot.decoding='async';
 const launch=document.createElement('button');launch.type='button';launch.className='wf-current-launch';launch.setAttribute('aria-label',label+' 직접 체험');launch.innerHTML='<span>직접 체험 ↗</span>';
 const close=document.createElement('button');close.type='button';close.className='wf-current-close';close.setAttribute('aria-label',label+' 체험 닫기');close.textContent='×';
 layer.append(shot,launch,close);
 if(!image&&getComputedStyle(host).position==='static')host.style.position='relative';
 host.removeAttribute('aria-hidden');host.append(layer);
 const item={layer,launch,frame:null,route,scroll,timeout:null,fit(){
  if(!this.frame||!layer.clientWidth)return;const scale=layer.clientWidth/390;
  this.frame.style.height=layer.clientHeight/scale+'px';this.frame.style.transform='scale('+scale+')';
 },place(){
  if(!image)return;const r=image.getBoundingClientRect(),h=host.getBoundingClientRect();
  if(!r.width||!h.width)return;const sx=h.width/host.offsetWidth,sy=h.height/host.offsetHeight;
  const g=typeof geometry==='function'?geometry(r):geometry;
  layer.style.left=(r.left-h.left+r.width*g[0])/sx+'px';layer.style.top=(r.top-h.top+r.height*g[1])/sy+'px';
  layer.style.width=r.width*g[2]/sx+'px';layer.style.height=r.height*g[3]/sy+'px';
  this.fit();
 },close(){
  clearTimeout(this.timeout);this.copyObserver?.disconnect();this.copyObserver=null;this.frame?.remove();this.frame=null;layer.classList.remove('is-active');layer.querySelector('.wf-current-external')?.remove();
  launch.disabled=false;launch.firstChild.textContent='직접 체험 ↗';if(active===this)active=null;
 },open(override=this.route){
  if(originalArt.matches)return;
  if(active===this&&this.frame&&this.openedRoute===override)return;active?.close();this.openedRoute=override;active=this;let frame=document.createElement('iframe');this.frame=frame;frame.title=label+' — 실제 웰스팜 웹 체험';frame.setAttribute('allow','fullscreen');frame.referrerPolicy='strict-origin-when-cross-origin';
  launch.disabled=true;launch.firstChild.textContent='연결 중…';layer.append(frame);this.fit();
  const url=override==='/'?demo:demo+'#'+override;
  const failure=()=>{if(this.frame!==frame)return;this.close();const link=document.createElement('a');link.className='wf-current-external';link.href=url;link.target='_blank';link.rel='noopener';link.textContent='사이트 직접 열기 ↗';layer.append(link);};
  const verify=()=>{
    if(this.frame!==frame)return;
    let d;try{d=frame.contentDocument;}catch(_){}
    if(d?.querySelector('.wf-design > div')?.getBoundingClientRect().height>0){
      const style=d.createElement('style');style.textContent='html, body { scrollbar-width:none; } html::-webkit-scrollbar, body::-webkit-scrollbar {display:none;}';d.head.append(style);
      alignPreviewCopy(d,key);this.copyObserver?.disconnect();this.copyObserver=new MutationObserver(()=>alignPreviewCopy(d,key));this.copyObserver.observe(d.body,{childList:true,characterData:true,subtree:true});
      if(this.scroll&&override===this.route){frame.contentWindow.scrollTo(0,this.scroll);requestAnimationFrame(()=>frame.contentWindow?.scrollTo(0,this.scroll));}
      d.addEventListener('keydown',e=>{if(e.key==='Escape'){this.blocked=true;this.close();}});
      layer.classList.add('is-active');clearTimeout(this.timeout);return;
    }
    this.timeout=setTimeout(verify,100);
  };
  this.timeout=setTimeout(failure,18000);
  // Only reveal the iframe after the current app has mounted.
  frame.addEventListener('load',()=>{if(this.frame!==frame)return;clearTimeout(this.timeout);let tries=0;const poll=()=>{if(this.frame!==frame)return;let d;try{d=frame.contentDocument;}catch(_){}if(d?.querySelector('.wf-design > div')?.getBoundingClientRect().height>0){verify();return;}if(++tries>=160){failure();return;}this.timeout=setTimeout(poll,100);};poll();},{once:true});
  frame.src=url;
 }};
 launch.addEventListener('click',e=>{e.stopPropagation();item.blocked=false;item.open();});
 close.addEventListener('click',e=>{e.stopPropagation();item.blocked=true;item.close();launch.focus({preventScroll:true});});
 const ro=new ResizeObserver(()=>{item.place();item.fit();});ro.observe(layer);if(image){ro.observe(image);ro.observe(host);image.addEventListener('load',()=>item.place());item.place();}
 entries.push(item);return item;
}
function img(selector,key,g=[.17,.045,.66,.925]){
 const image=page.querySelector(selector);if(!image)return;const host=image.parentElement;
 if(getComputedStyle(host).position==='static')host.style.position='relative';
 return install(host,key,image,g);
}
for(const host of page.querySelectorAll('[data-wells-case-preview]')){
 const preview=install(host,host.dataset.wellsCasePreview);
 if(preview){const fallback=host.querySelector(':scope > a');if(fallback){fallback.hidden=true;fallback.style.display='none';}}
}
const desktop={'389:4663':'home','389:2904':'structure','389:3190':'control','389:3278':'care','389:3347':'journal','389:3409':'photo','389:3438':'photo-filled','389:3947':'notifications','389:3990':'inbox','389:3895':'water-guide','389:4033':'my','389:4124':'fami','389:4191':'signup','389:4263':'login','389:4324':'reset'};
for(const [id,key] of Object.entries(desktop))install(node(id),key);
install(node('389:3492')?.querySelector('[data-name="전체 재배 이력"]'),'history');
const hero=page.querySelector('.wf-hero-phone-viewport');if(hero){hero.querySelector('iframe')?.remove();hero.classList.add('is-ready');install(hero,'home');}
const controls=install(node('113:9579'),'control');
for(const [id,key] of Object.entries({'113:9316':'structure','113:10455':'fami','113:10166':'login'}))install(node(id),key);
install(page.querySelector('.wf-photo-before .wf-photo-journal-screen'),'photo');
install(page.querySelector('.wf-photo-after .wf-photo-journal-screen'),'photo-filled');
img('[data-node-id="389:3467"] img','harvest',[.313,.140,.400,.562]);
img('.wf-harvest-growth .wf-harvest-phone-status img','harvest',[.313,.160,.400,.643]);
img('.wf-daily-care-phone','care');
img('.wf-daily-journal-phone img','journal');
const steps=page.querySelectorAll('.wf-notifications-step img');steps.forEach((image,i)=>{if(i<3){const host=image.parentElement;if(getComputedStyle(host).position==='static')host.style.position='relative';install(host,['notifications','inbox','water-guide'][i],image,[.17,.055,.66,.91]);}});
img('.wf-mypage-phone-status picture img','my',[.33,.035,.34,.94]);
img('.wf-account-stage:nth-child(1) img','signup');
img('.wf-account-stage:nth-child(3) img','reset');
// Link helper cards to an actual current smart-control screen, rather than outdated aliases.
function enterControl(el,path){el?.addEventListener('click',e=>{if(originalArt.matches||!controls||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();controls.layer.scrollIntoView({behavior:'smooth',block:'center'});controls.open(path);});}
enterControl(node('113:10448'),'/control/3');
for(const [id,path] of [['113:9632','/control/2'],['113:9638','/control/6']])enterControl(node(id),path);
for(const link of page.querySelectorAll('a[href*="Wells-Mini-Farm/#/"]')){
 const path=link.getAttribute('href').split('#')[1];let replacement=({'/chat':'/fami/1','/signup':'/signup/1','/login':'/login/1','/reset-password':'/login/6','/structure':'/','/control?tab=temperature':'/control/3','/control?tab=power':'/control/2','/control?tab=light':'/control/6','/control?tab=water':'/control/9','/control?tab=mode':'/control','/control?tab=lock':'/control','/control?tab=timer':'/control'})[path];
 if(replacement!==undefined)link.href=demo+'#'+replacement;
}
let pending=0;
function selectVisible(){
 pending=0;
 if(originalArt.matches){active?.close();return;}
 const h=innerHeight;
 const visible=entries.map(item=>{const r=item.layer.getBoundingClientRect();const overlap=Math.max(0,Math.min(h,r.bottom)-Math.max(0,r.top));if(overlap<Math.min(70,r.height*.18))item.blocked=false;return {item,r,overlap,ratio:r.height?overlap/r.height:0};}).filter(x=>x.r.width>0&&x.r.height>0&&x.overlap>=Math.min(160,x.r.height*.55)&&!x.item.blocked);
 const current=visible.find(x=>x.item===active);
 if(current)return;
 if(active)active.close();
 const closest=visible.sort((a,b)=>Math.abs((a.r.top+a.r.bottom)/2-h/2)-Math.abs((b.r.top+b.r.bottom)/2-h/2))[0];
 if(closest)closest.item.open();
}
function queue(){clearTimeout(pending);pending=setTimeout(selectVisible,220);}
window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);window.addEventListener('load',queue,{once:true});queue();
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){active.blocked=true;active.close();}});
originalArt.addEventListener('change',queue);
window.addEventListener('pagehide',()=>active?.close());
})();
