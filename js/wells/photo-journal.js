(() => {
  const form = document.querySelector('[data-photo-journal]');
  if (!form) return;

  const file = form.elements.namedItem('photo');
  const plant = form.elements.namedItem('plant');
  const entry = form.elements.namedItem('entry');
  const preview = form.querySelector('[data-photo-preview]');
  const image = new Image();
  image.alt = '첨부한 채소 사진';
  preview.prepend(image);
  const caption = preview.querySelector('figcaption');
  const count = form.querySelector('output');
  const status = form.querySelector('[role="status"]');
  let photoURL;
  let saved;

  function clearPhoto() {
    if (photoURL) URL.revokeObjectURL(photoURL);
    photoURL = undefined;
    image.removeAttribute('src');
    preview.hidden = true;
  }

  file.addEventListener('change', () => {
    const selected = file.files[0];
    if (!selected) return;
    clearPhoto();
    const url = URL.createObjectURL(selected);
    photoURL = url;
    image.src = url;
    caption.textContent = selected.name;
    image.decode().then(() => {
      if (photoURL !== url) return;
      preview.hidden = false;
      status.textContent = '사진을 첨부했어요.';
    }).catch(() => {
      if (photoURL !== url) return;
      clearPhoto();
      file.value = '';
      status.textContent = '이 사진을 열 수 없어요. 다른 이미지 파일을 선택해 주세요.';
    });
  });

  form.querySelector('[data-photo-remove]').addEventListener('click', () => {
    clearPhoto();
    file.value = '';
    file.focus();
    status.textContent = '첨부 사진을 삭제했어요.';
  });

  entry.addEventListener('input', () => {
    count.value = `${entry.value.length} / ${entry.maxLength}`;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saved = { plant: plant.value.trim(), entry: entry.value.trim() };
    status.textContent = '재배 기록을 이 화면에 저장했어요.';
  });

  form.querySelector('[data-photo-copy]').addEventListener('click', async () => {
    const record = saved ?? { plant: plant.value.trim(), entry: entry.value.trim() };
    const value = [record.plant, record.entry].filter(Boolean).join('\n');
    if (!value) {
      status.textContent = '복사할 기록을 먼저 입력해 주세요.';
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = '기록 내용을 복사했어요.';
    } catch {
      status.textContent = '복사할 수 없어요. 기록을 선택해 직접 복사해 주세요.';
    }
  });
})();
