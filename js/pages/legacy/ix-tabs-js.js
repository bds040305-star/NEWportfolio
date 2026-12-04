(function(){
  document.querySelectorAll('.ix-tabs').forEach(function(root){
    const tabs=[...root.querySelectorAll('.ix-tab')];
    const panels=tabs.map(tab=>document.getElementById(tab.dataset.panel));

    tabs.forEach(function(tab,index){
      tab.addEventListener('click',function(){
        tabs.forEach(function(candidate,candidateIndex){
          const selected=candidateIndex===index;
          candidate.classList.toggle('is-active',selected);
          candidate.setAttribute('aria-selected',String(selected));
          candidate.tabIndex=selected ? 0 : -1;
          panels[candidateIndex].classList.toggle('is-active',selected);
          panels[candidateIndex].hidden=!selected;
        });
      });
      tab.addEventListener('keydown',function(event){
        let next;
        switch(event.key){
          case 'ArrowRight': next=(index+1)%tabs.length; break;
          case 'ArrowLeft': next=(index+tabs.length-1)%tabs.length; break;
          case 'Home': next=0; break;
          case 'End': next=tabs.length-1; break;
          default: return;
        }
        event.preventDefault();
        tabs[next].focus();
        tabs[next].click();
      });
    });
  });
})();
