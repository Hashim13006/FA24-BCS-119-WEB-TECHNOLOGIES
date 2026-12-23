# Assignment 4 — Etsy-Inspired E-commerce Store

## Project structure

- `frontend/` contains the HTML pages, shared CSS, and browser JavaScript.
- `frontend/js/common.js` contains shared cart helpers, formatting, header authentication UI, and search placeholder behavior.
- `frontend/js/home.js` loads and renders homepage product sections.
- `frontend/js/product.js` loads the product detail page and handles adding it to the cart.
- `frontend/js/cart.js` renders the cart, handles quantity/removal, validates checkout, and submits orders.
- `frontend/auth.js` handles registration, login, forgot-password, and password-reset forms.
- `frontend/js/verify-email.js` verifies the email link.
- `server/` contains the Express API, MongoDB models, middleware, and routes.

## Install and run

1. Install Node.js and make sure MongoDB is running.
2. Open a terminal in `server/`.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Set `MONGO_URI` and a long random `JWT_SECRET`.
6. Run `npm start`.
7. Open `http://localhost:5000`.

Do not open the frontend with a separate Live Server. Express serves the frontend and API from the same origin.

## Email configuration

Registration now requires email verification. Forgot-password sends a time-limited reset link.

To send real emails, fill in these values in `server/.env`:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

`FRONTEND_URL` should be the address where the site is served, for example `http://localhost:5000`.

For local development only, if SMTP settings are not configured, the app prints the verification and reset links in the server terminal. This lets you test the flows without sending real email. Do not use this fallback in production.

## Authentication details

- Passwords are hashed with `bcryptjs`; plain-text passwords are never stored.
- JWT login tokens expire after two hours.
- Email-verification links expire after 24 hours.
- Password-reset links expire after 15 minutes.
- Order creation is protected by `requireAuth` and calculates totals from current MongoDB product prices.
- Logout clears the token and user name from browser local storage. Since JWTs are stateless, this client-side logout does not revoke a copied token before its expiry.

## API routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register and send email verification |
| GET | `/api/auth/verify-email?token=...` | Verify email |
| POST | `/api/auth/login` | Log in and receive JWT |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Set a new password |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/orders` | Create authenticated order |

## Important

- Never commit `.env`, SMTP credentials, or real secrets.
- If users were registered before email verification was added, their `emailVerified` field will default to `false`; they must register again or be marked verified manually in the development database.
- Orders are saved for demonstration purposes. No payment is processed.
