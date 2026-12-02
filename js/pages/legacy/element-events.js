document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('[data-handler-click="1"]').forEach(element => {
    element.onclick = function (event) {
      this.classList.toggle('is-active')
    };
  });
  document.querySelectorAll('[data-handler-click="2"]').forEach(element => {
    element.onclick = function (event) {
      this.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===this)))
    };
  });
});
