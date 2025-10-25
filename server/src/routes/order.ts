import express from "express";
import { Order, Product, User } from "../models";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { sendNotifications } from "../services/notify";

const router = express.Router();

router.post("/", authenticateJWT, async (req: AuthRequest, res) => {
  try {
    const user = req.user;
    const { items } = req.body as { items: { productId: number; qty: number }[] };

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items provided" });
    }

    let total = 0;
    const detailed: { id: number; title: string; price: number; qty: number }[] = [];

    // Fetch products and calculate total
    for (const it of items) {
      const product = await Product.findByPk(it.productId);
      if (!product) {
        return res.status(400).json({ message: `Product ${it.productId} not found` });
      }

      const inventory = product.get("inventory") as number;
      const price = Number(product.get("price"));

      if (inventory < it.qty) {
        return res.status(400).json({ message: `Not enough inventory for ${product.get("title")}` });
      }

      total += price * it.qty;
      detailed.push({ id: product.get("id") as number, title: product.get("title") as string, price, qty: it.qty });
    }

    // Reduce inventory
    for (const it of items) {
      const product = await Product.findByPk(it.productId);
      if (product) {
        await product.update({ inventory: (product.get("inventory") as number) - it.qty });
      }
    }

    // Create order
    const order = await Order.create({
      userId: user.id,
      items: JSON.stringify(detailed),
      total,
    });

    // Send notifications
    const dbUser = await User.findByPk(user.id);
    const email = dbUser?.get("email") as string | undefined;
    const phone = dbUser?.get("phone") as string | undefined;

    const subject = `Order Confirmation #${order.get("id")}`;
    const text = `Thanks for your purchase!\nTotal: ${total}\nItems: ${JSON.stringify(detailed)}`;

    await sendNotifications({ toEmail: email, toPhone: phone, subject, text });

    res.json({ orderId: order.get("id"), total, items: detailed });

  } catch (err: unknown) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ message });
  }
});

export default router;
