// GET  /api/orders            : list orders (admin only)
// POST /api/orders {id,status}: accept or refuse an order (admin only)
const { list, get, put } = require('@vercel/blob');
const { STATUSES, isAdmin, clean, body } = require('./_lib');

async function readOrder(pathname) {
  const r = await get(pathname, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isAdmin(req)) return res.status(401).json({ error: 'auth' });

  try {
    if (req.method === 'GET') {
      const blobs = [];
      let cursor;
      do {
        const page = await list({ prefix: 'orders/', limit: 1000, cursor });
        blobs.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor && blobs.length < 2000);
      const orders = (await Promise.all(blobs.map((b) => readOrder(b.pathname).catch(() => null)))).filter(Boolean);
      orders.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
      return res.status(200).json({ orders });
    }

    if (req.method === 'POST') {
      const b = body(req);
      const id = clean(b.id, 80);
      const status = clean(b.status, 20);
      if (!/^[a-z0-9-]+$/.test(id) || STATUSES.indexOf(status) < 0) return res.status(400).json({ error: 'invalid' });
      const pathname = 'orders/' + id + '.json';
      const order = await readOrder(pathname);
      if (!order) return res.status(404).json({ error: 'not found' });
      order.status = status;
      order.updated_at = new Date().toISOString();
      await put(pathname, JSON.stringify(order), {
        access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true
      });
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error('orders failed', e && e.message);
    return res.status(503).json({ error: 'storage' });
  }
};
