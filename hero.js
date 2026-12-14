// Hero reel: loads after the page is ready (not on slow / data-saver connections), tap for sound, pauses off-screen.
(() => {
  const v = document.getElementById('storyReel'), b = document.getElementById('soundBtn');
  if (!v) return;
  const c = navigator.connection || {};
  const slow = !!c.saveData || /2g|3g/.test(c.effectiveType || '');
  let loaded = false, visible = true;
  const load = () => {
    if (loaded) return; loaded = true;
    v.src = v.dataset.src; v.load();
    if (visible) v.play().catch(() => {});
  };
  if (slow) { b.textContent = '▶ Play our story'; b.classList.add('play'); }
  else if (document.readyState === 'complete') setTimeout(load, 600);
  else addEventListener('load', () => setTimeout(load, 600), { once: true });

  b.addEventListener('click', () => {
    if (!loaded) { load(); v.muted = false; }
    else { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play(); } }
    b.classList.remove('play');
    b.textContent = v.muted ? 'Tap for sound' : 'Sound on';
    b.classList.toggle('on', !v.muted);

  });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!loaded) return;
    if (visible) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.2 }).observe(v);
})();
