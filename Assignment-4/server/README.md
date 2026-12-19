# Server Setup

## Requirements

- Node.js and npm
- A running MongoDB server or MongoDB Atlas connection

## Setup

1. Run `npm install` inside this folder.
2. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
3. Run `node seed.js` to load the products into MongoDB.
4. Run `node server.js`.
5. Open http://localhost:5000

## Project Structure

- `server.js` — connects to MongoDB and starts the server
- `app.js` — middleware and route setup
- `models/` — Product, User and Order schemas
- `middleware/requireAuth.js` — checks the login token
- `routes/` — products, auth and orders
- `seed.js` — loads `products.json` into MongoDB