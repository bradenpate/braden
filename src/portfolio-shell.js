(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Muted preview videos (homepage tiles and case study loops) play only while on screen.
  const videos = [...document.querySelectorAll('video[data-motion-preview], video.tile-media')];
  if (videos.length) {
    const observer = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting && !reduced.matches) e.target.play().catch(() => {});
      else e.target.pause();
    }), { threshold: .1 });
    videos.forEach(v => observer.observe(v));
    reduced.addEventListener('change', () => videos.forEach(v => { if (reduced.matches) v.pause(); }));
  }

  // "View larger" on case study images: opens the full, uncropped image.
  const images = [...document.querySelectorAll('.case-gallery figure img')];
  if (!images.length || typeof HTMLDialogElement === 'undefined') return;

  const icon = (d, size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'zoom-dialog';
  dialog.setAttribute('aria-label', 'Larger image');
  dialog.innerHTML = `<img alt="">
    <button type="button" class="zoom-close">${icon('M3 3l10 10M13 3L3 13', 14)}Close</button>
    <button type="button" class="zoom-step zoom-prev" aria-label="Previous image">${icon('M10 3L5 8l5 5')}</button>
    <button type="button" class="zoom-step zoom-next" aria-label="Next image">${icon('M6 3l5 5-5 5')}</button>`;
  document.body.append(dialog);
  const big = dialog.querySelector('img');
  let index = 0;
  let opener = null;

  const show = i => {
    index = (i + images.length) % images.length;
    const src = images[index].currentSrc || images[index].src;
    big.src = src;
    big.alt = images[index].alt;
  };
  const open = (i, button) => {
    opener = button;
    show(i);
    dialog.showModal();
    dialog.querySelector('.zoom-close').focus();
  };

  images.forEach((image, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'zoom-btn';
    button.setAttribute('aria-label', `View larger: ${image.alt}`);
    button.innerHTML = `${icon('M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9')}View larger`;
    button.addEventListener('click', () => open(i, button));
    image.closest('figure').append(button);
  });

  dialog.querySelector('.zoom-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.zoom-prev').addEventListener('click', () => show(index - 1));
  dialog.querySelector('.zoom-next').addEventListener('click', () => show(index + 1));
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  dialog.addEventListener('close', () => { big.removeAttribute('src'); if (opener) opener.focus(); });
  if (images.length < 2) dialog.querySelectorAll('.zoom-step').forEach(b => b.hidden = true);
})();
