(() => {
  const mobile = matchMedia('(max-width:720px)');
  const transcripts = document.querySelectorAll('.case-sheet__transcript');
  const sync = () => transcripts.forEach((section) => { section.open = !mobile.matches; });
  sync();
  mobile.addEventListener('change', sync);
})();
