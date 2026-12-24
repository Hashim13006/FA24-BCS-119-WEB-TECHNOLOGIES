# Lab Final: Etsy-inspired shop with Express and MongoDB

**Name:** M. Hashim
**Roll number:** FA24-BCS-119
**Personal numbers:** N = 19, P = 12, S = 7, L = 3

Base project: `assignment-4` (allowed by instructor).

## How to run
Create a `.env` file in `final/` (see `.env.example`):

| Variable | Purpose |
|---|---|
| `PORT` | Server port (3000 if not set) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Signs user login tokens |
| `SESSION_SECRET` | Signs the admin session cookie |
| `ADMIN_PASSWORD` | Admin login password |
| `FRONTEND_URL` | Base URL for email links |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional, for real emails |

Then run:

```bash
npm install
npm run seed
npm start
```

Open http://localhost:3000. Seeding deletes existing products first.

## Routes
| Route | Description |
|---|---|
| `GET /` | Product list with search, category, sort and pages |
| `GET /products/:id` | Product details |
| `GET /index.html` | Redirects to `/` |
| `GET /admin/login` | Admin login form |
| `POST /admin/login` | Checks the password |
| `POST /admin/logout` | Ends the session |
| `GET /admin/products` | Product table |
| `GET /admin/products/new` | Add product form |
| `POST /admin/products` | Creates a product |
| `GET /admin/products/:id/edit` | Edit form |
| `POST /admin/products/:id` | Updates a product |
| `POST /admin/products/:id/delete` | Deletes a product |
| `/api/auth/*` | User account routes |
| `POST /api/orders` | Places an order |

## Files changed
**Added:** `app.js`, `routes/shop.js`, `routes/admin.js`, `middleware/requireAdmin.js`, `views/index.ejs`, `views/product.ejs`, `views/error.ejs`, `views/partials/header.ejs`, `views/partials/footer.ejs`, `views/partials/card.ejs`, `views/admin/login.ejs`, `views/admin/list.ejs`, `views/admin/form.ejs`, `public/js/shop.js`

**Changed:** `models/Product.js`, `models/Order.js`, `routes/auth.js`, `routes/orders.js`, `seed.js`, `products.json`, `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `README.md`, `public/auth.js`, `public/js/common.js`, `public/js/cart.js`, `public/cart.html`, `public/login.html`, `public/register.html`, `public/forgot-password.html`, `public/reset-password.html`, `public/verify-email.html`

**Moved:** `server/` to the root of `final/`, `Front-end/` to `public/`

**Removed:** `server.js`, `routes/products.js`, `index.html`, `product.html`, `js/home.js`, `js/product.js`

## AI tools used
Claude