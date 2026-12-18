// GET  /api/settings              : public, the shop reads the delivery charge
// POST /api/settings {delivery}   : admin only, the owner sets it from the dashboard
const { isAdmin, body, readSettings, writeSettings } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    return res.status(200).json(await readSettings());
  }

  if (req.method === 'POST') {
    if (!isAdmin(req)) return res.status(401).json({ error: 'auth' });
    const raw = body(req).delivery;
    let delivery = null;
    if (raw !== null && raw !== '' && raw !== undefined) {
      delivery = Math.round(Number(raw) * 100) / 100;
      if (!Number.isFinite(delivery) || delivery < 0 || delivery > 1000) return res.status(400).json({ error: 'invalid' });
    }
    try {
      await writeSettings({ delivery, updated_at: new Date().toISOString() });
    } catch (e) {
      console.error('settings save failed', e && e.message);
      return res.status(503).json({ error: 'storage' });
    }
    return res.status(200).json({ delivery });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'method' });
};
