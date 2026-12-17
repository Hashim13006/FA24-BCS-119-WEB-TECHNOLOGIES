# Assignment 3 — Etsy-Inspired E-commerce Site

Same reference site as Assignment 2: [Etsy](https://www.etsy.com/).

## Features

- Product cards are loaded from `products.json` using the Fetch API.
- Products can be added to a JavaScript cart.
- The header shows the total number of items in the cart.
- The cart page allows quantity changes and item removal.
- Cart totals are calculated using JavaScript array methods.
- The checkout form validates name, email, phone, and address.
- The cart is saved in localStorage so it remains available between pages.

## Files

- `index.html` — homepage and product grids.
- `product.html` — necklace detail page.
- `cart.html` — cart and checkout form.
- `products.json` — product data.
- `script.js` — product loading, cart logic, and validation.
- `style.css` and `page.css` — page styling.

## How to Run

1. Open the `assignment-3` folder in VS Code.
2. Start a local server, such as the Live Server extension.
3. Open `index.html` through that server.

Bootstrap and Bootstrap Icons are loaded from a CDN, so an internet
connection is needed for those styles and icons.

Checkout is a demonstration only. No payment is processed and no order
information is sent to a server.
