document.querySelectorAll('a[href="index.html#works"]').forEach(link => link.addEventListener('click', event => {
  if (window.parent === window) return;
  event.preventDefault();
  window.parent.postMessage({type: 'apple-case-close'}, window.location.origin);
}));
