(() => {
  const S = window.STORE, P = window.PRODUCTS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const inr = n => '₹' + Number(n).toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = id => P.find(p => p.id === id);
  const waLink = text => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
  const minPrice = p => Math.min(...p.options.map(o => o.price));
  const PAYLOGOS = `<ul class="paylogos small">${[['upi','UPI'],['gpay','Google Pay'],['phonepe','PhonePe'],['paytm','Paytm'],['visa','Visa'],['mastercard','Mastercard'],['rupay','RuPay'],['netbanking','Net banking']].map(([f,a]) => `<li><img src="img/pay/${f}.svg" alt="${a}"></li>`).join('')}</ul>`;

  /* ---------- static bindings ---------- */
  $$('[data-free]').forEach(e => e.textContent = inr(S.freeShippingAbove));
  $$('[data-dispatch]').forEach(e => e.textContent = S.dispatchDays);
  $$('[data-delivery]').forEach(e => e.textContent = S.deliveryDays);
  $$('[data-exchange]').forEach(e => e.textContent = S.exchangeDays);
  $$('[data-address]').forEach(e => e.textContent = S.address);
  $$('[data-phone]').forEach(e => e.textContent = S.phoneDisplay);
  $$('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
  $$('[data-maps]').forEach(e => e.href = S.mapsUrl);
  $$('[data-reviews]').forEach(e => e.href = S.reviewsUrl);
  $$('[data-ig-threads]').forEach(e => e.href = S.instagramThreads);
  $$('[data-ig-zayrah]').forEach(e => e.href = S.instagramZayrah);
  $$('[data-wa]').forEach(e => e.href = waLink('Hi Threads N Fragrances, I have a question about an order.'));
  $$('[data-hours]').forEach(t => t.innerHTML = S.hours.map(([d, h]) => `<tr><td>${d}</td><td>${h}</td></tr>`).join(''));

  const ob = $('#offerbar');
  const bars = () => (matchMedia('(max-width:640px)').matches && S.offerBarMobile) || S.offerBar;
  if (ob && S.offerBar && S.offerBar.length > 1) {
    let oi = 0;
    ob.innerHTML = bars()[0];
    setInterval(() => { ob.classList.add('fade'); setTimeout(() => { const b = bars(); oi = (oi + 1) % b.length; ob.innerHTML = b[oi]; ob.classList.remove('fade'); }, 350); }, 4500);
  }
  if (S.bundle) { $$('[data-bundle-title]').forEach(e => e.textContent = `Any ${S.bundle.min} fragrances`); $$('[data-bundle-sub]').forEach(e => e.textContent = `${S.bundle.percent}% off, applied in your bag`); }
  else $$('.deal.d1').forEach(e => e.remove());
  const isSimple = p => p.options.length === 1 && !p.choices && !p.sizes;
  const PDP = document.body.dataset.product || null;
  const purl = id => `p/${id}/`;
  const sm = src => src.replace(/^img\//, 'img/sm/');
  const srcset = src => `${sm(src)} 480w, ${src} 900w`;
  const cardHtml = (p, i) => `
      <article class="card" data-href="${purl(p.id)}" style="animation-delay:${Math.min(i, 8) * 40}ms">
        <a class="card-img" href="${purl(p.id)}">
          ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
          <img src="${sm(p.img)}" srcset="${srcset(p.img)}" sizes="(max-width:820px) 50vw, 25vw" alt="${esc(p.name)}" loading="lazy" decoding="async">
          ${p.img2 ? `<img src="${sm(p.img2)}" alt="" loading="lazy" decoding="async">` : ''}
        </a>
        <div class="card-meta">
          <div class="card-brand">${p.brand}</div>
          <h3><a href="${purl(p.id)}">${esc(p.name)}</a></h3>
          <div class="card-sub">${esc(p.sub)}</div>
          <div class="card-price">${p.options.length > 1 ? '<small>from </small>' : ''}${inr(minPrice(p))}${p.options[0].mrp ? `<s>${inr(p.options[0].mrp)}</s>` : ''}</div>
          <div class="add-row">${isSimple(p) ? `<button class="add-btn" data-qadd="${p.id}">Add to bag</button>` : `<a class="add-btn" href="${purl(p.id)}">Choose options</a>`}</div>
        </div>
      </article>`;

  // Delivery estimate from pincode: dispatch (shop closed Monday) + courier transit (no Sunday delivery)
  const ZONES = [
    [/^21[12]/, 'Prayagraj', 1, 2], [/^2[0-8]/, 'Uttar Pradesh & Uttarakhand', 2, 4],
    [/^1/, 'Delhi NCR & North India', 3, 5], [/^[34]/, 'West & Central India', 4, 6],
    [/^[56]/, 'South India', 5, 7], [/^[789]/, 'East & North-East India', 5, 8]];
  const addDays = (d, n, skip) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (!skip.includes(x.getDay())) n--; } return x; };
  const fmtD = d => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  function deliveryEstimate(pin, bespoke) {
    const z = ZONES.find(([re]) => re.test(pin)); if (!z) return null;
    let start = new Date(); if (start.getHours() >= 16) start.setDate(start.getDate() + 1);
    const ship = addDays(start, bespoke ? 4 : 1, [1]);
    return { region: z[1], from: fmtD(addDays(ship, z[2], [0])), to: fmtD(addDays(ship, z[3], [0])) };
  }
  const inBundle = p => S.bundle && p.cats.some(c => S.bundle.cats.includes(c));

  /* ---------- shop grid ---------- */
  let filter = 'all', showAll = false;
  const grid = $('#grid');
  if (grid) {
  const cat = new URLSearchParams(location.search).get('cat');
  function renderGrid() {
    const mixed = (() => { const V = P.filter(p => !p.hidden), z = V.filter(p => p.brand === 'Zayrah'), t = V.filter(p => p.brand !== 'Zayrah'), o = []; for (let i = 0; i < Math.max(z.length, t.length); i++) { if (z[i]) o.push(z[i]); if (t[i]) o.push(t[i]); } return o; })();
    let list = filter === 'all' ? mixed : filter === 'budget' ? P.filter(p => !p.hidden && minPrice(p) <= 1500) : P.filter(p => !p.hidden && p.cats.includes(filter));
    const so = $('#sort').value;
    if (so) list.sort((a, b) => so === 'low' ? minPrice(a) - minPrice(b) : minPrice(b) - minPrice(a));
    const q = ($('#q') && $('#q').value || '').trim().toLowerCase();
    if (q) list = P.filter(p => !p.hidden && [p.name, p.sub, p.brand, p.cats.join(' '), p.desc, p.choices ? p.choices.list.join(' ') : ''].join(' ').toLowerCase().includes(q));
    const more = $('#more'), total = list.length;
    if (!q && filter === 'all' && !showAll && total > 8) { list = list.slice(0, 8); more.hidden = false; more.textContent = `View all ${total} pieces`; } else more.hidden = true;
    grid.innerHTML = list.map(cardHtml).join('');
  }
  function setFilter(f) {
    filter = f; showAll = false;
    $$('.chip').forEach(c => c.classList.toggle('is-on', c.dataset.chip === f));
    renderGrid();
  }
  $$('.chip').forEach(c => c.addEventListener('click', () => setFilter(c.dataset.chip)));
  $('#sort').addEventListener('change', renderGrid);
  if ($('#q')) $('#q').addEventListener('input', () => {
    renderGrid();
    if (!grid.children.length) grid.innerHTML = '<p class="noresults">No products match that search. Try <b>oud</b>, <b>abaya</b> or <b>gift</b>, or <a target="_blank" rel="noopener" href="' + waLink('Hi! I am looking for a product I could not find on your website.') + '">ask us on WhatsApp</a>.</p>';
  });
  $('#more').addEventListener('click', () => { showAll = true; renderGrid(); });
  $$('[data-filter]').forEach(a => a.addEventListener('click', () => setFilter(a.dataset.filter)));
  if (cat && $(`.chip[data-chip="${cat}"]`)) setFilter(cat); else renderGrid();
  }

  /* ---------- panels ---------- */
  const overlay = $('#overlay');
  let openPanel = null, lastFocus = null;
  function open(el) {
    if (openPanel) openPanel.hidden = true; else lastFocus = document.activeElement;
    openPanel = el; el.hidden = false; overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    const f = el.querySelector('button, [href], input'); f && f.focus({ preventScroll: true });
  }
  function close() {
    if (!openPanel) return;
    openPanel.hidden = true; overlay.hidden = true; openPanel = null;
    document.body.style.overflow = '';
    if (location.hash.startsWith('#policy-')) history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) close();
    const qa = e.target.closest('[data-qadd]');
    if (qa) { e.preventDefault(); e.stopPropagation(); addLine({ id: qa.dataset.qadd, opt: 0, choice: '', size: '', qty: 1 }); toast(byId(qa.dataset.qadd).name + ' added to bag'); return; }
    const q = e.target.closest('[data-quick]');
    if (q) { e.preventDefault(); location.href = purl(q.dataset.quick); }
    if (e.target.closest('[data-open-cart]')) showCart();
  });


  /* ---------- product sheet ---------- */
  const sheet = $('#pdp') || $('#product');
  const inline = !!$('#pdp');
  let sel = null, pinMsg = '';
  function showProduct(id) {
    const p = byId(id); if (!p) return;
    sel = { id, opt: 0, choice: p.choices ? null : undefined, size: p.sizes ? null : undefined, qty: 1, img: p.img, pairs: {} };
    drawProduct();
    open(sheet);
  }
  function drawProduct() {
    const p = byId(sel.id), o = p.options[sel.opt];
    const imgs = [p.img, p.img2].filter(Boolean);
    const H = inline ? 'h1' : 'h2';
    sheet.innerHTML = `
      ${inline ? '' : '<button class="x" data-close aria-label="Close">×</button>'}
      <div class="pd">
        <div class="pd-media">
          <img src="${sel.img}" srcset="${srcset(sel.img)}" sizes="(max-width:820px) 100vw, 50vw" alt="${esc(p.name)}" fetchpriority="high">
          ${imgs.length > 1 ? `<div class="thumbs">${imgs.map(s => `<button data-img="${s}" class="${s === sel.img ? 'on' : ''}" aria-label="Show photo"><img src="${s}" alt=""></button>`).join('')}</div>` : ''}
        </div>
        <div class="pd-info">
          <div class="card-brand">${p.brand === 'Zayrah' ? 'Zayrah Fragrances' : 'Threads N Fragrances'}</div>
          <${H}>${esc(p.name)}</${H}>
          <div class="card-sub">${esc(p.sub)}</div>
          <div class="pd-price">${inr(o.price)}${o.mrp ? ` <s style="font-size:16px;color:var(--ink2);font-weight:500">${inr(o.mrp)}</s>` : ''}</div>
          ${inBundle(p) ? `<div class="offer-line">${esc(S.bundle.label)} — add one more fragrance and it's applied automatically.</div>` : ''}
          <p class="pd-desc">${esc(p.desc)}</p>
          <div class="perks">${perksFor(p).map(([i, t]) => `<div><i>${i}</i>${t}</div>`).join('')}</div>
          ${p.cats.includes('perfumes') && p.id !== 'discovery-set' ? `<div class="nudge"><span>First time buying <b>Zayrah</b>? Try six scents first.</span><button data-quick="discovery-set">Discovery Set ${inr(minPrice(byId('discovery-set')))}</button></div>` : ''}
          ${p.options.length > 1 ? `<div class="opt"><span>${p.cats.includes('perfumes') || p.cats.includes('attars') ? 'Size' : 'Option'}</span><div class="opt-row">${p.options.map((x, i) => `<button data-opt="${i}" class="${i === sel.opt ? 'on' : ''}">${esc(x.label)}<small>${inr(x.price)}</small></button>`).join('')}</div></div>` : ''}
          ${p.choices ? `<div class="opt"><span>${esc(p.choices.label)}</span><div class="opt-row">${p.choices.list.map(c => `<button data-choice="${esc(c)}" class="${c === sel.choice ? 'on' : ''}">${esc(c)}</button>`).join('')}</div></div>` : ''}
          ${p.sizes ? `<div class="opt"><span>Length</span><div class="opt-row">${p.sizes.map(c => `<button data-size="${esc(c)}" class="${c === sel.size ? 'on' : ''}">${esc(c)}</button>`).join('')}</div><a class="size-help" href="${waLink(`Hi, I need help choosing a size for the ${p.name}.`)}" target="_blank" rel="noopener">Not sure of your size? Ask us on WhatsApp</a></div>` : ''}
          <div class="pd-buy">
            <div class="qty"><button data-q="-1" aria-label="Less">−</button><span>${sel.qty}</span><button data-q="1" aria-label="More">+</button></div>
            <button class="btn btn-dark" data-add>Add to bag · ${inr(o.price * sel.qty)}</button>
          </div>
          ${pairHtml(p)}
          <div class="ship-check">
            <label for="shipPin">Check delivery date</label>
            <div class="ship-row"><input id="shipPin" inputmode="numeric" maxlength="6" placeholder="Enter pincode" value="${esc(sel.pin || '')}" autocomplete="postal-code"><button type="button" data-shipcheck>Check</button></div>
            <p class="ship-msg" aria-live="polite">${pinMsg || `Dispatched in ${S.dispatchDays} · Free delivery above ${inr(S.freeShippingAbove)}`}</p>
          </div>
          <p class="pd-note">Prepaid order — pay by UPI, card or net banking at checkout.</p>
          <p class="ask">Questions about this? <a href="${waLink(`Hi, I have a question about ${p.name}.`)}" target="_blank" rel="noopener">Ask us on WhatsApp</a> — we reply within the day.</p>
          ${inline ? detailsHtml(p) + shareHtml(p) : `<a class="pd-full" href="${purl(p.id)}">View full details →</a>`}
        </div>
      </div>`;
  }
  function detailsHtml(p) {
    const has = c => p.cats.includes(c), rows = [];
    if (has('abayas')) {
      rows.push(['Size guide', `<p>Abaya sizes are the length from shoulder to ankle. As a general guide:</p>
        <table class="size-table"><tr><th>Length</th><th>Your height</th></tr><tr><td>52"</td><td>4'11" – 5'1"</td></tr><tr><td>54"</td><td>5'1" – 5'3"</td></tr><tr><td>56"</td><td>5'3" – 5'5"</td></tr><tr><td>58"</td><td>5'5" – 5'8"</td></tr></table>
        <p>Between sizes, or wearing heels? <a href="${waLink(`Hi, please help me choose the length for the ${p.name}. My height is: `)}" target="_blank" rel="noopener">Send us your height on WhatsApp</a>.</p>`]);
      rows.push(['Fabric & fit', `<p>${esc(p.sub)}. ${esc(p.desc)}</p><p>Want a closer look at the fabric? Ask us for a video on WhatsApp.</p>`]);
    }
    if (has('hijabs')) rows.push(['Shades & fabric', `<p>${esc(p.desc)}</p><p>Tell us your preferred shades on WhatsApp after you pay and we’ll pack those.</p>`]);
    if (has('perfumes')) rows.push(['About this perfume', `<p>${esc(p.desc)}</p><p><b>Type:</b> Eau de parfum spray · blended at our Kareli studio with IFRA-certified oils.</p><p><b>How to wear:</b> spray on pulse points and clothes. For longer wear, put an attar on first and spray over it.</p><p class="quote">“Their perfumes easily stay for 6–8 hours on skin and 12+ hours on clothes.” — Haider, customer</p>`]);
    if (has('attars') && !has('perfumes')) rows.push(['About this attar', `<p>${esc(p.desc)}</p><p><b>Type:</b> pure perfume oil, alcohol-free.</p><p><b>How to wear:</b> one small dab on each wrist, behind the ears and on the collar. Layer under a Zayrah perfume to make it last longer.</p>`]);
    if (has('bakhoor')) rows.push(['How to use', `<p>${esc(p.desc)}</p><p>Place a piece of bakhoor on a heated coal in the burner and let the smoke drift through the room and over your clothes. Never leave a lit burner unattended.</p>`]);
    rows.push(['Delivery & exchange', `<p>Packed by hand and dispatched in ${S.dispatchDays}. Delivered across India with tracking on WhatsApp. Free delivery above ${inr(S.freeShippingAbove)}.</p><p>${has('abayas') || has('hijabs') ? `Unused items with tags can be exchanged within ${S.exchangeDays} days. ` : 'Fragrances can’t be returned once opened. '}Damaged or wrong items are always replaced. <a href="#policy-refund">Full policy</a></p>`]);
    return `<div class="pd-details">${rows.map(([t, b], i) => `<details ${i === 0 ? 'open' : ''}><summary>${t}</summary><div>${b}</div></details>`).join('')}</div>`;
  }
  function shareHtml(p) {
    const url = location.href.split('#')[0];
    return `<div class="share"><span>Share</span>
      <a href="https://wa.me/?text=${encodeURIComponent(p.name + ' — ' + url)}" target="_blank" rel="noopener">WhatsApp</a>
      <button type="button" data-copy="${esc(url)}">Copy link</button>
      ${navigator.share ? '<button type="button" data-share>More…</button>' : ''}</div>`;
  }
  function perksFor(p) {
    const k = [];
    if (p.cats.includes('attars')) k.push(['', 'Alcohol-free oil']);
    if (p.cats.includes('perfumes') || p.cats.includes('attars')) k.push(['', 'IFRA-certified oils']);
    if (p.cats.includes('abayas')) k.push(['', 'Dubai import']);
    if (p.cats.includes('hijabs') || p.cats.includes('abayas')) k.push(['', `${S.exchangeDays}-day exchange`]);
    if (p.cats.includes('bakhoor')) k.push(['', 'Fills the room']);
    k.push(['', 'Gift-ready packing'], ['', 'Packed in Prayagraj'], ['', 'Secure prepaid']);
    return k.slice(0, 4);
  }
  function pairHtml(p) {
    const list = (p.pair || []).map(byId).filter(x => x && !x.sizes);
    if (!list.length) return '';
    return `<div class="pair"><span>Pair it with</span>${list.map(x => `<label><input type="checkbox" data-pair="${x.id}" ${sel.pairs[x.id] !== undefined ? 'checked' : ''}><img src="${x.img}" alt=""><span>${esc(x.name)}<small>${esc(x.options[0].label)}${x.choices ? ' · ' + `<select data-pchoice="${x.id}" onclick="event.stopPropagation()">${x.choices.list.map(c => `<option ${sel.pairs[x.id] === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}</small></span><b>${inr(x.options[0].price)}</b></label>`).join('')}</div>`;
  }
  function checkShip() {
    const inp = $('#shipPin', sheet), v = (inp.value || '').replace(/[^0-9]/g, '');
    sel.pin = v;
    if (!/^[1-9][0-9]{5}$/.test(v)) { pinMsg = 'Please enter a valid 6-digit pincode.'; return drawProduct(); }
    const est = deliveryEstimate(v, sel.id === 'bespoke');
    pinMsg = est ? `<b>Get it by ${est.from} – ${est.to}</b> · ${est.region}${v.startsWith('211') ? ' · or collect from our Kareli studio' : ''}` : 'We deliver here — our team will confirm the date on WhatsApp.';
    drawProduct();
  }
  sheet.addEventListener('keydown', e => { if (e.target.id === 'shipPin' && e.key === 'Enter') { e.preventDefault(); checkShip(); } });
  sheet.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.pair) { const x = byId(t.dataset.pair); if (t.checked) sel.pairs[x.id] = x.choices ? $(`[data-pchoice="${x.id}"]`, sheet).value : ''; else delete sel.pairs[x.id]; }
    if (t.dataset.pchoice && sel.pairs[t.dataset.pchoice] !== undefined) sel.pairs[t.dataset.pchoice] = t.value;
  });
  sheet.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.img) sel.img = b.dataset.img;
    else if (b.dataset.opt) sel.opt = +b.dataset.opt;
    else if (b.dataset.choice) sel.choice = b.dataset.choice;
    else if (b.dataset.size) sel.size = b.dataset.size;
    else if (b.dataset.q) sel.qty = Math.max(1, Math.min(10, sel.qty + +b.dataset.q));
    else if (b.hasAttribute('data-add')) return addToCart();
    else if (b.hasAttribute('data-shipcheck')) return checkShip();
    else if (b.dataset.copy) { navigator.clipboard && navigator.clipboard.writeText(b.dataset.copy); return toast('Link copied'); }
    else if (b.hasAttribute('data-share')) { navigator.share({ title: byId(sel.id).name, url: location.href.split('#')[0] }).catch(() => {}); return; }
    else return;
    drawProduct();
  });
  function addToCart() {
    const p = byId(sel.id);
    if (p.choices && !sel.choice) return toast(`Please choose a ${p.choices.label.toLowerCase()}`);
    if (p.sizes && !sel.size) return toast('Please choose a length');
    addLine({ id: sel.id, opt: sel.opt, choice: sel.choice || '', size: sel.size || '', qty: sel.qty }, true);
    Object.entries(sel.pairs).forEach(([id, choice]) => addLine({ id, opt: 0, choice, size: '', qty: 1 }, true));
    saveCart();
    showCart();
    const bb = $('.bag-btn'); bb.classList.remove('bump'); void bb.offsetWidth; bb.classList.add('bump');
  }

  function addLine(l, quiet) {
    const key = [l.id, l.opt, l.choice, l.size].join('|');
    const hit = cart.find(x => x.key === key);
    if (hit) hit.qty = Math.min(10, hit.qty + l.qty); else cart.push({ key, ...l });
    if (!quiet) { saveCart(); const bb = $('.bag-btn'); bb.classList.remove('bump'); void bb.offsetWidth; bb.classList.add('bump'); }
  }

  if (PDP && byId(PDP)) {
    const p = byId(PDP);
    sel = { id: PDP, opt: 0, choice: p.choices ? null : undefined, size: p.sizes ? null : undefined, qty: 1, img: p.img, pairs: {} };
    drawProduct();
    const rel = $('#related');
    if (rel) {
      const pool = [...(p.pair || []).map(byId), ...P.filter(x => x.id !== p.id && !x.hidden && x.cats.some(c => p.cats.includes(c)))].filter((x, i, a) => x && !x.hidden && x.id !== p.id && a.indexOf(x) === i).slice(0, 4);
      rel.innerHTML = pool.map(cardHtml).join('');
    }
  }

  /* ---------- cart ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('tnf-cart') || '[]').filter(l => byId(l.id) && byId(l.id).options[l.opt]); } catch { cart = []; }
  const lineInfo = l => { const p = byId(l.id), o = p.options[l.opt]; return { p, o, label: [o.label, l.choice, l.size].filter(Boolean).join(' · '), total: o.price * l.qty }; };
  const totals = () => {
    const sub = cart.reduce((s, l) => s + lineInfo(l).total, 0);
    const bl = cart.filter(l => inBundle(byId(l.id)));
    const bUnits = bl.reduce((s, l) => s + l.qty, 0);
    const disc = S.bundle && bUnits >= S.bundle.min ? Math.round(bl.reduce((s, l) => s + lineInfo(l).total, 0) * S.bundle.percent / 100) : 0;
    const after = sub - disc;
    const ship = sub === 0 || after >= S.freeShippingAbove ? 0 : S.shippingFee;
    return { sub, disc, bUnits, ship, total: after + ship, count: cart.reduce((s, l) => s + l.qty, 0) };
  };
  function saveCart() {
    localStorage.setItem('tnf-cart', JSON.stringify(cart));
    const tt = totals();
    $$('[data-count]').forEach(e => e.textContent = tt.count);
    $$('[data-mtotal]').forEach(e => e.textContent = inr(tt.total));
    $('#mbar').hidden = !tt.count;
  }
  saveCart();
  const lineHtml = (l, i, edit) => {
    const { p, label, total } = lineInfo(l);
    return `<div class="line"><img src="${p.img}" alt=""><div><h4>${esc(p.name)}</h4><small>${esc(label)}</small>
      ${edit ? `<div class="qty"><button data-lq="${i}|-1" aria-label="Less">−</button><span>${l.qty}</span><button data-lq="${i}|1" aria-label="More">+</button></div><button class="rm" data-rm="${i}">Remove</button>` : `<small>Qty ${l.qty}</small>`}
      </div><div class="line-price">${inr(total)}</div></div>`;
  };
  function drawCart() {
    const t = totals();
    const left = S.freeShippingAbove - (t.sub - t.disc);
    const inCart = new Set(cart.map(l => l.id));
    const ups = P.filter(p => !p.hidden && !inCart.has(p.id) && isSimple(p)).sort((a, b) => Math.abs(minPrice(a) - Math.max(left, 500)) - Math.abs(minPrice(b) - Math.max(left, 500))).slice(0, 4);
    const bundleMsg = !S.bundle ? '' : t.disc ? `<div class="offer-line">${esc(S.bundle.label)} applied — you save ${inr(t.disc)}</div>` : t.bUnits ? `<div class="offer-line">Add ${S.bundle.min - t.bUnits} more fragrance to get ${S.bundle.percent}% off</div>` : '';
    $('#cartItems').innerHTML = cart.length ? cart.map((l, i) => lineHtml(l, i, true)).join('') + (ups.length ? `<div class="upsell"><span>Often added</span><div class="upsell-row">${ups.map(p => `<button data-qadd="${p.id}"><img src="${p.img}" alt=""><b>${esc(p.name)}</b>${inr(minPrice(p))} · <u>Add</u></button>`).join('')}</div></div>` : '')
      : `<div class="empty"><h4>Your bag awaits</h4><p>Start with the Discovery Set if you're new to Zayrah.</p><button class="btn btn-dark" data-quick="discovery-set" style="margin-top:18px">See the Discovery Set</button></div>`;
    $('#cartFoot').innerHTML = cart.length ? `
      ${bundleMsg}
      <div class="freebar">${left > 0 ? `Add ${inr(left)} for complimentary delivery` : 'Complimentary delivery unlocked'}<i style="--p:${Math.min(100, t.sub / S.freeShippingAbove * 100)}%"></i></div>
      <div class="sum"><span>Subtotal</span><span>${inr(t.sub)}</span></div>
      ${t.disc ? `<div class="sum disc"><span>Bundle discount</span><span>−${inr(t.disc)}</span></div>` : ''}
      <div class="sum"><span>Delivery</span><span>${t.ship ? inr(t.ship) : 'Free'}</span></div>
      <div class="sum total"><span>Total</span><span>${inr(t.total)}</span></div>
      <button class="btn btn-dark" data-checkout>Checkout · pay online</button>
      <div class="secure">Secure online payment — no cash on delivery</div>${PAYLOGOS}` : '';
    $('#cartFoot').hidden = !cart.length;
  }
  function showCart() { drawCart(); open($('#cart')); }
  $('#cart').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.lq) { const [i, d] = b.dataset.lq.split('|').map(Number); cart[i].qty = Math.max(1, Math.min(10, cart[i].qty + d)); }
    else if (b.dataset.rm) cart.splice(+b.dataset.rm, 1);
    else if (b.hasAttribute('data-checkout')) return showCheckout();
    else if (b.dataset.qadd) { setTimeout(drawCart); return; }
    else return;
    saveCart(); drawCart();
  });

  window.TNF = { addLine, saveCart, showCart, inr, waLink };

  /* ---------- checkout ---------- */
  const STATES = ['Andaman & Nicobar', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra & Nagar Haveli and Daman & Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
  const co = $('#checkout');
  const saved = JSON.parse(localStorage.getItem('tnf-addr') || '{}');
  const field = (id, label, type = 'text', extra = '', err = 'Required') =>
    `<div class="field" data-f="${id}"><label for="f-${id}">${label}</label><input id="f-${id}" name="${id}" type="${type}" value="${esc(saved[id] || '')}" ${extra}><div class="err">${err}</div></div>`;
  function showCheckout() {
    if (!cart.length) return;
    const t = totals();
    co.innerHTML = `
      <button class="x" data-close aria-label="Close">×</button>
      <div class="co">
        <form class="co-form" novalidate>
          <h2>Checkout</h2>
          <div class="prepaid"><span></span><div><b>We accept online payment only.</b> Pay by UPI, debit/credit card, net banking or wallet on the next screen. Cash on delivery is not available.</div></div>
          <div class="row2">${field('name', 'Full name', 'text', 'autocomplete="name"')}${field('phone', 'Mobile number (WhatsApp)', 'tel', 'inputmode="numeric" maxlength="10" autocomplete="tel-national"', 'Enter a 10-digit mobile number')}</div>
          ${field('email', 'Email (for payment receipt)', 'email', 'autocomplete="email"', 'Enter a valid email')}
          <div class="field" data-f="address"><label for="f-address">House / flat, street, area</label><textarea id="f-address" name="address" rows="2" autocomplete="street-address">${esc(saved.address || '')}</textarea><div class="err">Required</div></div>
          <div class="row3">${field('pin', 'Pincode', 'text', 'inputmode="numeric" maxlength="6" autocomplete="postal-code"', '6-digit pincode')}${field('city', 'City', 'text', 'autocomplete="address-level2"')}
            <div class="field" data-f="state"><label for="f-state">State</label><select id="f-state" name="state"><option value="">Select</option>${STATES.map(s => `<option ${saved.state === s ? 'selected' : ''}>${s}</option>`).join('')}</select><div class="err">Required</div></div>
            </div>
          <div class="field"><label for="f-note">Note for us (optional)</label><input id="f-note" name="note" placeholder="Gift message, preferred hijab colours…"></div>
          <button class="btn btn-dark pay-btn" type="submit">Pay ${inr(t.total)} securely</button>
          ${S.razorpayKeyId ? '' : '<div class="demo"><b>Demo mode:</b> the payment gateway is not connected yet, so no money will be taken. Add the Razorpay key in config.js to go live.</div>'}
          ${PAYLOGOS}
          <div class="secure">Payments processed by Razorpay · 256-bit encrypted</div>
        </form>
        <div class="co-sum">
          <h3>Order summary</h3>
          ${cart.map((l, i) => lineHtml(l, i, false)).join('')}
          <div style="margin-top:14px">
            <div class="sum"><span>Subtotal</span><span>${inr(t.sub)}</span></div>
            ${t.disc ? `<div class="sum disc"><span>Bundle discount</span><span>−${inr(t.disc)}</span></div>` : ''}
            <div class="sum"><span>Delivery</span><span>${t.ship ? inr(t.ship) : 'Free'}</span></div>
            <div class="sum total"><span>To pay</span><span>${inr(t.total)}</span></div>
          </div>
          <p class="pd-note">By paying you agree to our <a href="#policy-terms">terms</a>, <a href="#policy-shipping">shipping</a> and <a href="#policy-refund">exchange policy</a>.</p>
        </div>
      </div>`;
    open(co);
    $('form', co).addEventListener('submit', onPay);
    $$('input,textarea,select', co).forEach(i => i.addEventListener('input', () => i.closest('.field')?.classList.remove('bad')));
    // Auto-fill city and state from the Indian pincode (India Post public data)
    const pin = $('#f-pin', co);
    pin.addEventListener('input', async () => {
      const v = pin.value.replace(/[^0-9]/g, ''); pin.value = v;
      if (!/^[1-9][0-9]{5}$/.test(v)) return;
      try {
        const r = await (await fetch('https://api.postalpincode.in/pincode/' + v)).json();
        const po = r && r[0] && r[0].Status === 'Success' && r[0].PostOffice && r[0].PostOffice[0];
        if (!po) return;
        const city = $('#f-city', co), st = $('#f-state', co);
        if (!city.value) city.value = po.District;
        const opt = [...st.options].find(o => o.value.toLowerCase() === String(po.State).toLowerCase());
        if (opt && !st.value) st.value = opt.value;
        pin.closest('.field').querySelector('label').textContent = 'Pincode · ' + po.District + ', ' + po.State;
      } catch (e) { /* offline or blocked: the customer types city and state */ }
    });
  }
  function readForm(f) {
    const d = Object.fromEntries(new FormData(f).entries());
    Object.keys(d).forEach(k => d[k] = d[k].trim());
    const bad = [];
    if (d.name.length < 2) bad.push('name');
    if (!/^[6-9]\d{9}$/.test(d.phone.replace(/\D/g, '').slice(-10))) bad.push('phone'); else d.phone = d.phone.replace(/\D/g, '').slice(-10);
    if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) bad.push('email');
    if (d.address.length < 6) bad.push('address');
    if (!d.city) bad.push('city');
    if (!d.state) bad.push('state');
    if (!/^[1-9]\d{5}$/.test(d.pin)) bad.push('pin');
    $$('.field', f).forEach(x => x.classList.toggle('bad', bad.includes(x.dataset.f)));
    if (bad.length) { $(`[data-f="${bad[0]}"] input, [data-f="${bad[0]}"] textarea, [data-f="${bad[0]}"] select`, f).focus(); return null; }
    return d;
  }
  const loadRzp = () => new Promise((res, rej) => {
    if (window.Razorpay) return res();
    const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = res; s.onerror = () => rej(new Error('Could not load Razorpay')); document.head.appendChild(s);
  });
  const newOrderId = () => { const d = new Date(); return `TNF-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; };

  async function onPay(e) {
    e.preventDefault();
    const d = readForm(e.target); if (!d) return;
    localStorage.setItem('tnf-addr', JSON.stringify({ name: d.name, phone: d.phone, email: d.email, address: d.address, city: d.city, state: d.state, pin: d.pin }));
    const t = totals(), orderId = newOrderId();
    const items = cart.map(l => { const i = lineInfo(l); return `${i.p.name} (${i.label}) x${l.qty}`; });
    const btn = $('.pay-btn', co); btn.disabled = true; btn.textContent = 'Opening secure payment…';
    const reset = () => { btn.disabled = false; btn.textContent = `Pay ${inr(t.total)} securely`; };

    if (!S.razorpayKeyId) { // demo mode
      setTimeout(() => success({ orderId, paymentId: 'DEMO-' + Date.now().toString(36).toUpperCase(), d, t, items }), 900);
      return;
    }
    try {
      await loadRzp();
      let rzpOrder = null;
      if (S.createOrderUrl) {
        const r = await fetch(S.createOrderUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ receipt: orderId, cart }) });
        if (!r.ok) throw new Error('Could not start payment');
        rzpOrder = await r.json();
      }
      const rzp = new window.Razorpay({
        key: S.razorpayKeyId,
        amount: rzpOrder ? rzpOrder.amount : t.total * 100,
        currency: 'INR',
        order_id: rzpOrder ? rzpOrder.id : undefined,
        name: 'Threads N Fragrances',
        description: `Order ${orderId}`,
        image: new URL('img/logo-tnf.webp', location.href).href,
        prefill: { name: d.name, contact: '+91' + d.phone, email: d.email || undefined },
        notes: { order: orderId, ship_to: `${d.address}, ${d.city}, ${d.state} ${d.pin}`.slice(0, 250), items: items.join('; ').slice(0, 250) },
        theme: { color: '#16100d' },
        handler: resp => success({ orderId, paymentId: resp.razorpay_payment_id, d, t, items }),
        modal: { ondismiss: () => { reset(); toast('Payment cancelled — your bag is saved'); } }
      });
      rzp.on('payment.failed', r => { reset(); toast('Payment failed: ' + (r.error && r.error.description || 'please try again')); });
      rzp.open();
    } catch (err) {
      reset(); toast(err.message + ' — please try again or WhatsApp us');
    }
  }

  function success({ orderId, paymentId, d, t, items }) {
    const msg = [
      `*New paid order ${orderId}*`,
      `Payment ID: ${paymentId}`,
      `Amount paid: ${inr(t.total)}${t.disc ? ` (bundle discount ${inr(t.disc)})` : ''}`,
      '', ...items.map(i => '• ' + i), '',
      `Name: ${d.name}`, `Phone: ${d.phone}`,
      `Ship to: ${d.address}, ${d.city}, ${d.state} - ${d.pin}`,
      d.note ? `Note: ${d.note}` : ''
    ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
    const orders = JSON.parse(localStorage.getItem('tnf-orders') || '[]');
    orders.push({ orderId, paymentId, total: t.total, items, at: new Date().toISOString() });
    localStorage.setItem('tnf-orders', JSON.stringify(orders.slice(-20)));
    cart = []; saveCart();
    co.innerHTML = `
      <button class="x" data-close aria-label="Close">×</button>
      <div class="done">
        <div class="tick">✦</div>
        <h2>Payment received</h2>
        <p>Thank you, ${esc(d.name.split(' ')[0])}. Your order is confirmed.</p>
        <div class="oid">${orderId}</div>
        <p>Payment ID ${esc(paymentId)} · ${inr(t.total)} paid</p>
        <p>Tap below to send your order to us on WhatsApp — we'll confirm sizes or scents and share tracking once it ships.</p>
        <a class="btn btn-dark" href="${waLink(msg)}" target="_blank" rel="noopener">Send order on WhatsApp</a>
      </div>`;
  }

  /* ---------- policies ---------- */
  const todo = s => `<span class="todo">${s}</span>`;
  const POLICIES = {
    shipping: ['Shipping policy', `
      <p>We ship across India from our studio in Kareli, Prayagraj.</p>
      <h3>Dispatch & delivery</h3>
      <ul><li>Orders are packed and handed to the courier within ${S.dispatchDays} of payment.</li>
      <li>Most addresses receive orders in ${S.deliveryDays}. Remote areas may take longer.</li>
      <li>Tracking details are sent on WhatsApp and email once the parcel ships.</li></ul>
      <h3>Charges</h3>
      <p>Delivery is free on orders of ${inr(S.freeShippingAbove)} and above. Below that, a flat ${inr(S.shippingFee)} is charged and shown before you pay.</p>
      <h3>Payment</h3>
      <p>All orders are prepaid online. We do not offer cash on delivery.</p>
      <h3>Local pickup</h3>
      <p>Customers in Prayagraj can choose to collect from the studio — mention it in the order note.</p>`],
    refund: ['Exchange & refund policy', `
      <h3>Abayas & hijabs</h3>
      <p>Unused items with original tags can be exchanged for another size or design within ${S.exchangeDays} days of delivery. Message us on WhatsApp with your order number to start an exchange.</p>
      <h3>Perfumes, attars & bakhoor</h3>
      <p>For hygiene reasons, fragrances and bakhoor cannot be returned once the seal or box is opened.</p>
      <h3>Damaged, leaking or wrong items</h3>
      <p>Send us an unboxing photo or video within 48 hours of delivery and we will replace the item free of charge, or refund it in full.</p>
      <h3>Refunds</h3>
      <p>Approved refunds go back to the original payment method (UPI, card or bank) within 5–7 working days.</p>
      <h3>Cancellations</h3>
      <p>Orders can be cancelled for a full refund until they are dispatched.</p>`],
    terms: ['Terms & conditions', `
      <p>This website is operated by Threads N Fragrances, ${esc(S.address)}. By placing an order you agree to these terms.</p>
      <ul><li>Prices are in Indian Rupees and include applicable taxes unless stated.</li>
      <li>All orders must be paid online at checkout. An order is confirmed only after successful payment.</li>
      <li>Product photos are of our real stock; colours can vary slightly between screens.</li>
      <li>Zayrah "inspired" fragrances are our own compositions. They are not the original products of any designer brand, and brand names are used only to describe the scent style.</li>
      <li>We may cancel and fully refund an order if an item is out of stock or a pricing error occurs.</li>
      <li>These terms are governed by the laws of India; courts in Prayagraj have jurisdiction.</li></ul>`],
    privacy: ['Privacy policy', `
      <p>We collect only what we need to deliver your order: name, phone, email and delivery address.</p>
      <ul><li>Your details are used to process, ship and support your order, and are shared only with our courier partner and payment gateway (Razorpay).</li>
      <li>We never see or store your card, UPI PIN or bank login — payments are handled entirely by Razorpay.</li>
      <li>We don't sell your data. We may message you on WhatsApp about your order.</li>
      <li>To have your data deleted, write to us on WhatsApp at ${S.phoneDisplay}.</li></ul>`],
    contact: ['Contact us', `
      <p><b>Threads N Fragrances & Zayrah Fragrances</b><br>${esc(S.address)}</p>
      <p>Phone / WhatsApp: <a href="tel:+${S.whatsapp}">${S.phoneDisplay}</a></p>
      <p>Email: ${S.email ? `<a href="mailto:${S.email}">${S.email}</a>` : todo('add email in config.js')}</p>
      <p>Studio hours: ${S.hours.map(h => h.join(': ')).join(' · ')}</p>`]
  };
  const pol = $('#policy');
  function showPolicy(k) {
    const p = POLICIES[k]; if (!p) return;
    pol.innerHTML = `<button class="x" data-close aria-label="Close">×</button><div class="policy-body"><h2>${p[0]}</h2>${p[1]}<p style="margin-top:24px;font-size:13px">Last updated ${new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p></div>`;
    open(pol);
  }
  const route = () => { const m = location.hash.match(/^#policy-(\w+)/); if (m) showPolicy(m[1]); };
  window.addEventListener('hashchange', route); route();

  /* ---------- toast ---------- */
  let tt;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2800); }
})();
