import express from "express";
import fs from "fs";
import path from "path"

const router = express.Router();
const DB_PATH =path.resolve("db.json")
const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));

/* 1️⃣ All Orders with Count */
router.get("/allorders", (req, res) => {
  const orders = readDB().orders;
  res.json({ count: orders.length, orders });
});

/* 2️⃣ Cancelled Orders */
router.get("/cancelled-orders", (req, res) => {
  const cancelled = readDB().orders.filter((o) => o.status === "cancelled");
  res.json({ count: cancelled.length, orders: cancelled });
});

/* 3️⃣ Shipped Orders */
router.get("/shipped", (req, res) => {
  const shipped = readDB().orders.filter((o) => o.status === "shipped");
  res.json({ count: shipped.length, orders: shipped });
});

/* 4️⃣ Total Revenue by Product */
router.get("/total-revenue/:productId", (req, res) => {
  const db = readDB();
  const product = db.products.find((p) => p.id == req.params.productId);

  if (!product) return res.status(404).json({ message: "Product not found" });

  const revenue = db.orders
    .filter((o) => o.productId == product.id && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.quantity * product.price, 0);

  res.json({ productId: product.id, totalRevenue: revenue });
});

/* 5️⃣ Overall Revenue */
router.get("/alltotalrevenue", (req, res) => {
  const db = readDB();

  const totalRevenue = db.orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => {
      const product = db.products.find((p) => p.id === o.productId);
      return sum + o.quantity * product.price;
    }, 0);

  res.json({ totalRevenue });
});

export default router;
