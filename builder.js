// Bespoke perfume / attar builder → adds a "Bespoke Blend" line to the bag.
(() => {
  const f = document.getElementById('builder');
  if (!f || !window.TNF) return;
  const P = window.PRODUCTS.find(p => p.id === 'bespoke');
  const NOTES = ['Oud', 'Rose', 'Saffron', 'Amber', 'Musk', 'Sandalwood', 'Vanilla', 'Citrus', 'Aquatic', 'Leather', 'Tobacco', 'Jasmine'];
  const SIZES = { Perfume: ['50 ml', '100 ml'], Attar: ['6 ml', '12 ml'] };
  const st = { type: 'Perfume', size: '50 ml', strength: 'Balanced', notes: [] };
  const $ = s => f.querySelector(s);

  const notesBox = $('#notes');
  notesBox.innerHTML = NOTES.map(n => `<button type="button" data-n="${n}">${n}</button>`).join('');
  const sizeSeg = f.querySelector('[data-g="size"]');
  const drawSizes = () => {
    if (!SIZES[st.type].includes(st.size)) st.size = SIZES[st.type][0];
    sizeSeg.innerHTML = SIZES[st.type].map(z => { const o = P.options.find(x => x.label === `${st.type} ${z}`); return `<button type="button" data-v="${z}" class="${z === st.size ? 'on' : ''}">${z}<small>${TNF.inr(o.price)}</small></button>`; }).join('');
  };
  const optIndex = () => P.options.findIndex(x => x.label === `${st.type} ${st.size}`);
  const choiceText = () => {
    const bits = [st.notes.length ? st.notes.join(' + ') : 'Perfumer’s choice', st.strength];
    const nm = $('#labelName').value.trim(); if (nm) bits.push('Label: ' + nm.toUpperCase());
    const nt = $('#blendNote').value.trim(); if (nt) bits.push('Note: ' + nt);
    return bits.join(' · ');
  };
  const draw = () => {
    f.querySelectorAll('.seg').forEach(seg => { const g = seg.dataset.g; seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === st[g])); });
    notesBox.querySelectorAll('button').forEach(b => { const on = st.notes.includes(b.dataset.n); b.classList.toggle('on', on); b.disabled = !on && st.notes.length >= 3; });
    $('#noteCount').textContent = `${st.notes.length} / 3`;
    $('#blendSummary').textContent = `${st.type} ${st.size} · ${choiceText()}`;
    $('#blendPrice').textContent = TNF.inr(P.options[optIndex()].price);
  };
  f.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.type === 'submit') return;
    const seg = b.closest('.seg');
    if (seg) { st[seg.dataset.g] = b.dataset.v; if (seg.dataset.g === 'type') drawSizes(); }
    else if (b.dataset.n) { const n = b.dataset.n, i = st.notes.indexOf(n); if (i > -1) st.notes.splice(i, 1); else if (st.notes.length < 3) st.notes.push(n); }
    draw();
  });
  f.addEventListener('input', draw);
  f.addEventListener('submit', e => {
    e.preventDefault();
    TNF.addLine({ id: 'bespoke', opt: optIndex(), choice: choiceText(), size: '', qty: 1 }, true);
    TNF.saveCart(); TNF.showCart();
  });
  document.querySelectorAll('[data-wa-session]').forEach(a => a.href = TNF.waLink('Hi! I would like to book a live perfume blending session at the Threads N Fragrances studio. Which day and time works?'));
  drawSizes(); draw();
})();
