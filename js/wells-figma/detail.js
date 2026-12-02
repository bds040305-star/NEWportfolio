const page = document.querySelector('#wells-case-study');

function fitArtwork() {
  page.style.setProperty('--wells-scale', Math.min(1, page.clientWidth / 1920));
}

fitArtwork();
new ResizeObserver(fitArtwork).observe(page);

for (const link of page.querySelectorAll('[data-return-to-portfolio]')) {
  link.addEventListener('click', event => {
    if (window.parent === window || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    event.preventDefault();
    window.parent.postMessage({ type: 'wells-case-close' }, window.location.origin);
  });
}
