// POST /api/order : a customer places an order. Stored as a private file in Vercel Blob.
const { put } = require('@vercel/blob');
const { crypto, PRICE, PRODUCTS, clean, body, readSettings } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }

  const b = body(req);
  const order = {
    first_name: clean(b.first_name, 60),
    last_name: clean(b.last_name, 60),
    phone: clean(b.phone, 30),
    email: clean(b.email, 120),
    address: clean(b.address, 300),
    lat: Number.isFinite(+b.lat) && b.lat !== null && b.lat !== '' ? +(+b.lat).toFixed(6) : null,
    lng: Number.isFinite(+b.lng) && b.lng !== null && b.lng !== '' ? +(+b.lng).toFixed(6) : null,
    acc: Number.isFinite(+b.acc) && b.acc !== null && b.acc !== '' ? Math.min(100000, Math.round(+b.acc)) : null
  };

  const items = [];
  const qty = b.qty && typeof b.qty === 'object' ? b.qty : {};
  Object.keys(PRODUCTS).forEach((k) => {
    const n = Math.floor(+qty[k] || 0);
    if (n > 0 && n <= 99) items.push({ key: k, product: PRODUCTS[k], qty: n, price: PRICE });
  });

  if (!order.first_name || !order.last_name || order.phone.replace(/\D/g, '').length < 7 ||
      !/^\S+@\S+\.\S+$/.test(order.email) || !order.address || !items.length) {
    return res.status(400).json({ error: 'invalid' });
  }

  const id = Date.now().toString(36) + '-' + crypto.randomBytes(8).toString('hex');
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const settings = await readSettings();
  const cans = items.reduce((s, i) => s + i.qty, 0);
  const delivery = cans >= 3 ? 0 : settings.delivery; // 3+ cans: free delivery
  const record = Object.assign({ id, created_at: new Date().toISOString(), status: 'new', items,
    subtotal, delivery, total: Math.round((subtotal + (delivery || 0)) * 100) / 100 }, order);

  try {
    await put('orders/' + id + '.json', JSON.stringify(record), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false
    });
  } catch (e) {
    console.error('order save failed', e && e.message);
    return res.status(503).json({ error: 'storage' });
  }
  return res.status(200).json({ ok: true, id });
};
