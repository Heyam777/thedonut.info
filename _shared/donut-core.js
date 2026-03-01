(() => {
  const revealNodes = [...document.querySelectorAll('.reveal')];
  if (revealNodes.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    revealNodes.forEach((node, idx) => {
      node.style.transitionDelay = `${Math.min(idx * 35, 220)}ms`;
      obs.observe(node);
    });
  }

  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const chips = [...group.querySelectorAll('.chip[data-filter]')];
    if (!chips.length) return;
    const scope = group.closest('section') || document;
    const targetSel = group.getAttribute('data-target') || '[data-tags]';
    const cards = [...scope.querySelectorAll(targetSel)];
    const statusNode = scope.querySelector('[data-filter-status]');

    const applyFilter = (name) => {
      let visibleCount = 0;
      cards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(/\s+/).filter(Boolean);
        const show = name === 'all' || tags.includes(name);
        card.style.display = show ? '' : 'none';
        if (show) visibleCount += 1;
      });
      if (statusNode) statusNode.textContent = `${visibleCount} visible`;
    };

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.dataset.filter || 'all';
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        applyFilter(filter);
      });
    });

    const defaultChip = chips.find((chip) => chip.classList.contains('active')) || chips[0];
    if (defaultChip) {
      defaultChip.classList.add('active');
      applyFilter(defaultChip.dataset.filter || 'all');
    }
  });
})();
