window.addEventListener('message',function(event){
 const current=document.getElementById('lh-current-detail');
 if(event.origin===new URL(document.baseURI).origin && current && event.source===current.contentWindow && event.data && event.data.type==='lh-case-close'){
  if(parent!==window)parent.postMessage(event.data,new URL(document.baseURI).origin);
 }
});
