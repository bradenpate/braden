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
})();
