import express from "express";
import { Product } from "../models";
import { authenticateJWT, authorizeRoles } from "../middleware/auth";

const router = express.Router();

router.use(authenticateJWT, authorizeRoles("admin"));

router.post("/products", async (req, res) => {
  const { title, description, price, inventory } = req.body;
  const p = await Product.create({ title, description, price, inventory });
  res.json(p);
});

router.put("/products/:id", async (req, res) => {
  const p = await Product.findByPk(req.params.id);
  if (!p) return res.status(404).json({ message: "Not found" });
  await p.update(req.body);
  res.json(p);
});

router.delete("/products/:id", async (req, res) => {
  const p = await Product.findByPk(req.params.id);
  if (!p) return res.status(404).json({ message: "Not found" });
  await p.destroy();
  res.json({ message: "Deleted" });
});

export default router;
