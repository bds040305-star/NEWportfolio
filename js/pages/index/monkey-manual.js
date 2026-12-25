(() => {
      const opener = document.getElementById('monkey-manual-open');
      const tile = document.getElementById('playground-monkey-box');
      const grid = tile?.parentElement;
      const mobileGrid = matchMedia('(max-width: 760px)');
      function placeManualTile() {
        if (!grid) return;
        if (mobileGrid.matches && grid.lastElementChild !== tile) grid.append(tile);
        if (!mobileGrid.matches && grid.firstElementChild !== tile) grid.prepend(tile);
      }
      placeManualTile();
      mobileGrid.addEventListener('change', placeManualTile);
      const dialog = document.getElementById('monkey-manual');
      const host = document.getElementById('monkey-manual-model');
      const status = dialog.querySelector('[role="status"]');
      const buttons = Array.from(dialog.querySelectorAll('[data-manual-part]'));
      const tabs = [document.getElementById('monkey-play-tab'), document.getElementById('monkey-edition-tab')];
      const panels = [document.getElementById('monkey-play-panel'), document.getElementById('monkey-edition-gallery')];
      const choices = Array.from(dialog.querySelectorAll('[data-monkey-edition]'));
      const poster = document.getElementById('monkey-edition-poster');
      const announcement = document.getElementById('monkey-edition-announcement');
      const entries = [["standard","오리지널","ORIGINAL"],["spring","봄","SPRING EDITION"],["summer","여름","SUMMER EDITION"],["autumn","가을","AUTUMN EDITION"],["winter","겨울","WINTER EDITION"],["christmas","크리스마스","CHRISTMAS EDITION"],["gold","순금","24K GOLD EDITION"]];
      let index = 0, tab = 0, loadedThumbnails = false;
      let pending, viewer, streak = 0, lastBanana = 0;
      function selectEdition(next, announce = true) {
        if (next < 0 || next >= entries.length) return;
        index = next;
        const [key, name, label] = entries[index];
        poster.dataset.editionKey = key;
        poster.src = 'assets/images/ongsimi-editions/' + key + '.webp';
        poster.alt = '옹심이 ' + name + ' 패키지 · ' + label;
        choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === index)));

        if (announce) announcement.textContent = name + ' 에디션, ' + (index + 1) + ' / ' + entries.length;
      }
      function selectTab(next) {
        tab = next;
        tabs.forEach((trigger, i) => {
          trigger.setAttribute('aria-selected', String(i === tab));
          trigger.tabIndex = i === tab ? 0 : -1;
          panels[i].hidden = i !== tab;
        });
        viewer?.pause(!dialog.open || tab !== 0);
        if (tab === 1) {
          selectEdition(index, false);
          if (!loadedThumbnails) {
            dialog.querySelectorAll('[data-edition-src]').forEach(img => img.src = img.dataset.editionSrc);
            loadedThumbnails = true;
          }
        }
      }
      tabs.forEach((trigger, i) => {
        trigger.addEventListener('click', () => selectTab(i));
        trigger.addEventListener('keydown', (event) => {
          const next = ({ArrowLeft:1-i, ArrowRight:1-i, Home:0, End:1})[event.key];
          if (next === undefined) return;
          event.preventDefault();
          selectTab(next);
          tabs[next].focus();
        });
      });
      choices.forEach((choice, i) => choice.addEventListener('click', () => selectEdition(i)));

      opener.addEventListener('click', async () => {
        if (dialog.open) return;
        dialog.showModal();
        streak = lastBanana = 0;
        status.textContent = viewer ? '' : '원숭이가 오는 중…';
        try {
          pending ||= import('../../robot-monkey/robot-monkey.js?v=stationary-manual-20261225')
            .then(({ mountRobotMonkey }) => mountRobotMonkey(host, { zoom: .98, optimizeGuide: true, turntableSeconds: 0, staticManual: true, showroom: true }));
          viewer = await pending;
          viewer.setView('front').pauseTurntable(true).pause(!dialog.open || tab !== 0);
          buttons.forEach(button => { button.disabled = false; });
          status.textContent = '';
        } catch {
          pending = null;
          status.textContent = '3D 원숭이를 불러오지 못했어.';
        }
      });
      buttons.forEach(button => button.addEventListener('click', () => viewer?.activatePart(button.dataset.manualPart)));
      host.addEventListener('robotmonkey:part', ({ detail: { part } }) => {
        if (part !== 'face') { streak = 0; status.textContent = ''; return; }
        const now = performance.now();
        streak = now - lastBanana < 1800 ? streak + 1 : 1;
        lastBanana = now;
        status.textContent = streak === 4 ? '나한테 바나나 던지지마.' : '';
        if (streak === 4) streak = 0;
      });
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      });
      dialog.addEventListener('close', () => {
        viewer?.pause();
        if (!dialog.open) opener.focus({ preventScroll: true });
      });
    })();
