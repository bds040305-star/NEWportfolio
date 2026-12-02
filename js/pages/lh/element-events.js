document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('[data-handler-click="1"]').forEach(element => {
    element.onclick = function (event) {
      const close = parent.document.getElementById('caseStudyClose'); if (close) { close.click(); return false; }
    };
  });
  document.querySelectorAll('[data-handler-click="2"]').forEach(element => {
    element.onclick = function (event) {
      const next = parent.document.querySelector('[data-case=apple]'); if (next) { next.click(); parent.document.getElementById('projectDetailConfirmAccept')?.click(); return false; }
    };
  });
  document.querySelectorAll('[data-handler-click="3"]').forEach(element => {
    element.onclick = function (event) {
      this.closest('dialog').close()
    };
  });
});
