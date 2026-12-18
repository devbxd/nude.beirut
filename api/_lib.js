// Shared helpers for the order functions (files starting with _ are not routes).
const crypto = require('crypto');

// SHA-256 of the admin password. Set ADMIN_PASSWORD_SHA256 in Vercel to change it.
const ADMIN_HASH = process.env.ADMIN_PASSWORD_SHA256 ||
  'e22849213f3544183f523b1b4f2a33c021262bb227876b2a527b4777456ffbb4';

const PRICE = 9;
const PRODUCTS = { green: 'Odor Eliminator Green', pink: 'Odor Eliminator Pink', blue: 'Odor Eliminator Blue' };
const STATUSES = ['new', 'accepted', 'refused'];

function isAdmin(req) {
  const given = String(req.headers['x-admin-key'] || '');
  if (!given) return false;
  const a = Buffer.from(crypto.createHash('sha256').update(given).digest('hex'));
  const b = Buffer.from(ADMIN_HASH);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function clean(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

module.exports = { crypto, PRICE, PRODUCTS, STATUSES, isAdmin, clean, body };
