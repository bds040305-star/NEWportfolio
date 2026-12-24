// Keep authored prototype elements at their original proportions in the responsive case-study figures.
(() => {
  const previews = [...document.querySelectorAll('.rz-visual[data-native-width]')];
  function size(element) {
    const width = Number(element.dataset.nativeWidth);
    const w = element.clientWidth;
    if (width && w) element.style.setProperty('--rz-visual-scale', w / width);
  }
  previews.forEach(size);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(entries => entries.forEach(({target}) => size(target)));
    previews.forEach(element => observer.observe(element));
  } else {
    window.addEventListener('resize', () => previews.forEach(size), {passive:true});
  }
})();
