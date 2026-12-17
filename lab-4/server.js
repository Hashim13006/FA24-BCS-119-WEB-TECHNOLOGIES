const express = require("express");
const app = express();
const PORT = 3000;

const products = [
  { id: 1, name: "Leather Wallet", price: 25 },
  { id: 2, name: "Wireless Mouse", price: 18 },
  { id: 3, name: "Mechanical Keyboard", price: 60 },
  { id: 4, name: "Desk Lamp", price: 22 },
  { id: 5, name: "Water Bottle", price: 10 }
];

// the one API route
app.get("/api/products", function (req, res) {
  res.status(200).json(products);
});

// serves the files inside the public folder (our HTML page)
app.use(express.static("public"));

app.listen(PORT, function () {
  console.log("Server running at http://localhost:" + PORT);
});