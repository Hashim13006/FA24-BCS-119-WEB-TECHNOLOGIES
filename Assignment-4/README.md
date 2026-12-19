# Assignment 4 — Etsy-Inspired E-commerce Site

Same reference site as Assignment 2: https://www.etsy.com/

## Technologies

- Frontend: HTML, CSS, Bootstrap, JavaScript
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: JWT, with passwords hashed using bcryptjs

## API Routes

- GET /api/products — list products
- GET /api/products/:id — get one product
- POST /api/auth/register — create an account
- POST /api/auth/login — log in and receive a token
- POST /api/orders — create an order (login required)

See `server/README.md` for setup. Orders are stored for demonstration
purposes. No payment is processed.