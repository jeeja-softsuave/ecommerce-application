import express from "express";
import { Product } from "../models";
const router = express.Router();

// public - list + search
router.get("/", async (req, res) => {
  const q = (req.query.q as string) || "";
  const where = q ? { title: { [require("sequelize").Op.like]: `%${q}%` } } : undefined;
  const products = await Product.findAll({ where });
  res.json(products);
});

router.get("/:id", async (req, res) => {
  const prod = await Product.findByPk(req.params.id);
  if (!prod) return res.status(404).json({ message: "Not found" });
  res.json(prod);
});

export default router;
