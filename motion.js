// Scroll reveals, split-word headings, 3D tilt and parallax. No dependencies.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* split headings into words */
  function split(el) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w'; w.textContent = part; frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    $$('.w', el).forEach((w, i) => w.style.transitionDelay = (i * 55) + 'ms');
  }
  if (!reduce) $$('.sec-head h2, .studio h2, .visit-card h2').forEach(split);

  /* reveal on scroll */
  const targets = '.sec-head, .house, .deal, .studio-copy, .studio-media, .guide-steps li, .quotes figure, .steps li, .paybadges, .visit-card, .faq details, .foot > *';
  $$(targets).forEach((el, i) => { el.setAttribute('data-reveal', ''); el.style.setProperty('--d', (i % 4) * 90 + 'ms'); });
  if (reduce || !('IntersectionObserver' in window)) { $$('[data-reveal]').forEach(e => e.classList.add('in')); }
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach(e => io.observe(e));
  }

  if (reduce) return;

  /* 3D tilt with gold glare (mouse only) */
  if (fine) {
    let active = null;
    document.addEventListener('pointermove', e => {
      const el = e.target.closest('.card-img, .house');
      if (active && active !== el) { active.style.transform = ''; active.classList.remove('tilting'); active = null; }
      if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const max = el.classList.contains('house') ? 4 : 8;
      el.style.transform = `perspective(1000px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg) scale(1.015)`;
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      el.classList.add('tilting'); active = el;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { if (active) { active.style.transform = ''; active.classList.remove('tilting'); active = null; } });
  }

  /* parallax on brand panels and studio photos */
  const par = $$('.house img, .visit > img');
  let ticking = false;
  const run = () => {
    ticking = false;
    const h = innerHeight;
    par.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      const p = (r.top + r.height / 2 - h / 2) / h;
      img.style.translate = `0 ${(p * -40).toFixed(1)}px`;
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  run();
})();
