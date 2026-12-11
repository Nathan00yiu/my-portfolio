export function initPageAnimations(container) {
  if (!container) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = Array.from(container.querySelectorAll('.reveal'));
  const barEls = Array.from(container.querySelectorAll('.bar-fill[data-width]'));
  const countEls = Array.from(container.querySelectorAll('[data-count-to]'));

  if (reducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    barEls.forEach((el) => {
      el.style.width = el.dataset.width || '0%';
    });
    countEls.forEach((el) => {
      el.textContent = el.dataset.countLabel || el.dataset.countTo || '';
    });
    return () => {};
  }

  // Smooth KPI count-up
  const rafIds = [];
  countEls.forEach((el) => {
    const target = Number(el.dataset.countTo || 0);
    const suffix = el.dataset.countSuffix || '';
    const useComma = el.dataset.countComma === 'true';
    if (!Number.isFinite(target) || target <= 0) return;

    const duration = 850;
    const start = performance.now();

    function tick(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = Math.round(target * eased);
      const formatted = useComma ? current.toLocaleString('en-US') : String(current);
      el.textContent = `${formatted}${suffix}`;
      if (elapsed < 1) {
        rafIds.push(requestAnimationFrame(tick));
      } else if (el.dataset.countLabel) {
        el.textContent = el.dataset.countLabel;
      }
    }

    rafIds.push(requestAnimationFrame(tick));
  });

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    barEls.forEach((el) => {
      el.style.width = el.dataset.width || '0%';
    });
    return () => rafIds.forEach((id) => cancelAnimationFrame(id));
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.classList.add('is-visible');
        target.querySelectorAll('.bar-fill[data-width]').forEach((bar) => {
          bar.style.width = bar.dataset.width || '0%';
        });
        observer.unobserve(target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );

  revealEls.forEach((el, idx) => {
    el.style.setProperty('--reveal-delay', `${Math.min((idx % 4) * 65, 220)}ms`);
    observer.observe(el);
  });

  return () => {
    observer.disconnect();
    rafIds.forEach((id) => cancelAnimationFrame(id));
  };
}
