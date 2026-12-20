(() => {
  const mq = window.matchMedia('(max-width: 1024px)');
  const headings = Array.from(document.querySelectorAll('[data-case-heading-source]'), (group) => ({
    group,
    slot: group.closest('section')?.querySelector(':scope > [data-case-heading-slot]'),
    spacer: null,
  })).filter(({ slot }) => slot);

  function updateHeadingPlacement() {
    for (const entry of headings) {
      const { group, slot } = entry;
      if (mq.matches && !entry.spacer) {
        const spacer = document.createElement('div');
        spacer.className = group.className;
        spacer.style.cssText = group.style.cssText;
        spacer.style.blockSize = `${group.offsetHeight}px`;
        spacer.setAttribute('aria-hidden', 'true');
        group.replaceWith(spacer);
        slot.append(group);
        entry.spacer = spacer;
      } else if (!mq.matches && entry.spacer) {
        entry.spacer.replaceWith(group);
        entry.spacer = null;
      }
    }
  }

  updateHeadingPlacement();
  mq.addEventListener('change', updateHeadingPlacement);
})();
