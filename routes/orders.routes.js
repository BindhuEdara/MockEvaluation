import express from "express";
import fs from "fs";

const router = express.Router();
const DB_PATH = "db.json";

const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
const writeDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))

//create order

router.post("/", (req, res) => {
  const { productId, quantity } = req.body;
  const db = readDB();

  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const order = {
    id: Date.now(),
    productId,
    quantity,
    totalAmount: product.price * quantity,
    status: "placed",
    createdAt: new Date().toISOString().split("T")[0]
  };

  product.stock -= quantity;
  db.orders.push(order);
  writeDB(db);

  res.status(201).json(order);
});


//Get All orders
router.get("/", (req, res) => {
  const db = readDB();
  res.json(db.orders);
});

//Cancel order
router.delete("/:orderId", (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id == req.params.orderId);

  if (!order) return res.status(404).json({ message: "order not found" });
  if (order.status === "cancelled") {
    return res.status(400).json({message: "order already cancelled"})
  }
  const today = new Date().toISOString().split("T")[0];
  if (order.createdAt! == today) {
    return res.status(400).json({message:"cancellation not allowed"})
  }
  order.status = "cancelled";

  
})
