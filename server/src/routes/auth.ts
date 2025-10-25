import express from "express";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import ms from "ms";
import { User } from "../models";

const router = express.Router();

// ================= Config =================
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET is not defined");

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// Helper to get expiration in seconds (TypeScript-safe)
const getJwtExpiresIn = (): number => {
  const msValue = ms(JWT_EXPIRES_IN as any); // cast string to any for ms()

  // Ensure we have a number
  if (!msValue || typeof msValue !== "number") {
    throw new Error("Invalid JWT_EXPIRES_IN value");
  }

  return Math.floor(msValue / 1000); // convert ms -> seconds
};

// ================= Register =================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body as {
      name: string;
      email: string;
      password: string;
      role?: "admin" | "user";
    };

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists)
      return res.status(400).json({ message: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
    });

    res.status(201).json({
      message: "User registered successfully",
      userId: user.get("id"),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ message });
  }
});

// ================= Login =================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Email and password are required" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(
      password,
      user.get("password") as string
    );
    if (!match) return res.status(400).json({ message: "Invalid credentials" });

    const payload = { id: user.get("id"), role: user.get("role") };
    const options: SignOptions = { expiresIn: getJwtExpiresIn() };

    const token = jwt.sign(payload, JWT_SECRET, options);

    res.json({
      token,
      user: {
        id: user.get("id"),
        name: user.get("name"),
        email: user.get("email"),
        role: user.get("role"),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ message });
  }
});

export default router;
