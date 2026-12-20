// Q5: database modifications (ALTER TABLE)
import { Router } from "express";
import { pool, DB } from "../db/connection.js";

const router = Router();

async function columnExists(table, column) {
  const [rows] = await pool.execute(
    `SELECT 1 FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [DB, table, column]
  );
  return rows.length > 0;
}

// Add a Category column to Products
router.post("/products/category", async (req, res) => {
  if (await columnExists("Products", "Category")) {
    return res.status(409).json({ message: "Category column already exists" });
  }
  await pool.query("ALTER TABLE Products ADD COLUMN Category VARCHAR(100)");
  res.json({ message: "Category column added to Products" });
});

// Remove the Category column
router.delete("/products/category", async (req, res) => {
  if (!(await columnExists("Products", "Category"))) {
    return res.status(404).json({ message: "Category column does not exist" });
  }
  await pool.query("ALTER TABLE Products DROP COLUMN Category");
  res.json({ message: "Category column removed from Products" });
});

// Change ContactNumber to VARCHAR(15)
router.patch("/suppliers/contact-number", async (req, res) => {
  await pool.query("ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)");
  res.json({ message: "ContactNumber changed to VARCHAR(15)" });
});

// Add a NOT NULL constraint to ProductName
router.patch("/products/product-name/not-null", async (req, res) => {
  const [[{ nulls }]] = await pool.query(
    "SELECT COUNT(*) AS nulls FROM Products WHERE ProductName IS NULL"
  );
  if (nulls > 0) {
    return res.status(400).json({ message: `${nulls} product(s) have no name; fix them first` });
  }
  await pool.query("ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(255) NOT NULL");
  res.json({ message: "ProductName is now NOT NULL" });
});

export default router;
