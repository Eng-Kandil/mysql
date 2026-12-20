// Q2: Products CRUD + Q7 (update Bread price) + Q8 (delete Eggs)
import { Router } from "express";
import { pool } from "../db/connection.js";

const router = Router();

// Q7: update the price of 'Bread' to 25.00
router.patch("/bread/price", async (req, res) => {
  const [result] = await pool.execute(
    "UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'"
  );
  if (!result.affectedRows) return res.status(404).json({ message: "Bread not found" });
  res.json({ message: "Bread price updated to 25.00", affectedRows: result.affectedRows });
});

// Q8: delete the product 'Eggs'
router.delete("/eggs", async (req, res) => {
  const [result] = await pool.execute("DELETE FROM Products WHERE ProductName = 'Eggs'");
  if (!result.affectedRows) return res.status(404).json({ message: "Eggs not found" });
  res.json({ message: "Eggs deleted", affectedRows: result.affectedRows });
});

// Create a product
router.post("/", async (req, res) => {
  const { ProductName, Price, StockQuantity = 0, SupplierID = null } = req.body;
  if (!ProductName || Price === undefined) {
    return res.status(400).json({ message: "ProductName and Price are required" });
  }
  const [result] = await pool.execute(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
    [ProductName, Price, StockQuantity, SupplierID]
  );
  res.status(201).json({ message: "Product created", ProductID: result.insertId });
});

// Retrieve all products
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Products");
  res.json(rows);
});

// Retrieve a product by ID
router.get("/:id", async (req, res) => {
  const [rows] = await pool.execute("SELECT * FROM Products WHERE ProductID = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: "Product not found" });
  res.json(rows[0]);
});

// Update a product (only the fields sent in the body)
router.put("/:id", async (req, res) => {
  const allowed = ["ProductName", "Price", "StockQuantity", "SupplierID"];
  const fields = allowed.filter((f) => req.body[f] !== undefined);
  if (!fields.length) return res.status(400).json({ message: "Nothing to update" });

  const setClause = fields.map((f) => `${f} = ?`).join(", ");
  const values = fields.map((f) => req.body[f]);
  const [result] = await pool.execute(
    `UPDATE Products SET ${setClause} WHERE ProductID = ?`,
    [...values, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product updated" });
});

// Delete a product
router.delete("/:id", async (req, res) => {
  const [result] = await pool.execute("DELETE FROM Products WHERE ProductID = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product deleted" });
});

export default router;
