// Looseleaf, exploration: prints in a scattered grid that settle into place as they scroll into view,
// and can be nudged around with a mouse.
(() => {
  const desk = document.querySelector('.desk');
  if (!desk) return;
  const leaves = [...desk.querySelectorAll('.leaf')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let top = 1;

  const set = (el, props) => Object.entries(props).forEach(([k, v]) => el.style.setProperty(k, v));
  const lift = el => { el.style.zIndex = ++top; };

  // Settle in: prints start lower, faded and tilted, and settle as they come into view. Those arriving
  // together settle one after another. Prints already on screen at load settle straight away.
  if ('IntersectionObserver' in window && !still.matches) {
    leaves.forEach(el => el.classList.add('is-away'));
    const seen = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        e.target.style.transitionDelay = `${i * 90}ms`;
        e.target.classList.remove('is-away');
        setTimeout(() => { e.target.style.transitionDelay = ''; }, 1000 + i * 90);
        seen.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    requestAnimationFrame(() => leaves.forEach(el => seen.observe(el)));
  }

  // Nudge with a mouse or pen: the offset from the print's slot is kept. Touch scrolls the page; a tap opens the print.
  let drag = null;
  desk.addEventListener('pointerdown', e => {
    const el = e.target.closest('.leaf');
    if (!el || e.pointerType === 'touch' || e.button !== 0) return;
    drag = { el, x: e.clientX, y: e.clientY, dx: parseFloat(el.style.getPropertyValue('--dx')) || 0, dy: parseFloat(el.style.getPropertyValue('--dy')) || 0, moved: false };
    lift(el);
    el.setPointerCapture(e.pointerId);
  });
  desk.addEventListener('pointermove', e => {
    if (!drag) return;
    const mx = e.clientX - drag.x, my = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(mx, my) < 5) return;
    if (!drag.moved) { drag.moved = true; drag.el.classList.add('is-dragging'); }
    set(drag.el, { '--dx': `${drag.dx + mx}px`, '--dy': `${drag.dy + my}px` });
  });
  const drop = () => {
    if (!drag) return;
    if (drag.moved) { drag.el.classList.remove('is-dragging'); drag.el.dataset.dragged = '1'; }
    drag = null;
  };
  desk.addEventListener('pointerup', drop);
  desk.addEventListener('pointercancel', drop);
  desk.addEventListener('focusin', e => { const el = e.target.closest('.leaf'); if (el) lift(el); });

  // Open a print in the lightbox, unless it was just dragged
  const box = document.querySelector('dialog.lightbox');
  leaves.forEach(el => el.addEventListener('click', e => {
    if (el.dataset.dragged) { delete el.dataset.dragged; e.preventDefault(); return; }
    if (!box || !box.showModal) return;
    box.querySelector('img').src = el.dataset.full;
    box.querySelector('img').alt = el.dataset.alt || '';
    box.querySelector('figcaption strong').textContent = el.dataset.title;
    box.querySelector('figcaption span').textContent = el.dataset.caption || '';
    box.setAttribute('aria-label', el.dataset.title);
    box.showModal();
  }));
})();
