// Hero scroll story with the real Zayrah 50 ml bottle: 3D tilt, light sweep, reflection, dust, smoke.
(() => {
  const story = document.getElementById('story');
  if (!story) return;
  const stage = story.querySelector('.story-stage');
  const prod = document.getElementById('product3d');
  const word = story.querySelector('.bigword');
  const dot = story.querySelector('.orbit-dot');
  const orbitR = () => prod.querySelector('.bottle-wrap').offsetWidth * 1.15;
  const fineHover = matchMedia('(pointer: fine)').matches;
  const beats = [...story.querySelectorAll('.beat')];
  const dots = [...story.querySelectorAll('.story-steps i')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mobile = () => innerWidth < 820;
  const progress = () => clamp((scrollY - story.offsetTop) / Math.max(1, story.offsetHeight - innerHeight));

  /* beats */
  const RANGES = [[-1, 0.27], [0.36, 0.63], [0.72, 2]];
  function updateBeats(p) {
    let active = 0;
    beats.forEach((b, i) => {
      const [s, e] = RANGES[i], f = 0.07;
      const a = clamp(Math.min((p - s) / f + 1, (e - p) / f + 1));
      b.style.opacity = a.toFixed(3);
      b.style.transform = `translate3d(0,${((1 - a) * (p < s ? 36 : -36)).toFixed(1)}px,0)`;
      b.classList.toggle('on', a > 0.5);
      if (a > 0.5) active = i;
    });
    dots.forEach((d, i) => d.classList.toggle('on', i === active));
    story.dataset.beat = active;
    story.classList.toggle('scrolled', p > 0.02);
  }

  /* bottle keyframes (vw/vh-based so they scale) */
  const HALO = [[216, 160, 80], [150, 40, 38], [205, 130, 60]];
  const keys = () => mobile()
    ? [{ x: 0, y: 0, s: 1, ry: -10, rz: 0, rx: 0 }, { x: 0, y: -18, s: 0.94, ry: 12, rz: 0, rx: 6 }, { x: 0, y: 0, s: 0.86, ry: 0, rz: 0, rx: 0 }]
    : [{ x: 21, y: 0, s: 1, ry: -14, rz: 2, rx: 0 }, { x: -21, y: 0, s: 1.22, ry: 14, rz: -2, rx: 7 }, { x: 19, y: 0, s: 0.88, ry: 0, rz: 0, rx: 0 }];
  function pose(p) {
    const K = keys(), seg = p < 0.5 ? 0 : 1, t = smooth(clamp(p < 0.5 ? p / 0.5 : (p - 0.5) / 0.5));
    const a = K[seg], b = K[seg + 1], ha = HALO[seg], hb = HALO[seg + 1];
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t), ry: lerp(a.ry, b.ry, t), rz: lerp(a.rz, b.rz, t), rx: lerp(a.rx, b.rx, t), fan: smooth(clamp((p - 0.68) / 0.2)),
      h: ha.map((v, i) => Math.round(lerp(v, hb[i], t))), spin: (seg + t) * 360 };
  }

  /* pointer */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth - 0.5; ptr.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; ptr.tx = clamp(e.gamma / 40, -0.5, 0.5); ptr.ty = clamp((e.beta - 45) / 60, -0.5, 0.5); }, { passive: true });

  /* dust */
  const cv = story.querySelector('#dust'), ctx = cv.getContext('2d');
  let W = 0, H = 0, parts = [];
  function sizeDust() {
    const dpr = Math.min(devicePixelRatio, 2);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = mobile() ? 55 : 110;
    parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.4 + Math.random() * 1.6, v: 0.15 + Math.random() * 0.5, d: Math.random() * 6.28, z: 0.3 + Math.random() * 0.7 }));
  }
  function drawDust(t) {
    ctx.clearRect(0, 0, W, H);
    for (const q of parts) {
      if (!reduce) { q.y -= q.v * q.z; q.x += Math.sin(t / 1400 + q.d) * 0.25 * q.z; if (q.y < -10) { q.y = H + 10; q.x = Math.random() * W; } }
      const px = q.x + ptr.x * 30 * q.z, a = 0.25 + 0.6 * q.z * (0.6 + 0.4 * Math.sin(t / 700 + q.d));
      ctx.beginPath(); ctx.fillStyle = `rgba(232,200,140,${a.toFixed(2)})`; ctx.arc(px, q.y, q.r * q.z * 1.4, 0, 6.28); ctx.fill();
    }
  }
  new ResizeObserver(sizeDust).observe(cv); sizeDust();

  /* loop */
  let cur = pose(progress()), visible = true, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '80px' }).observe(story);
  function loop(t) {
    raf = 0;
    if (!visible) return;
    const p = progress(), tg = pose(p), k = reduce ? 1 : 0.075;
    ['x', 'y', 's', 'ry', 'rz', 'rx', 'fan'].forEach(key => cur[key] = lerp(cur[key] ?? tg[key], tg[key], k));
    cur.h = tg.h;
    ptr.x = lerp(ptr.x, ptr.tx, 0.06); ptr.y = lerp(ptr.y, ptr.ty, 0.06);
    const float = reduce ? 0 : Math.sin(t / 900) * 8;
    const idle = (!fineHover && !reduce) ? Math.sin(t / 1700) * 0.35 : 0;
    const rx = cur.rx - ptr.y * 14, ry = cur.ry + (ptr.x + idle) * 22;
    prod.style.setProperty('--fan', cur.fan.toFixed(3));
    // orbiting light: passes behind and in front of the bottle
    const th = reduce ? 1 : t / 1300, ox = Math.cos(th), oy = Math.sin(th);
    const R = orbitR(); dot.style.transform = `translate(-50%,-50%) translate3d(${(ox * R).toFixed(1)}px,${(oy * R * 0.24).toFixed(1)}px,${(oy * R * 0.6).toFixed(1)}px) scale(${(0.75 + 0.35 * (oy + 1) / 2).toFixed(2)})`;
    dot.style.zIndex = oy > 0 ? 5 : 0; dot.style.opacity = (0.55 + 0.45 * (oy + 1) / 2).toFixed(2);
    prod.style.setProperty('--tx', cur.x + 'vw');
    prod.style.setProperty('--ty', (cur.y + float / 10) + 'px');
    prod.style.setProperty('--fl', float.toFixed(1) + 'px');
    prod.style.setProperty('--s', cur.s.toFixed(4));
    prod.style.setProperty('--rx', rx.toFixed(2) + 'deg');
    prod.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    prod.style.setProperty('--rz', cur.rz.toFixed(2) + 'deg');
    prod.style.setProperty('--sh', (50 + ptr.x * 70 + Math.sin(t / 2600) * 18 - (p * 120)).toFixed(1) + '%');
    stage.style.setProperty('--halo', cur.h.join(','));
    stage.style.setProperty('--hx', (50 + cur.x * 0.9 + ptr.x * 4).toFixed(1) + '%');
    if (word) word.style.transform = `translate3d(${(-cur.x * 0.35 - ptr.x * 30).toFixed(1)}vw,0,0)`;
    drawDust(t);
    updateBeats(p);
    raf = requestAnimationFrame(loop);
  }
  addEventListener('scroll', () => { if (!raf && visible) raf = requestAnimationFrame(loop); }, { passive: true });
  updateBeats(progress());

  /* entrance */
  const img = prod.querySelector('.bottle');
  const ready = () => requestAnimationFrame(() => story.classList.add('ready'));
  if (img.complete) ready(); else img.addEventListener('load', ready, { once: true });
  raf = requestAnimationFrame(loop);
})();
