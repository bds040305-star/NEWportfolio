(() => {
  const checklist = document.querySelector('[data-daily-checklist]');
  const journal = document.querySelector('[data-daily-journal]');
  if (!checklist || !journal) return;

  const checks = [...checklist.querySelectorAll('input[type="checkbox"]')];
  const careStatus = checklist.querySelector('[role="status"]');

  checklist.addEventListener('change', () => { careStatus.textContent = ''; });
  checklist.addEventListener('submit', (event) => {
    event.preventDefault();
    careStatus.textContent = checks.every((check) => check.checked)
      ? '오늘의 관리를 완료했어요.'
      : '빛과 물 상태를 모두 확인해 주세요.';
  });

  const day = journal.elements.namedItem('day');
  const entry = journal.elements.namedItem('entry');
  const count = journal.querySelector('output');
  const journalStatus = journal.querySelector('[role="status"]');
  const entries = new Map([[day.value, entry.value]]);

  function updateCount() {
    count.value = `${entry.value.length} / ${entry.maxLength}`;
    journalStatus.textContent = '';
  }

  day.addEventListener('change', () => {
    entry.value = entries.get(day.value) ?? '';
    updateCount();
  });
  entry.addEventListener('input', updateCount);
  journal.addEventListener('submit', (event) => {
    event.preventDefault();
    entries.set(day.value, entry.value);
    journalStatus.textContent = `${day.value}일차 일기를 이 화면에 저장했어요.`;
  });
  updateCount();
})();
