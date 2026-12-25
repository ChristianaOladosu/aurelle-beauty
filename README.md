# AURELLE

React storefront (Vite) with a Node/Express API and a SQLite database.

## Run it

You need Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 4000.

## Run it as one app (how you would host it)

```bash
npm install
npm run build
npm start
```

Open http://localhost:4000. Host it behind HTTPS: in production the sign-in cookie is only sent over HTTPS
(browsers make an exception for localhost).

Settings (environment variables): `PORT`, `DATABASE_FILE` (default `server/data/aurelle.db`).
The host must keep that file between restarts, or accounts and orders are lost.

## Your admin screen

1. Start the site and register your own account.
2. In a second terminal, in the project folder, run `npm run make-admin -- you@example.com`
3. Refresh the site and open `/admin` (or Account, then Store admin).

To remove access: `npm run make-admin -- you@example.com --remove`. Use a long password you use nowhere else.

**Orders:** change the status as you work. Payment is not automatic: mark "paid" only after you see the money.
Cancelling returns the items to stock and cannot be undone.

**Stock:** an empty box means stock is not counted. `0` shows "Sold out". Stock is counted down when an order is
placed, not when it is paid, so cancel orders that are never paid.

## Test

```bash
npm test
```

## Where things are

| Path | What it holds |
|---|---|
| `server/src/catalogue.js` | Products and prices. Edit, then restart. |
| `server/src/app.js` | API routes |
| `server/src/orders.js` | Order checks, prices and delivery fees |
| `server/src/db.js` | Database tables |
| `server/src/stock.js` | Stock counting |
| `client/src/pages/Admin.jsx` | Admin screens |
| `client/src/pages/` | Store, account and care pages |
| `client/src/match/` | Skin Analysis and Shade Finder |
| `client/src/content/care.js` | Customer care and policy wording |

Delivery fees are also shown from `client/src/pages/Checkout.jsx`; change both together.
Removing a product from the catalogue does not delete it from an existing database.

## API

| Method and path | Does |
|---|---|
| `GET /api/products`, `GET /api/products/:id` | Catalogue |
| `POST /api/auth/register`, `/login`, `/logout`, `GET /api/auth/me` | Accounts |
| `PUT /api/profile` | Personal details |
| `GET`, `POST /api/addresses`, `DELETE /api/addresses/:id` | Saved addresses |
| `GET`, `PUT`, `DELETE /api/preferences` | Saved beauty choices, with consent |
| `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:number` | Orders |
| `POST /api/newsletter` | Newsletter sign-up |
| `GET /api/admin/orders`, `PUT /api/admin/orders/:number/status` | Admin: orders |
| `GET`, `PUT /api/admin/stock` | Admin: stock |

## Before real customers

- Connect a payment provider (for example Paystack or Flutterwave). Orders are saved as "awaiting payment".
- Add email: order confirmation, password reset, email verification.
- Back up the database.
- Have the policy pages reviewed.
