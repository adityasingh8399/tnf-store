// WhatsApp chat widget: live online status from shop hours (IST), quick-question shortcuts.
(() => {
  const S = window.STORE, w = document.getElementById('waWidget');
  if (!w) return;
  const btn = w.querySelector('#waBtn'), panel = w.querySelector('#waPanel'), greet = w.querySelector('#waGreet');
  const wa = t => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t)}`;

  // Open Tue–Sun 11:30–21:30 IST (Monday closed) — matches config.js hours
  function isOpen() {
    const ist = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
    const d = ist.getDay(), m = ist.getHours() * 60 + ist.getMinutes();
    return d !== 1 && m >= 690 && m < 1290;
  }
  function paintStatus() {
    const open = isOpen();
    w.classList.toggle('closed', !open);
    w.querySelectorAll('[data-wa-status]').forEach(e => e.textContent = open ? 'Online now · replies within minutes' : 'Away · we’ll reply when we open (11:30 AM)');
    btn.querySelector('.wa-label').textContent = open ? 'Chat with us' : 'Message us';
    btn.setAttribute('aria-label', (open ? 'Chat with us' : 'Message us') + ' on WhatsApp');
  }
  paintStatus(); setInterval(paintStatus, 60000);

  w.querySelectorAll('[data-wa-msg]').forEach(a => { a.href = wa(a.dataset.waMsg); a.target = '_blank'; a.rel = 'noopener'; });
  const open = v => { panel.hidden = !v; btn.setAttribute('aria-expanded', v); w.classList.toggle('open', v); if (v) { greet.hidden = true; sessionStorage.setItem('waGreeted', 1); } };
  btn.addEventListener('click', () => open(panel.hidden));
  w.querySelector('.wa-x').addEventListener('click', () => open(false));
  w.querySelector('.wa-greet-x').addEventListener('click', e => { e.stopPropagation(); greet.hidden = true; sessionStorage.setItem('waGreeted', 1); });
  greet.addEventListener('click', () => open(true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) open(false); });
  document.addEventListener('click', e => { if (!panel.hidden && !w.contains(e.target)) open(false); });

  if (!sessionStorage.getItem('waGreeted')) setTimeout(() => {
    if (!panel.hidden) return;
    greet.hidden = false;
    // don't sit on top of the page: the greeting tucks itself away after 9 s
    setTimeout(() => { greet.hidden = true; sessionStorage.setItem('waGreeted', 1); }, 9000);
  }, 6000);
})();
