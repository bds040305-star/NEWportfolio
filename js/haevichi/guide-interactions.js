(() => {
  const panel = document.querySelector('#haevichi-section-10 .hae-guide__components');
  if (!panel) return;
  const pop = panel.querySelector('#hae-guide-demo-popover');
  const status = panel.querySelector('#hae-guide-demo-status');
  const menu = panel.querySelector('.hae-guide__menu-trigger');
  const date = panel.querySelector('.hae-guide__date-trigger');
  const nav = [...panel.querySelectorAll('.hae-guide__desktop-nav button')];
  let anchor = null, checkIn = '', checkOut = '';
  const say = message => { status.textContent = message; };
  const selectNav = button => { nav.forEach(b => b.setAttribute('aria-pressed',String(b===button))); say(button.textContent+' 선택'); };
  nav.forEach(button => button.addEventListener('click',()=>selectNav(button)));
  function resetExpansion() {
    menu.setAttribute('aria-expanded','false');
    date.setAttribute('aria-expanded','false');
    anchor=null;
  }
  function close(restoreFocus=false) {
    const trigger=anchor;
    if(pop.matches(':popover-open')) pop.hidePopover();
    resetExpansion();
    if(restoreFocus) trigger?.focus({preventScroll:true});
  }
  document.addEventListener('keydown', event=>{
    if(event.key!=='Escape' || !pop.matches(':popover-open')) return;
    event.preventDefault();
    close(true);
  });
  function open(button,build) {
    if(pop.matches(':popover-open') && anchor===button) {close();return;}
    close();anchor=button;pop.replaceChildren();build(pop);pop.showPopover();
    if(button.hasAttribute('aria-expanded'))button.setAttribute('aria-expanded','true');
    const r=button.getBoundingClientRect(),p=pop.getBoundingClientRect();
    pop.style.left=Math.max(12,Math.min(r.left,innerWidth-p.width-12))+'px';
    pop.style.top=Math.max(12,Math.min(r.bottom+8,innerHeight-p.height-12))+'px';
  }
  pop.addEventListener('toggle',()=>{if(!pop.matches(':popover-open')) resetExpansion();});
  window.addEventListener('resize',()=>close());
  menu.addEventListener('click',()=>open(menu,root=>{
    const list=document.createElement('div');list.className='hae-guide__demo-menu';
    nav.forEach(b=>{const item=document.createElement('button');item.type='button';item.textContent=b.textContent;item.addEventListener('click',()=>{selectNav(b);close();menu.focus();});list.append(item);});root.append(list);
  }));
  date.addEventListener('click',()=>open(date,root=>{
    const title=document.createElement('strong');title.textContent='체크인 / 체크아웃';root.append(title);
    const inputs=['체크인','체크아웃'].map((name,i)=>{const label=document.createElement('label');label.textContent=name;const input=document.createElement('input');input.type='date';input.value=i?checkOut:checkIn;label.append(input);root.append(label);return input;});
    inputs[1].min=inputs[0].value;inputs[0].addEventListener('change',()=>{inputs[1].min=inputs[0].value;if(inputs[1].value<inputs[0].value)inputs[1].value='';});
    const apply=document.createElement('button');apply.type='button';apply.textContent='선택';apply.addEventListener('click',()=>{if(!inputs[0].value||!inputs[1].value||inputs[1].value<=inputs[0].value){inputs[1].setCustomValidity('체크아웃은 체크인 이후 날짜를 선택해 주세요.');inputs[1].reportValidity();return;}checkIn=inputs[0].value;checkOut=inputs[1].value;date.textContent=checkIn.slice(5)+' ~ '+checkOut.slice(5);say('숙박 날짜 선택 완료');close();date.focus();});inputs[1].addEventListener('input',()=>inputs[1].setCustomValidity(''));root.append(apply);
  }));
  panel.querySelectorAll('.hae-guide__states button:not(:disabled),.hae-guide__outline').forEach(b=>b.addEventListener('click',()=>say('컴포넌트 '+b.textContent.trim()+' 눌림')));
  // Reservation button demonstrates hover and press only; no popup or booking.
  panel.querySelector('.hae-guide__booking-submit').addEventListener('click',()=>close());
})();
