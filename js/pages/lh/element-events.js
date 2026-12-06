document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('[data-handler-click="1"]').forEach(element => {
    element.onclick = function (event) {
      const close = parent.document.getElementById('caseStudyClose'); if (close) { close.click(); return false; }
    };
  });
  document.querySelectorAll('[data-case-link]').forEach(link => {
    link.addEventListener('click', event => {
      if (window.parent === window || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      try {
        if (parent.location.origin !== location.origin ||
            parent.document.getElementById('caseStudyFrame')?.contentWindow !== window) return;
        event.preventDefault();
        parent.postMessage({type: 'lh-case-navigate', key: link.dataset.caseLink}, location.origin);
      } catch (error) {
        // The direct project link also works outside the portfolio overlay.
      }
    });
  });
  document.querySelectorAll('[data-handler-click="3"]').forEach(element => {
    element.onclick = function (event) {
      this.closest('dialog').close()
    };
  });
});
