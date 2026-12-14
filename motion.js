// Light, fast reveal-on-scroll. No tilt, no parallax.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const els = document.querySelectorAll('.sec-head, .house, .deal, .studio-copy, .studio-media, .guide-steps li, .rv, .steps li, .pay-panel, .visit-card, .faq details');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
  els.forEach((el, i) => { el.classList.add('rv-in'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
})();
