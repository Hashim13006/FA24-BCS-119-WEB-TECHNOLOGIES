const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();
const options = Product.schema.path("category").enumValues;

router.get("/login", (req, res) => res.render("admin/login", { title: "Admin login", message: null }));

router.post("/login", (req, res) => {
  const password = req.body?.password;
  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).render("admin/login", { title: "Admin login", message: "Wrong password" });
  }
  req.session.isAdmin = true;
  res.redirect("/admin/products");
});

// Every route below this line needs a logged-in admin
router.use(requireAdmin);
router.use((req, res, next) => {
  res.locals.showLogout = true;
  next();
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((error) => (error ? next(error) : res.redirect("/admin/login")));
});

function notFound(res) {
  res.status(404).render("error", { title: "Not found", heading: "Product not found" });
}

// Only take the fields we expect; empty strings count as "not given"
function readForm(body = {}) {
  const data = {};
  for (const key of ["name", "price", "originalPrice", "category", "image", "description", "stock"]) data[key] = body[key] ?? "";
  return data;
}

function showForm(res, status, title, action, values, errors = []) {
  res.status(status).render("admin/form", { title, action, values, errors, options });
}

const messages = (error) => (error.errors ? Object.values(error.errors).map((e) => e.message) : [error.message]);
const isInputError = (error) => error.name === "ValidationError" || error.name === "CastError";

router.get("/products", async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.render("admin/list", { title: "Admin products", products });
});

router.get("/products/new", (req, res) => showForm(res, 200, "New product", "/admin/products", { stock: 10 }));

router.post("/products", async (req, res) => {
  const values = readForm(req.body);
  try {
    await Product.create({ ...values, stock: values.stock === "" ? undefined : values.stock });
  } catch (error) {
    if (!isInputError(error)) throw error;
    return showForm(res, 422, "New product", "/admin/products", values, messages(error));
  }
  req.flash("success", "Product created");
  res.redirect("/admin/products");
});

router.param("id", async (req, res, next, id) => {
  req.product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;
  if (!req.product) return notFound(res);
  next();
});

router.get("/products/:id/edit", (req, res) =>
  showForm(res, 200, "Edit product", `/admin/products/${req.product.id}`, req.product)
);

router.post("/products/:id", async (req, res) => {
  const values = readForm(req.body);
  try {
    const update = { ...values, stock: values.stock === "" ? 10 : values.stock };
    await Product.findByIdAndUpdate(req.params.id, update, { runValidators: true });
  } catch (error) {
    if (!isInputError(error)) throw error;
    return showForm(res, 422, "Edit product", `/admin/products/${req.params.id}`, values, messages(error));
  }
  req.flash("success", "Product updated");
  res.redirect("/admin/products");
});

router.post("/products/:id/delete", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  req.flash("success", "Product deleted");
  res.redirect("/admin/products");
});

module.exports = router;
