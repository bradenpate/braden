// Looseleaf: prints in a scattered grid that settle into place as they scroll into view, and can
// be nudged around with a mouse. Opening one gathers every print into a pile behind it; the arrows then swap
// cards like a physical stack: the top card is flicked aside and tucked under, or the bottom one pulled on top.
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
  let settleAll = () => {};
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
    settleAll = () => { seen.disconnect(); leaves.forEach(el => el.classList.remove('is-away')); };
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

  /* ---------- The pile viewer ---------- */

  const n = leaves.length;
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  // Where each layer of the pile sits relative to the top card. Deeper cards share the last layer, hidden under it.
  const LAYERS = [{ x: 0, y: 0, r: 0 }, { x: 18, y: -12, r: 3 }, { x: -22, y: 9, r: -4 }, { x: 13, y: 18, r: 5.5 }, { x: -10, y: -20, r: -6.5 }];
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>`;

  let viewer = null, cards = [], order = [], box = null, running = [], opener = null;

  const finishAll = () => { running.forEach(a => { try { a.finish(); } catch {} }); running = []; };
  const play = (el, frames, opts) => {
    if (still.matches) return null;
    const a = el.animate(frames, { fill: 'backwards', easing: ease, ...opts });
    running.push(a);
    a.finished.then(() => { running = running.filter(x => x !== a); }, () => {});
    return a;
  };

  // The area the top card fits in: clear of the close button above and the caption bar below
  const measure = () => {
    const vw = innerWidth, vh = innerHeight, narrow = vw <= 700, short = vh <= 500 && vw > vh;
    // Phones on their side: arrows move to the sides and the caption tightens, so the card can use the height
    const maxW = Math.min(vw - (narrow ? 40 : 200), 980), topSpace = short ? 16 : narrow ? 76 : 72;
    const maxH = vh - topSpace - (short ? 52 : narrow ? 124 : 108);
    box = { cx: vw / 2, cy: topSpace + maxH / 2, tossX: Math.min(vw * .42, 420) };
    // The top card fills the area. Cards behind it are all about the same size on paper (equal area), so a wide
    // print doesn't dwarf a tall one; each grows to full size as it comes to the top.
    const area = (Math.min(maxW, maxH) * .8) ** 2;
    cards.forEach(c => {
      c.W = Math.max(120, Math.min(maxW, (maxH - 12) * c.ratio + 12));
      c.H = (c.W - 12) / c.ratio + 12;
      c.back = Math.min(1, (Math.sqrt(area * c.ratio) + 12) / c.W);
      c.el.style.width = `${c.W}px`;
    });
  };
  const depthOf = i => order.indexOf(i);
  const pose = (c, depth) => {
    const l = LAYERS[Math.min(depth, LAYERS.length - 1)];
    return { x: box.cx + l.x, y: box.cy + l.y, r: l.r, s: depth ? c.back : 1, o: 1 };
  };
  const tf = (c, p) => `translate(${p.x - c.W / 2}px, ${p.y - c.H / 2}px) rotate(${p.r}deg) scale(${p.s})`;
  const frame = (c, p) => ({ transform: tf(c, p), opacity: p.o });
  const place = c => { const p = pose(c, depthOf(c.i)); c.el.style.transform = tf(c, p); c.el.style.opacity = p.o; c.el.style.zIndex = n - depthOf(c.i); };
  // Where a print sits on the page right now, as a pose: its centre, its tilt, and its scale against the card
  const slotPose = c => {
    const el = leaves[c.i], r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: parseFloat(getComputedStyle(el).getPropertyValue('--r')) || 0, s: el.offsetWidth / c.W, o: 1 };
  };

  const caption = () => {
    const el = leaves[order[0]];
    viewer.querySelector('.viewer-words').textContent = el.dataset.caption || '';
    cards.forEach(c => { const img = c.el.querySelector('img'); img.alt = c.i === order[0] ? (leaves[c.i].dataset.alt || '') : ''; c.el.setAttribute('aria-hidden', c.i !== order[0]); });
    cards.forEach(c => {
      const v = c.el.querySelector('video');
      if (!v) return;
      if (c.i === order[0] && !still.matches) v.play().catch(() => {});
      else v.pause();
    });
  };
  const swapCaption = () => {
    const bar = viewer.querySelector('.viewer-words');
    const a = play(bar, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(4px)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
    const after = () => { caption(); a && a.cancel(); play(bar, [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); };
    a ? a.finished.then(after, after) : caption();
  };

  const build = () => {
    viewer = document.createElement('div');
    viewer.className = 'viewer';
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Looseleaf');
    viewer.innerHTML = `<div class="viewer-wash"></div><div class="viewer-pile"></div>
      <button type="button" class="viewer-button viewer-close" aria-label="Close">${icon('M6 6l12 12M18 6 6 18')}</button>
      <div class="viewer-bar"><button type="button" class="viewer-button viewer-prev" aria-label="Previous piece">${icon('M15 5l-7 7 7 7')}</button>
      <p class="viewer-words" aria-live="polite"></p>
      <button type="button" class="viewer-button viewer-next" aria-label="Next piece">${icon('M9 5l7 7-7 7')}</button></div>`;
    const pile = viewer.querySelector('.viewer-pile');
    cards = leaves.map((el, i) => {
      const img = el.querySelector('img');
      const card = document.createElement('div');
      card.className = 'viewer-card' + (el.classList.contains('leaf-contain') ? ' leaf-contain' : '') + (el.classList.contains('leaf-cutout') ? ' leaf-cutout' : '');
      card.innerHTML = `<img src="${img.currentSrc || img.src}" alt="" width="${img.width}" height="${img.height}">`;
      // A piece with a video plays it over its still while it's on top of the pile
      if (el.dataset.video) {
        const v = document.createElement('video');
        Object.assign(v, { src: el.dataset.video, muted: true, loop: true, playsInline: true, preload: 'auto' });
        v.setAttribute('aria-hidden', 'true');
        v.addEventListener('playing', () => v.classList.add('is-playing'));
        card.append(v);
      }
      pile.append(card);
      return { el: card, i, ratio: img.getAttribute('width') / img.getAttribute('height') };
    });
    viewer.querySelector('.viewer-wash').addEventListener('click', close);
    viewer.querySelector('.viewer-close').addEventListener('click', close);
    viewer.querySelector('.viewer-prev').addEventListener('click', prev);
    viewer.querySelector('.viewer-next').addEventListener('click', next);
    // Swipe sideways on a touch screen to swap cards; the tap that ends a swipe doesn't count as a click
    let sx = null, sy = null, swiped = 0;
    pile.addEventListener('click', () => { if (Date.now() - swiped > 400) next(); });
    viewer.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { sx = e.clientX; sy = e.clientY; } });
    viewer.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = Date.now(); dx < 0 ? next() : prev(); }
    });
    viewer.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (e.key === 'Tab') {
        const stops = [...viewer.querySelectorAll('button')], i = stops.indexOf(document.activeElement);
        e.preventDefault();
        stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
      }
    });
    document.body.append(viewer);
  };

  function open(index) {
    if (viewer) return;
    build();
    order = leaves.map((_, k) => (index + k) % n);
    measure();
    const from = cards.map(slotPose);
    settleAll();
    desk.classList.add('is-viewing');
    document.documentElement.classList.add('is-viewing');
    opener = leaves[index];
    caption();
    // Back of the pile lands first, the chosen print last and on top
    cards.forEach(c => {
      place(c);
      const d = depthOf(c.i);
      play(c.el, [frame(c, from[c.i]), frame(c, pose(c, d))], { duration: 720, delay: (Math.min(n, 8) - Math.min(d, 7)) * 35 });
    });
    play(viewer.querySelector('.viewer-wash'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    play(viewer.querySelector('.viewer-bar'), [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 300 });
    play(viewer.querySelector('.viewer-close'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 300 });
    viewer.querySelector('.viewer-next').focus({ preventScroll: true });
  }

  function close() {
    if (!viewer || viewer.classList.contains('is-closing')) return;
    finishAll();
    viewer.classList.add('is-closing');
    const v = viewer, current = leaves[order[0]];
    const done = () => {
      v.remove();
      viewer = null;
      desk.classList.remove('is-viewing');
      document.documentElement.classList.remove('is-viewing');
      lift(current);
      current.focus({ preventScroll: true });
    };
    if (still.matches) return done();
    // Everything flies home; the top card leaves last
    const anims = cards.map(c => {
      const d = depthOf(c.i);
      return play(c.el, [frame(c, pose(c, d)), frame(c, slotPose(c))], { duration: 640, delay: Math.min(d, 7) * 30, fill: 'forwards' });
    });
    play(v.querySelector('.viewer-wash'), [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 120, fill: 'forwards' });
    v.querySelectorAll('.viewer-bar,.viewer-close').forEach(el => play(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }));
    Promise.all(anims.map(a => a.finished)).then(done, done);
  }

  // Next: flick the top card out to the right, tuck it under the pile at the halfway mark, and slide it in at
  // the back, while every other card rises one layer.
  function next() {
    if (!viewer || n < 2) return;
    finishAll();
    const before = order.slice(), outgoing = cards[order[0]];
    order.push(order.shift());
    cards.forEach(c => {
      if (c === outgoing) return;
      const p0 = pose(c, before.indexOf(c.i));
      place(c);
      play(c.el, [frame(c, p0), frame(c, pose(c, depthOf(c.i)))], { duration: 560, delay: 90 });
    });
    const from = pose(outgoing, 0), to = pose(outgoing, depthOf(outgoing.i));
    const aside = { x: box.cx + box.tossX, y: box.cy - 14, r: 11, s: (1 + outgoing.back) / 2, o: 1 };
    place(outgoing);
    outgoing.el.style.zIndex = n + 1;
    // Linear overall, eased per step, so the drop behind the pile lands exactly at the turnaround
    play(outgoing.el, [{ ...frame(outgoing, from), easing: 'cubic-bezier(.3,.7,.4,1)' }, { ...frame(outgoing, aside), offset: .42, easing: 'cubic-bezier(.45,0,.2,1)' }, frame(outgoing, to)], { duration: 780, easing: 'linear' });
    setTimeout(() => { outgoing.el.style.zIndex = n - depthOf(outgoing.i); }, still.matches ? 0 : 780 * .42);
    swapCaption();
  }

  // Previous: pull the bottom card out to the left, lay it over the top at the halfway mark, and settle it on
  // the pile, while every other card sinks one layer.
  function prev() {
    if (!viewer || n < 2) return;
    finishAll();
    const before = order.slice(), incoming = cards[order[n - 1]];
    order.unshift(order.pop());
    cards.forEach(c => {
      if (c === incoming) return;
      const p0 = pose(c, before.indexOf(c.i));
      place(c);
      play(c.el, [frame(c, p0), frame(c, pose(c, depthOf(c.i)))], { duration: 560 });
    });
    const from = pose(incoming, n - 1), to = pose(incoming, 0);
    const aside = { x: box.cx - box.tossX, y: box.cy - 14, r: -11, s: (1 + incoming.back) / 2, o: 1 };
    place(incoming);
    incoming.el.style.zIndex = 0;
    play(incoming.el, [{ ...frame(incoming, from), easing: 'cubic-bezier(.3,.7,.4,1)' }, { ...frame(incoming, aside), offset: .42, easing: 'cubic-bezier(.45,0,.2,1)' }, frame(incoming, to)], { duration: 780, easing: 'linear' });
    setTimeout(() => { incoming.el.style.zIndex = n + 1; }, still.matches ? 0 : 780 * .42);
    swapCaption();
  }

  addEventListener('resize', () => { if (viewer && !viewer.classList.contains('is-closing')) { finishAll(); measure(); cards.forEach(place); } });

  // Open a print in the pile viewer, unless it was just dragged
  leaves.forEach((el, i) => el.addEventListener('click', e => {
    if (el.dataset.dragged) { delete el.dataset.dragged; e.preventDefault(); return; }
    open(i);
  }));
})();
