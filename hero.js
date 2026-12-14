// Muted autoplay videos with a tap-for-sound button; skip autoload on slow / data-saver connections; pause off-screen.
(() => {
  const c = navigator.connection || {};
  const slow = !!c.saveData || /2g/.test(c.effectiveType || '');  // 2g / slow-2g / data saver only: 3g is common on Indian mobile and plays fine
  const setup = (vid, btn, label, lazy) => {
    const v = document.getElementById(vid), b = document.getElementById(btn);
    if (!v || !b) return;
    let loaded = false, visible = !lazy;
    const load = () => {
      if (loaded) return; loaded = true;
      v.src = v.dataset.src; v.load();
      if (visible) v.play().catch(() => {});
    };
    if (slow) { b.textContent = label; b.classList.add('play'); }
    else if (!lazy) {
      if (document.readyState === 'complete') setTimeout(load, 600);
      else addEventListener('load', () => setTimeout(load, 600), { once: true });
    }
    b.addEventListener('click', () => {
      if (!loaded) { load(); v.muted = false; }
      else { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play(); } }
      b.classList.remove('play');
      b.textContent = v.muted ? 'Tap for sound' : 'Sound on';
      b.classList.toggle('on', !v.muted);
    });
    // lazy videos start loading when they come near the screen
    if (lazy && !slow) new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { load(); o.disconnect(); }
    }, { rootMargin: '600px 0px' }).observe(v);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!loaded) return;
      if (visible) v.play().catch(() => {}); else v.pause();
    }, { threshold: 0.2 }).observe(v);
  };
  setup('storyReel', 'soundBtn', '▶ Play our story', false);
  setup('studioFilm', 'studioSound', '▶ Play the film', true);
})();
