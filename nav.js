// Mobile menu drawer.
(() => {
  const nav = document.getElementById('mnav'), bd = document.getElementById('mnavBackdrop'), btn = document.getElementById('menuBtn');
  if (!nav) return;
  const set = open => {
    nav.hidden = bd.hidden = !open;
    requestAnimationFrame(() => nav.classList.toggle('show', open));
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => set(true));
  document.getElementById('mnavClose').addEventListener('click', () => set(false));
  bd.addEventListener('click', () => set(false));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) set(false); });
  const S = window.STORE;
  nav.querySelectorAll('[data-wa-msg]').forEach(a => a.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(a.dataset.waMsg)}`);
})();
