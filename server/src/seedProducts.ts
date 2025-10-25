import sequelize, { Product } from "./models";

async function seedProducts() {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to DB");

    const products = [
      {
        title: "Wireless Headphones",
        description: "Noise-cancelling over-ear headphones",
        price: 129.99,
        inventory: 25,
      },
      {
        title: "Smartphone X20",
        description: "6.5-inch display, 128GB storage, 48MP camera",
        price: 699.0,
        inventory: 15,
      },
      {
        title: "Gaming Mouse",
        description: "RGB wired gaming mouse with 6 buttons",
        price: 49.99,
        inventory: 40,
      },
      {
        title: "Laptop Pro 15",
        description: "15-inch laptop, Intel i7, 16GB RAM, 512GB SSD",
        price: 1299.0,
        inventory: 8,
      },
      {
        title: "Bluetooth Speaker",
        description: "Portable waterproof speaker with deep bass",
        price: 89.99,
        inventory: 20,
      },
    ];

    await Product.bulkCreate(products);
    console.log("✅ Sample products added successfully!");

    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding products:", err);
    process.exit(1);
  }
}

seedProducts();
