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
    // Silent loops have no controls since they play on their own. With reduced motion they don't autoplay,
    // so the controls come back to let people start them by choice.
    const silent = videos.filter(v => v.matches('[data-motion-preview]:not([controls])'));
    const syncControls = () => silent.forEach(v => { v.controls = reduced.matches; });
    syncControls();
    reduced.addEventListener('change', () => { syncControls(); videos.forEach(v => { if (reduced.matches) v.pause(); }); });
  }
})();

// Lightbox for Looseleaf pieces: full image and a one-line caption, no next/previous.
(() => {
  const box = document.querySelector('dialog.lightbox');
  if (!box || !box.showModal) return;
  const img = box.querySelector('img');
  const title = box.querySelector('figcaption strong');
  const caption = box.querySelector('figcaption span');
  document.querySelectorAll('.tile-piece').forEach(tile => tile.addEventListener('click', () => {
    img.src = tile.dataset.full;
    img.alt = tile.dataset.alt || '';
    title.textContent = tile.dataset.title;
    caption.textContent = tile.dataset.caption || '';
    box.setAttribute('aria-label', tile.dataset.title);
    box.showModal();
  }));
  box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box || e.target.tagName === 'FIGURE') box.close(); });
})();

// Light/dark toggle. The inline script in <head> sets data-theme before paint (saved choice, else the system setting);
// this wires up the switch, saves a choice once someone makes one, and follows the system until they do.
(() => {
  const root = document.documentElement;
  const toggles = [...document.querySelectorAll('.theme-toggle')];
  const system = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  const sync = () => toggles.forEach(b => b.setAttribute('aria-pressed', root.dataset.theme === 'dark'));
  const apply = (theme, fade) => {
    if (fade && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theme-fading');
      clearTimeout(apply.t);
      apply.t = setTimeout(() => root.classList.remove('theme-fading'), 450);
    }
    root.dataset.theme = theme;
    sync();
  };
  if (!root.dataset.theme) root.dataset.theme = saved() || (system.matches ? 'dark' : 'light');
  sync();
  toggles.forEach(b => b.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    apply(next, true);
  }));
  system.addEventListener('change', e => { if (!saved()) apply(e.matches ? 'dark' : 'light', true); });
})();

// Dress me up: the header avatar opens a little dresser (dress-up.js, loaded here so every page gets it).
(() => {
  const shell = document.querySelector('script[src*="portfolio-shell.js"]');
  if (!shell || !document.querySelector('.site-home img')) return;
  const src = new URL(shell.src);
  src.pathname = src.pathname.replace(/portfolio-shell\.js$/, 'dress-up.js');
  const s = document.createElement('script');
  s.src = src.href;
  document.head.append(s);
})();
