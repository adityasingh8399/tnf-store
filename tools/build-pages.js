// Generates one real page per product (p/<id>/index.html), sitemap.xml and robots.txt.
// Run after editing products.js or index.html:  node tools/build-pages.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://adityasingh8399.github.io/tnf-store/'; // ← change to the client's domain at launch

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'products.js'), 'utf8'), ctx);
const PRODUCTS = ctx.window.PRODUCTS.filter(p => !p.hidden);
const tpl = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inr = n => '₹' + Number(n).toLocaleString('en-IN');
// pastel page colour per product, same family as the home page
const TINTS = ['#ffc4d6', '#ffe27a', '#bfe6ff', '#cdf5a8', '#ffc999', '#ddc9ff', '#b6f5e2', '#ffb8ae'];
const TINT = p => p.brand === 'Threads' ? ['#cfe9dc', '#f3d9e4', '#e8e0ff', '#ffe6c7'][PRODUCTS.filter(q => q.brand === 'Threads').indexOf(p) % 4] : TINTS[PRODUCTS.filter(q => q.brand === 'Zayrah').indexOf(p) % TINTS.length];
const CAT = { perfumes: 'Perfumes', attars: 'Attars', bakhoor: 'Bakhoor', abayas: 'Abayas', hijabs: 'Hijabs', gifts: 'Gifts' };

const headEnd = tpl.indexOf('</head>'), mainStart = tpl.indexOf('<main>'), mainEnd = tpl.indexOf('</main>') + '</main>'.length;
const head = tpl.slice(0, headEnd), bodyTop = tpl.slice(headEnd, mainStart), bodyBottom = tpl.slice(mainEnd);

// remove old generated pages
const pdir = path.join(ROOT, 'p');
if (fs.existsSync(pdir)) for (const d of fs.readdirSync(pdir)) if (!PRODUCTS.find(p => p.id === d)) fs.rmSync(path.join(pdir, d), { recursive: true });

for (const p of PRODUCTS) {
  const url = SITE + 'p/' + p.id + '/';
  const cat = p.cats[0], catName = CAT[cat] || 'Shop';
  const title = `${p.name} — ${p.sub} | Threads N Fragrances, Prayagraj`;
  const desc = `${p.desc} Shop online from Threads N Fragrances × Zayrah, Prayagraj. Secure online payment, delivered across India.`.slice(0, 300);
  const prices = p.options.map(o => o.price);
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Product', name: p.name, description: p.desc, image: SITE + p.img, sku: p.id, brand: { '@type': 'Brand', name: p.brand === 'Zayrah' ? 'Zayrah Fragrances' : 'Threads N Fragrances' },
        offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, availability: 'https://schema.org/InStock', url } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
        { '@type': 'ListItem', position: 2, name: catName, item: SITE + '?cat=' + cat + '#shop' },
        { '@type': 'ListItem', position: 3, name: p.name, item: url }] }]
  };
  let h = head
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.name + ' — Threads N Fragrances')}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${SITE + p.img}">\n<meta property="og:url" content="${url}">\n<meta property="og:type" content="product">\n<link rel="canonical" href="${url}">\n<link rel="preload" as="image" href="${p.img.replace(/^img\//, 'img/sm/')}">`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`)
    .replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<base href="../../">')
    .replace(/<link rel="preload" as="image" href="img\/scents\/[^"]+"[^>]*>\n?/g, '');
  const top = bodyTop
    .replace('<body>', `<body data-product="${p.id}" style="--pc:${TINT(p)}">`)
    .replace(/href="#shop" data-filter="(\w+)"/g, 'href="?cat=$1#shop" data-filter="$1"');
  const main = `<main class="pdp-main">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a><span>/</span><a href="?cat=${cat}#shop">${catName}</a><span>/</span><b>${esc(p.name)}</b></nav>
  <section class="pdp" id="pdp">
    <div class="pd"><div class="pd-media"><img src="${p.img}" alt="${esc(p.name)}"></div>
      <div class="pd-info"><h1>${esc(p.name)}</h1><div class="card-sub">${esc(p.sub)}</div><div class="pd-price">${p.options.length > 1 ? 'from ' : ''}${inr(Math.min(...prices))}</div><p class="pd-desc">${esc(p.desc)}</p></div></div>
  </section>
  <section class="related"><div class="sec-head"><div><p class="kicker">You may also like</p><h2>Pairs well <em>with this</em></h2></div><a class="link" href="./#shop">View all</a></div><div class="grid" id="related"></div></section>
</main>`;
  const bottom = bodyBottom.replace(/href="#shop" data-filter="(\w+)"/g, 'href="?cat=$1#shop" data-filter="$1"');
  fs.mkdirSync(path.join(pdir, p.id), { recursive: true });
  fs.writeFileSync(path.join(pdir, p.id, 'index.html'), h + top + main + bottom);
}

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>
${PRODUCTS.map(p => `  <url><loc>${SITE}p/${p.id}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`built ${PRODUCTS.length} product pages + sitemap.xml + robots.txt`);
