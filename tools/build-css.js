// styles.css (readable source) → styles.min.css (unused rules removed + minified) for the live site.
const fs = require('fs'), path = require('path');
const { PurgeCSS } = require('purgecss');
const { transform } = require('lightningcss');
const ROOT = path.join(__dirname, '..').replace(/\\/g, '/');
const j = (...a) => path.posix.join(ROOT, ...a);

(async () => {
  const [res] = await new PurgeCSS().purge({
    content: [j('index.html'), j('p/*/index.html'), j('*.js')],
    css: [j('styles.css')],
    // classes added only at runtime
    safelist: { standard: ['in', 'on', 'show', 'open', 'closed', 'bad', 'fade', 'bump', 'is-on', 'rv-in', 'play', 'tilting', 'disc', 'total', 'small', 'noresults', 'quote', 'size-table'], greedy: [/^wa-/, /^pd/, /^ship/, /^share/, /^mnav/, /^paylogos/, /^opt/, /^pair/, /^line/, /^sum/, /^done/, /^policy/, /^field/, /^row[23]/, /^co-/, /^seg/, /^notes/, /^builder/, /^upsell/, /^offer/, /^freebar/, /^secure/, /^demo/, /^prepaid/, /^empty/, /^perks/, /^nudge/, /^ask/, /^thumbs/, /^qty/, /^rm/, /^x$/] },
    keyframes: true, fontFace: true, variables: false
  });
  const { code } = transform({ filename: 'styles.css', code: Buffer.from(res.css), minify: true });
  fs.writeFileSync(path.join(ROOT, 'styles.min.css'), code);
  const before = fs.statSync(path.join(ROOT, 'styles.css')).size;
  console.log(`styles.min.css: ${(before / 1024).toFixed(1)} KB → ${(code.length / 1024).toFixed(1)} KB`);
})();
