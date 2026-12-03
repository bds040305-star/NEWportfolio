(() => {
  const guide = document.querySelector('.wf-style');
  if (!guide) return;

  const colors = guide.querySelector('.wf-style-color');
  const colorStatus = colors.querySelector('[role="status"]');
  for (const swatch of colors.querySelectorAll('[data-color]')) {
    swatch.addEventListener('click', async () => {
      const value = swatch.dataset.color;
      try {
        await navigator.clipboard.writeText(value);
        colorStatus.textContent = `${value} 복사 완료`;
      } catch {
        colorStatus.textContent = `색상 코드 ${value}`;
      }
    });
  }

  const examples = guide.querySelector('.wf-style-examples');
  const exampleStatus = examples.querySelector('[role="status"]');
  for (const button of examples.querySelectorAll('[data-style-example]')) {
    button.addEventListener('click', () => {
      exampleStatus.textContent = `${button.dataset.styleExample} 버튼을 선택했어요.`;
    });
  }

  const finishes = examples.querySelectorAll('.wf-style-finishes button');
  for (const finish of finishes) {
    finish.addEventListener('click', () => {
      for (const option of finishes) {
        option.setAttribute('aria-pressed', String(option === finish));
      }
    });
  }
})();
