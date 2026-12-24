# Server: Etsy-Inspired E-commerce Backend

This is the backend for Assignment 4. It is built with Node.js, Express and MongoDB (Mongoose). It also serves the frontend, so no separate Live Server is needed.

## Requirements

- Node.js and npm
- A running MongoDB server (local MongoDB Community Server, or a MongoDB Atlas connection string)

## Setup

1. Open a terminal inside this `server` folder.
2. Install the packages:

   ```bash
   npm install
   ```

   If `package.json` does not exist yet, run this once instead:

   ```bash
   npm init -y
   npm install express mongoose bcryptjs jsonwebtoken dotenv
   ```

3. Copy `.env.example` to `.env` and fill in the values:

   ```text
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/etsy_assignment4
   JWT_SECRET=your_long_random_secret
   ```

   To generate a secret, run:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Make sure `products.json` (the product data from Assignment 3) is in this folder.
5. Load the products into MongoDB (run this once; running it again resets the products):

   ```bash
   node seed.js
   ```

6. Start the server:

   ```bash
   node server.js
   ```

7. Open http://localhost:5000 in a browser.

Run all commands from inside the `server` folder, because `.env` is read from the folder where the command is run.

## Project Structure

```text
server/
├── middleware/
│   ├── requireAuth.js
│   └── validateRequest.js
├── models/
│   ├── User.js
│   ├── Product.js
│   └── Order.js
├── routes/
│   ├── auth.js
│   ├── products.js
│   └── orders.js
├── app.js
├── server.js
├── seed.js
├── products.json
├── package.json
└── .env.example
```

`validateRequest.js` provides reusable validation for request bodies and query parameters. Route handlers still perform business-specific checks, such as verifying product IDs and order quantities.
