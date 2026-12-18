# JOM Solutions shop

Shop for DAX Odor Eliminator (600 ml, green, pink, blue, $9). Static pages on Vercel plus two small functions for orders.

- Pages: `index.html`, `products.html`, `cart.html` (checkout with GPS location), `contact.html`, `admin.html` (orders, accept / refuse).
- Orders are saved as private files in Vercel Blob by `api/order.js`. `admin.html` reads and updates them through `api/orders.js`, protected by a password (only its SHA-256 is in `api/_lib.js`; set `ADMIN_PASSWORD_SHA256` in Vercel to change it).
- One-time setup in Vercel: Project → Storage → Create → Blob (private) → connect it to this project, then redeploy. Until then, checkout offers to send the order on WhatsApp.
