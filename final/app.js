require("dotenv").config();
const path = require("path");
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const mongoose = require("mongoose");

for (const key of ["MONGO_URI", "JWT_SECRET", "SESSION_SECRET", "ADMIN_PASSWORD"]) {
  if (!process.env[key]) {
    console.error(`${key} is missing. Add it to .env`);
    process.exit(1);
  }
}

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { httpOnly: true } }));
app.use(flash());
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.showLogout = false;
  next();
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));
app.use("/admin", require("./routes/admin"));
app.use("/", require("./routes/shop"));

app.use((req, res) => {
  res.status(404).render("error", { title: "Not found", heading: "Page not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("error", { title: "Error", heading: "Something went wrong" });
});

const PORT = process.env.PORT || 3000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  });
