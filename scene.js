// Real-time 3D Zayrah bottle, driven by scroll (3 story beats) and pointer.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const story = document.getElementById('story');
const canvas = document.getElementById('gl');
const beats = [...story.querySelectorAll('.beat')];
const dots = [...story.querySelectorAll('.story-steps i')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch (e) { story.classList.add('no3d'); }

/* ---------- beats work even without WebGL ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const progress = () => clamp((scrollY - story.offsetTop) / Math.max(1, story.offsetHeight - innerHeight));
const RANGES = [[-1, 0.27], [0.36, 0.63], [0.72, 2]];
function updateBeats(p) {
  let active = 0;
  beats.forEach((b, i) => {
    const [s, e] = RANGES[i], f = 0.07;
    const a = clamp(Math.min((p - s) / f + 1, (e - p) / f + 1));
    b.style.opacity = a.toFixed(3);
    b.style.transform = `translate3d(0,${((1 - a) * (p < s ? 40 : -40)).toFixed(1)}px,0)`;
    b.classList.toggle('on', a > 0.5);
    if (a > 0.5) active = i;
  });
  dots.forEach((d, i) => d.classList.toggle('on', i === active));
  story.classList.toggle('scrolled', p > 0.02);
}
addEventListener('scroll', () => updateBeats(progress()), { passive: true });
updateBeats(progress());

if (renderer) build();

function build() {
  const mobile = () => innerWidth < 820;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  // painted backdrop (gives the glass something warm to refract)
  function backdrop() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d');
    g.fillStyle = '#0c0907'; g.fillRect(0, 0, 1024, 640);
    const cx = mobile() ? 512 : 700, cy = mobile() ? 210 : 330;
    let r = g.createRadialGradient(cx, cy, 0, cx, cy, 520); r.addColorStop(0, 'rgba(150,104,44,.55)'); r.addColorStop(.45, 'rgba(90,58,24,.22)'); r.addColorStop(1, 'rgba(12,9,7,0)'); g.fillStyle = r; g.fillRect(0, 0, 1024, 640);
    r = g.createRadialGradient(180, 560, 0, 180, 560, 420); r.addColorStop(0, 'rgba(110,26,30,.28)'); r.addColorStop(1, 'rgba(12,9,7,0)'); g.fillStyle = r; g.fillRect(0, 0, 1024, 640);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  scene.background = backdrop();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.15, 7);

  // lights: warm key, gold rim, soft fill
  const key = new THREE.DirectionalLight(0xffe0b0, 2.4); key.position.set(3, 4, 4); scene.add(key);
  const rim = new THREE.PointLight(0xd8a24a, 30, 12); rim.position.set(-2.5, 1.5, -2.5); scene.add(rim);
  const fill = new THREE.PointLight(0xffffff, 6, 10); fill.position.set(-3, -1, 3); scene.add(fill);

  /* ---------- bottle ---------- */
  const bottle = new THREE.Group();
  const holder = new THREE.Group(); holder.add(bottle); scene.add(holder);
  bottle.position.y = -1.12;

  // round flacon profile (radius, height)
  const prof = [[0, 0], [0.46, 0.0], [0.62, 0.04], [0.71, 0.18], [0.75, 0.46], [0.73, 0.76], [0.63, 0.99], [0.43, 1.13], [0.25, 1.19], [0.2, 1.23], [0.2, 1.36]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const glassGeo = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 96);
  const glass = new THREE.Mesh(glassGeo, new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.015, transmission: 1, thickness: 0.35, ior: 1.5,
    clearcoat: 0.6, clearcoatRoughness: 0.03, specularIntensity: 0.7, envMapIntensity: 0.45,
    attenuationColor: new THREE.Color(0xfff6e6), attenuationDistance: 8
  }));
  bottle.add(glass);

  const liqProf = prof.slice(0, 7).map(v => new THREE.Vector2(Math.max(0, v.x - 0.05), Math.max(0.06, v.y))).filter(v => v.y < 0.95);
  liqProf.unshift(new THREE.Vector2(0, 0.06)); liqProf.push(new THREE.Vector2(0, liqProf[liqProf.length - 1].y));
  const liquidMat = new THREE.MeshPhysicalMaterial({ color: 0xc8841c, roughness: 0.1, metalness: 0.1, clearcoat: 1, envMapIntensity: 0.6, emissive: 0x3a1a02, emissiveIntensity: 0.35 });
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liqProf, 96), liquidMat);
  bottle.add(liquid);

  const gold = new THREE.MeshStandardMaterial({ color: 0xd2ac66, metalness: 1, roughness: 0.22 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 64), gold); collar.position.y = 1.4; bottle.add(collar);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.02, 16, 64), gold); ring.rotation.x = Math.PI / 2; ring.position.y = 1.32; bottle.add(ring);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }));
  cap.position.y = 1.86; bottle.add(cap);

  // gold-printed label on the glass
  function labelTexture() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 600;
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = '#e3c78f'; g.strokeStyle = '#e3c78f'; g.textAlign = 'center';
    g.lineWidth = 6; g.beginPath(); g.arc(512, 170, 92, 0, Math.PI * 2); g.stroke();
    g.font = 'italic 500 120px "Bodoni Moda", Didot, serif'; g.fillText('Z', 512, 214);
    g.font = '500 128px "Bodoni Moda", Didot, serif'; g.fillText('ZAYRAH', 512, 410);
    g.font = '600 38px Manrope, sans-serif';
    g.fillText('F  R  A  G  R  A  N  C  E  S', 512, 480);
    g.fillRect(352, 520, 320, 3);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTexture(), transparent: true, metalness: 0.85, roughness: 0.28, alphaTest: 0.05, depthWrite: false });
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.762, 0.762, 0.5, 64, 1, true, -0.85, 1.7), labelMat);
  label.position.y = 0.5; bottle.add(label);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { labelMat.map = labelTexture(); labelMat.needsUpdate = true; });

  /* ---------- glow + dust ---------- */
  const spr = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spr([[0, 'rgba(216,170,90,.55)'], [0.45, 'rgba(176,120,50,.18)'], [1, 'rgba(0,0,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(4.6, 4.6, 1); glow.position.set(0, 0.1, -1.2); holder.add(glow);

  const N = mobile() ? 260 : 520, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 11; pos[i * 3 + 1] = (Math.random() - 0.5) * 6; pos[i * 3 + 2] = -Math.random() * 4 + 1; spd[i] = 0.002 + Math.random() * 0.006; }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.045, map: spr([[0, 'rgba(255,226,160,1)'], [0.4, 'rgba(216,170,90,.5)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
  scene.add(dust);

  /* ---------- keyframes ---------- */
  const COLORS = [new THREE.Color(0xc8841c), new THREE.Color(0x7a2410), new THREE.Color(0xb5532e)];
  const keys = () => mobile()
    ? [{ x: 0, y: 1.05, r: 0, s: 0.66 }, { x: 0, y: 1.05, r: Math.PI, s: 0.7 }, { x: 0, y: 1.05, r: Math.PI * 2, s: 0.66 }]
    : [{ x: 1.45, y: 0.05, r: 0.35, s: 0.84 }, { x: -1.5, y: 0.05, r: 0.35 + Math.PI, s: 0.9 }, { x: 1.35, y: 0.08, r: 0.35 + Math.PI * 2, s: 0.82 }];
  let K = keys();
  const lerp = (a, b, t) => a + (b - a) * t;
  function pose(p) {
    const seg = p < 0.5 ? 0 : 1, t = smooth(clamp(p < 0.5 ? p / 0.5 : (p - 0.5) / 0.5));
    const a = K[seg], b = K[seg + 1];
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), r: lerp(a.r, b.r, t), s: lerp(a.s, b.s, t), c: COLORS[seg].clone().lerp(COLORS[seg + 1], t) };
  }

  /* ---------- pointer ---------- */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { ptr.tx = (e.clientX / innerWidth - 0.5) * 2; ptr.ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

  /* ---------- size + loop ---------- */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = mobile() ? 8.2 : 7; camera.updateProjectionMatrix(); K = keys(); scene.background = backdrop();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let visible = true, cur = pose(progress()), t0 = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }, { rootMargin: '100px' }).observe(story);

  function loop(now = performance.now()) {
    if (!visible) return;
    const t = (now - t0) / 1000, target = pose(progress()), k = reduce ? 1 : 0.08;
    cur.x = lerp(cur.x, target.x, k); cur.y = lerp(cur.y, target.y, k); cur.r = lerp(cur.r, target.r, k); cur.s = lerp(cur.s, target.s, k);
    ptr.x = lerp(ptr.x, ptr.tx, 0.05); ptr.y = lerp(ptr.y, ptr.ty, 0.05);
    holder.position.set(cur.x, cur.y + (reduce ? 0 : Math.sin(t * 1.1) * 0.05), 0);
    holder.scale.setScalar(cur.s);
    bottle.rotation.y = cur.r + (reduce ? 0 : t * 0.12) + ptr.x * 0.35;
    holder.rotation.x = ptr.y * 0.08; holder.rotation.z = -ptr.x * 0.04;
    liquidMat.color.lerp(target.c, 0.06);
    if (!reduce) {
      const a = dustGeo.attributes.position.array;
      for (let i = 0; i < N; i++) { a[i * 3 + 1] += spd[i]; a[i * 3] += Math.sin(t + i) * 0.0008; if (a[i * 3 + 1] > 3) a[i * 3 + 1] = -3; }
      dustGeo.attributes.position.needsUpdate = true;
      dust.rotation.y = ptr.x * 0.05;
    }
    camera.position.x = ptr.x * 0.15; camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  story.classList.add('has3d');
  loop();
}
