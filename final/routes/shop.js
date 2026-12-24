const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();
const N = 19;
const S = (N % 4) + 4; // 7 products per page
const L = (N % 6) + 2; // low stock below 3
const sorts = { newest: { createdAt: -1, _id: -1 }, price_asc: { price: 1, _id: 1 }, price_desc: { price: -1, _id: 1 } };
const text = (value) => (typeof value === "string" ? value : "");

router.get("/", async (req, res) => {
  const q = text(req.query.q).trim();
  const category = text(req.query.category);
  const sort = Object.hasOwn(sorts, text(req.query.sort)) ? req.query.sort : "newest";

  const filter = {};
  if (q) filter.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (category) filter.category = category;

  const count = await Product.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(count / S));
  const page = Math.min(pages, Math.max(1, parseInt(req.query.page, 10) || 1));
  const products = await Product.find(filter).sort(sorts[sort]).skip((page - 1) * S).limit(S);
  const categories = await Product.distinct("category");
  const link = (n) => "/?" + new URLSearchParams({ q, category, sort, page: n });

  res.render("index", { title: "Shop", products, categories, q, category, sort, page, pages, count, L, link });
});

router.get("/products/:id", async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return next("route");
  const product = await Product.findById(req.params.id);
  if (!product) return next("route");
  const similar = await Product.find({ _id: { $ne: product._id } }).limit(4);
  res.render("product", { title: product.name, product, similar, pageCss: true });
});

router.all("/products/:id", (req, res) => {
  res.status(404).render("error", { title: "Not found", heading: "Product not found" });
});

router.get("/index.html", (req, res) => res.redirect("/"));

module.exports = router;
