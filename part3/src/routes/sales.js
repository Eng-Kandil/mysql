// Q4: Sales
import { Router } from "express";
import { pool } from "../db/connection.js";

const router = Router();

// Record a sale (also decreases the product stock, inside a transaction)
router.post("/", async (req, res) => {
  const { ProductID, QuantitySold, SaleDate } = req.body;
  if (!ProductID || !QuantitySold || QuantitySold <= 0) {
    return res.status(400).json({ message: "ProductID and a positive QuantitySold are required" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [products] = await conn.execute(
      "SELECT StockQuantity FROM Products WHERE ProductID = ? FOR UPDATE",
      [ProductID]
    );
    if (!products.length) {
      await conn.rollback();
      return res.status(404).json({ message: "Product not found" });
    }
    if (products[0].StockQuantity < QuantitySold) {
      await conn.rollback();
      return res.status(400).json({ message: "Not enough stock" });
    }
    const [result] = await conn.execute(
      "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, COALESCE(?, CURDATE()))",
      [ProductID, QuantitySold, SaleDate ?? null]
    );
    await conn.execute(
      "UPDATE Products SET StockQuantity = StockQuantity - ? WHERE ProductID = ?",
      [QuantitySold, ProductID]
    );
    await conn.commit();
    res.status(201).json({ message: "Sale recorded", SaleID: result.insertId });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// Retrieve all sales
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Sales");
  res.json(rows);
});

// Retrieve sales for a specific product
router.get("/product/:productId", async (req, res) => {
  const [rows] = await pool.execute("SELECT * FROM Sales WHERE ProductID = ?", [
    req.params.productId,
  ]);
  res.json(rows);
});

export default router;
