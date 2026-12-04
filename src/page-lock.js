// Password lock for case studies. The page ships its content encrypted in #locked-payload
// (made by scripts/lock-page.py); the right password decrypts it in place of the form.
(() => {
  const payload = document.getElementById('locked-payload');
  const form = document.querySelector('.lock-form');
  if (!payload || !form || !window.crypto?.subtle) return;
  const main = document.querySelector('main');
  const input = form.querySelector('input');
  const error = form.querySelector('.lock-error');
  const button = form.querySelector('button');
  const MARKER = 'page-lock:ok\n';
  const storeKey = 'page-lock:' + location.pathname;
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const [salt, data] = payload.textContent.trim().split(':').map(bytes);

  async function decrypt(password) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, 384));
    const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-CBC', false, ['decrypt']);
    const text = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-CBC', iv: bits.slice(32) }, key, data));
    if (!text.startsWith(MARKER)) throw new Error('wrong password');
    return text.slice(MARKER.length);
  }

  function reveal(html, moveFocus) {
    main.innerHTML = html;
    // Same on-screen play/pause as portfolio-shell.js, for the videos that just arrived.
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting && !reduced.matches) e.target.play().catch(() => {});
      else e.target.pause();
    }), { threshold: .1 });
    main.querySelectorAll('video[data-motion-preview]').forEach(v => observer.observe(v));
    if (moveFocus) {
      const heading = main.querySelector('h1');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
  }

  async function unlock(password, moveFocus) {
    const html = await decrypt(password);
    try { sessionStorage.setItem(storeKey, password); } catch (e) {}
    reveal(html, moveFocus);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    error.textContent = '';
    button.disabled = true;
    try { await unlock(input.value, true); }
    catch (err) {
      error.textContent = 'That password didn’t work. Try again.';
      button.disabled = false;
      input.select();
    }
  });

  let saved = null;
  try { saved = sessionStorage.getItem(storeKey); } catch (e) {}
  if (saved) unlock(saved, false).catch(() => { try { sessionStorage.removeItem(storeKey); } catch (e) {} });
})();
