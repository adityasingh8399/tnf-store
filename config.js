/* Store settings — the only file the shop owner needs to edit besides products.js */
window.STORE = {
  name: 'Threads N Fragrances',
  whatsapp: '917420089439',            // orders are confirmed on this number
  phoneDisplay: '+91 74200 89439',
  email: '',                           // TODO: client's order email (shown in Contact policy)
  address: 'Shop No. 3, Lower Ground, Khyber Apartments, near Softy Corner Cafe, GTB Nagar, Kareli, Prayagraj, Uttar Pradesh 211016',
  mapsUrl: 'https://maps.google.com/?q=Threads+N+Fragrances+Zayrah+Fragrances+Kareli+Prayagraj',
  reviewsUrl: 'https://www.google.com/search?q=Threads+N+Fragrances+%26+Zayrah+Fragrances+Prayagraj+reviews',
  instagramThreads: 'https://www.instagram.com/threadsnfragrances/',
  instagramZayrah: 'https://www.instagram.com/zayrahfragrances/',
  hours: [['Tuesday – Sunday', '11:30 AM – 9:30 PM'], ['Monday', 'Closed']], // TODO confirm closing time
  rating: 4.8,
  reviewCount: 90,

  // Shipping (TODO confirm with client)
  freeShippingAbove: 1499,
  shippingFee: 99,
  dispatchDays: '1–2 working days',
  deliveryDays: '3–7 working days',
  exchangeDays: 7,

  // Bundle offer (like "any 3 perfumes for ₹X" on big D2C sites). SAMPLE — confirm with client.
  // Set to null to switch off.
  bundle: { min: 2, percent: 10, cats: ['perfumes', 'attars'], label: 'Any 2 fragrances — 10% off' },

  // Rotating messages in the top bar
  offerBar: [
    '<b>Online payment only</b> — UPI · Cards · Net banking · Wallets',
    '<b>Any 2 fragrances: 10% off</b> — applied automatically in your bag',
    'Complimentary delivery above ₹1,499 · Dispatched in 1–2 working days'
  ],
  // shorter lines for phones (the bar is one line there)
  offerBarMobile: [
    '<b>Online payment only</b> — UPI · Cards · Wallets',
    '<b>Any 2 fragrances: 10% off</b> in your bag',
    '<b>Free delivery</b> above ₹1,499 · ships in 1–2 days'
  ],

  // Payments — ONLINE ONLY. Paste the Razorpay Key ID (rzp_live_...) to go live.
  // Leave empty to run the site in demo mode (no money is taken).
  razorpayKeyId: '',
  // Optional: URL of a server function that creates a Razorpay order and returns {id, amount}.
  // Recommended for full automation; see ANALYSIS.md section 5.
  createOrderUrl: ''
};
