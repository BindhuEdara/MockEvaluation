import express from "express";
import fs from "fs";
import path from "path";

const router = express.Router();
const DB_PATH =path.resolve("db.json")

const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
const writeDB = (data) =>
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

router.post("/", (req, res) => {
  const db = readDB();
  const product = { id: Date.now(), ...req.body };
  db.products.push(product);
  writeDB(db);
  res.status(201).json(product);
});

export default router;
