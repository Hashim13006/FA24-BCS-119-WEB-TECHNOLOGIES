const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());

// Custom middleware: log each request.
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.use("/api/products", require("./routes/products"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));

// Unknown API routes return JSON.
app.use("/api", (req, res) => {
    res.status(404).json({ message: "API route not found." });
});

// Serve only the frontend folder.
app.use(express.static(path.join(__dirname, "../frontend")));

module.exports = app;
