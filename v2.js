(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealNodes = [...document.querySelectorAll('.reveal')];
  if (revealNodes.length && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealNodes.forEach((node, idx) => {
      node.style.transitionDelay = `${Math.min(idx * 35, 220)}ms`;
      observer.observe(node);
    });
  } else {
    revealNodes.forEach((node) => node.classList.add('show'));
  }

  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const chips = [...group.querySelectorAll('.chip[data-filter]')];
    if (!chips.length) return;

    const targetSelector = group.getAttribute('data-target') || '.filter-item';
    const section = group.closest('section') || document;
    const cards = [...section.querySelectorAll(targetSelector)];
    const statusNode = section.querySelector('[data-filter-status]');

    const apply = (filter) => {
      let visible = 0;
      cards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(/\s+/).filter(Boolean);
        const show = filter === 'all' || tags.includes(filter);
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      if (statusNode) statusNode.textContent = `${visible} visible`;
    };

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        apply(chip.dataset.filter || 'all');
      });
    });

    const defaultChip = chips.find((chip) => chip.classList.contains('active')) || chips[0];
    if (defaultChip) {
      defaultChip.classList.add('active');
      apply(defaultChip.dataset.filter || 'all');
    }
  });

  const root = document.documentElement;
  let rafId = 0;
  const setPointerGlow = (x, y) => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      root.style.setProperty('--mx', `${x}%`);
      root.style.setProperty('--my', `${y}%`);
    });
  };

  window.addEventListener('pointermove', (event) => {
    const x = (event.clientX / window.innerWidth) * 100;
    const y = (event.clientY / window.innerHeight) * 100;
    setPointerGlow(x.toFixed(2), y.toFixed(2));
  }, { passive: true });

  if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    const cards = [...document.querySelectorAll('.card')];
    cards.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rx = (py - 0.5) * -4;
        const ry = (px - 0.5) * 5;
        card.style.transform = `translateY(-3px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }
})();
