import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import sequelize from "./models";   // ✅ FIXED import
import authRoutes from "./routes/auth";
import productRoutes from "./routes/product";
import orderRoutes from "./routes/order";
import adminRoutes from "./routes/admin";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: "OK", db: "Connected" });
  } catch (err) {
    res.status(500).json({ status: "Error", message: err });
  }
});

const PORT = process.env.PORT || 4000;

console.log("JWT_SECRET =", process.env.JWT_SECRET);
console.log("JWT_EXPIRES_IN =", process.env.JWT_EXPIRES_IN);

async function start() {
  try {
    await sequelize.sync({ alter: true });
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
  }
}

start();
