/*
  PRODUCT CATALOGUE
  ⚠ ALL PRICES ARE PLACEHOLDERS — confirm every price with the client before going live.
  cats: perfumes | attars | bakhoor | abayas | hijabs | gifts
  choices: one pick list (e.g. scent or colour) — does not change price
  options: size / pack — each has its own price
  sizes: garment sizes (abayas)
*/
const ZAYRAH_SCENTS = ['Tobacco Rouge', 'Tygar', 'Leather Noir', 'Oud Al Shuyukh', 'Carpet of Madinah', 'Oud Sultani'];

window.PRODUCTS = [
  {
    id: 'bon-voyage', pair: ['oud-attar','discovery-set'], brand: 'Zayrah', cats: ['perfumes'], badge: 'House signature',
    name: 'Bon Voyage', sub: 'Eau de Parfum',
    img: 'img/bonvoyage-divine.webp', img2: 'img/bonvoyage-boxes.webp',
    desc: 'Zayrah’s signature — the bottle regulars ask for by name. Bold enough for an evening out, easy enough for every day.',
    options: [{ label: '50 ml', price: 1299 }, { label: '100 ml', price: 1999 }]
  },
  {
    id: 'divine-duo', pair: ['bon-voyage','oud-attar'], brand: 'Zayrah', cats: ['perfumes', 'attars'], badge: 'Layering duo',
    name: 'Divine Layering Duo', sub: 'EDP + matching attar',
    img: 'img/divine-duo.webp',
    desc: 'Divine is crisp and aquatic. Wear the attar underneath and the spray on top for freshness that lasts into the night.',
    options: [{ label: 'EDP + attar', price: 1599 }]
  },
  {
    id: 'fire-ice', pair: ['oud-attar','discovery-set'], brand: 'Zayrah', cats: ['perfumes'],
    name: 'Fire & Ice', sub: 'Eau de Parfum',
    img: 'img/fire-ice.webp',
    desc: 'Two moods from the Zayrah shelf: Fire runs warm and spicy, Ice runs cool and clean. Take one, or both.',
    choices: { label: 'Scent', list: ['Fire', 'Ice'] },
    options: [{ label: '50 ml', price: 1199 }, { label: 'Fire + Ice set', price: 2199 }]
  },
  {
    id: 'zayrah-50', pair: ['oud-attar','mabkhara-gold'], brand: 'Zayrah', cats: ['perfumes'],
    name: 'Zayrah Round 50 ml', sub: 'Choose your scent',
    img: 'img/signature-50.webp', img2: 'img/signature-compare.webp',
    desc: 'Our round glass flacon with the black sphere cap, filled with your pick from the studio’s most-loved blends.',
    choices: { label: 'Scent', list: ZAYRAH_SCENTS },
    options: [{ label: '50 ml', price: 1499 }]
  },
  {
    id: 'zayrah-100', pair: ['oud-attar','bakhoor-emerald'], brand: 'Zayrah', cats: ['perfumes'],
    name: 'Zayrah 100 ml', sub: 'Choose your scent',
    img: 'img/extrait-100.webp',
    desc: 'The full-size Zayrah bottle for the scent you already know you love.',
    choices: { label: 'Scent', list: ZAYRAH_SCENTS },
    options: [{ label: '100 ml', price: 2199 }]
  },
  {
    id: 'discovery-set', pair: ['oud-attar','attar-gift-box'], brand: 'Zayrah', cats: ['perfumes', 'gifts'], badge: 'Best first order',
    name: 'Perfume Discovery Set', sub: 'Pack of 6 × 8 ml',
    img: 'img/discovery-open.webp', img2: 'img/discovery-box.webp',
    desc: 'Six Zayrah perfumes in 8 ml sprays. Wear each for a day, then buy the full bottle of the one people compliment.',
    options: [{ label: '6 × 8 ml', price: 1499 }]
  },
  {
    id: 'oud-attar', pair: ['bon-voyage','mabkhara-gold'], brand: 'Zayrah', cats: ['attars'], badge: 'Alcohol-free',
    name: 'Oud Attars', sub: 'Pure perfume oil',
    img: 'img/attar-shelf.webp', img2: 'img/perfumer-pour.webp',
    desc: 'Concentrated, alcohol-free attar oils. One drop on the wrist and behind the ears is enough.',
    choices: { label: 'Attar', list: ['Dehnal Oud (AAA grade)', 'Oud Sultani', 'Oud Al Shuyukh', 'Carpet of Madinah'] },
    options: [{ label: '3 ml', price: 499 }, { label: '6 ml', price: 899 }, { label: '12 ml', price: 1599 }]
  },
  {
    id: 'crystal-attar', pair: ['bakhoor-emerald','hijab-box'], brand: 'Zayrah', cats: ['attars', 'gifts'],
    name: 'Crystal Decanter Attar', sub: 'Gift-ready bottle',
    img: 'img/attar-pour.webp', img2: 'img/attar-green.webp',
    desc: 'Your chosen attar in a faceted crystal decanter that stays on the dresser long after the oil is gone.',
    choices: { label: 'Attar', list: ['Dehnal Oud (AAA grade)', 'Oud Sultani', 'Carpet of Madinah'] },
    options: [{ label: '12 ml', price: 1899 }]
  },
  {
    id: 'attar-gift-box', pair: ['hijab-box','discovery-set'], brand: 'Zayrah', cats: ['attars', 'gifts'],
    name: 'Attar Gift Box', sub: 'Crystal bottle in presentation box',
    img: 'img/attar-giftbox.webp',
    desc: 'A crystal attar in the black Threads N Fragrances box. For Eid, nikah favours and corporate gifting — ask on WhatsApp for bulk prices.',
    options: [{ label: 'Single box', price: 1799 }, { label: 'Set of 3', price: 4699 }]
  },
  {
    id: 'bakhoor-emerald', pair: ['oud-attar','crystal-attar'], brand: 'Zayrah', cats: ['bakhoor', 'gifts'],
    name: 'Emerald Calligraphy Burner', sub: 'With bakhoor',
    img: 'img/bakhoor-emerald.webp',
    desc: 'Hand-glazed emerald and gold burner with Arabic calligraphy, packed with a box of bakhoor to start.',
    options: [{ label: 'Burner + bakhoor', price: 1899 }]
  },
  {
    id: 'mabkhara-gold', pair: ['oud-attar','bakhoor-emerald'], brand: 'Zayrah', cats: ['bakhoor', 'gifts'],
    name: 'Gold Mabkhara', sub: 'Bakhoor burner',
    img: 'img/mabkhara-gold.webp', img2: 'img/mabkhara-hand.webp',
    desc: 'The tall gold mabkhara from our counter. Fill the house with oud smoke before guests arrive.',
    options: [{ label: 'Burner', price: 1499 }, { label: 'Burner + bakhoor', price: 1799 }]
  },
  {
    id: 'abaya-lace', pair: ['hijab-floral','oud-attar'], brand: 'Threads', cats: ['abayas'], badge: 'Dubai import',
    name: 'Black Lace-Cuff Abaya', sub: 'Dubai nidha with lace panels',
    img: 'img/abaya-lace.webp',
    desc: 'Jet-black Dubai abaya with lace panels down the front and on the cuffs. Comes with a matching hijab.',
    sizes: ['52"', '54"', '56"', '58"'],
    options: [{ label: 'Abaya + hijab', price: 3999 }]
  },
  {
    id: 'abaya-printed', pair: ['hijabs-printed','oud-attar'], brand: 'Threads', cats: ['abayas'],
    name: 'Printed Open Abaya', sub: 'Everyday wear',
    img: 'img/abaya-printed.webp',
    desc: 'A light, open-front abaya with an all-over print. Throw it on over anything.',
    sizes: ['52"', '54"', '56"', '58"'],
    options: [{ label: 'Abaya', price: 2999 }]
  },
  {
    id: 'hijab-floral', pair: ['abaya-lace','hijabs-printed'], brand: 'Threads', cats: ['hijabs'],
    name: 'Floral Print Hijab', sub: 'Large, full-coverage drape',
    img: 'img/hijab-floral.webp',
    desc: 'Soft blush base with painted flowers. Generous size for full chest and shoulder coverage.',
    options: [{ label: 'Single', price: 799 }, { label: 'With underscarf + pins', price: 999 }]
  },
  {
    id: 'hijabs-printed', pair: ['hijab-floral','oud-attar'], brand: 'Threads', cats: ['hijabs'],
    name: 'Printed Satin Hijabs', sub: 'Assorted prints',
    img: 'img/hijabs-printed.webp', img2: 'img/customer-hijabs.webp',
    desc: 'Animal, stripe and floral prints in a soft satin finish. We pick an assorted mix — tell us your colours on WhatsApp after paying.',
    options: [{ label: 'Pack of 2', price: 1299 }, { label: 'Pack of 4', price: 2299 }]
  },
  {
    id: 'hijab-box', pair: ['oud-attar','attar-gift-box'], brand: 'Threads', cats: ['hijabs', 'gifts'], badge: 'Most gifted',
    name: 'Hijab Gift Box', sub: '3 shimmer hijabs',
    img: 'img/hijab-box.webp',
    desc: 'Three shimmer hijabs in the pink Threads N Fragrances keepsake box. Ready to hand over — no wrapping needed.',
    options: [{ label: '3 hijabs', price: 1799 }, { label: '3 hijabs + attar', price: 2099 }]
  },
  {
    id: 'hamper', pair: ['attar-gift-box','hijab-box'], brand: 'Threads', cats: ['gifts'],
    name: 'Eid & Nikah Hamper', sub: 'Hijabs, attar and more',
    img: 'img/hamper.webp',
    desc: 'A tulle-wrapped tray put together in the studio. Tell us the occasion on WhatsApp after paying and we’ll build it around them.',
    options: [{ label: 'Classic', price: 2499 }, { label: 'Grand', price: 3999 }]
  }
];
