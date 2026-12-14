// Hero reel: tap for sound, pause when off-screen (saves data and battery).
(() => {
  const v = document.getElementById('storyReel'), b = document.getElementById('soundBtn');
  if (!v) return;
  b.addEventListener('click', () => {
    v.muted = !v.muted;
    if (!v.muted) { v.currentTime = 0; v.play(); }
    b.textContent = v.muted ? 'Tap for sound' : 'Sound on';
    b.classList.toggle('on', !v.muted);
    b.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
  });
  new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 }).observe(v);
})();
