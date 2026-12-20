// Q3: Suppliers CRUD
import { Router } from "express";
import { pool } from "../db/connection.js";

const router = Router();

// Create a supplier
router.post("/", async (req, res) => {
  const { SupplierName, ContactNumber = null } = req.body;
  if (!SupplierName) return res.status(400).json({ message: "SupplierName is required" });
  const [result] = await pool.execute(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
    [SupplierName, ContactNumber]
  );
  res.status(201).json({ message: "Supplier created", SupplierID: result.insertId });
});

// Retrieve all suppliers
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Suppliers");
  res.json(rows);
});

// Update supplier information
router.put("/:id", async (req, res) => {
  const allowed = ["SupplierName", "ContactNumber"];
  const fields = allowed.filter((f) => req.body[f] !== undefined);
  if (!fields.length) return res.status(400).json({ message: "Nothing to update" });

  const setClause = fields.map((f) => `${f} = ?`).join(", ");
  const [result] = await pool.execute(
    `UPDATE Suppliers SET ${setClause} WHERE SupplierID = ?`,
    [...fields.map((f) => req.body[f]), req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ message: "Supplier not found" });
  res.json({ message: "Supplier updated" });
});

// Delete a supplier (its products keep existing with SupplierID = NULL)
router.delete("/:id", async (req, res) => {
  const [result] = await pool.execute("DELETE FROM Suppliers WHERE SupplierID = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "Supplier not found" });
  res.json({ message: "Supplier deleted" });
});

export default router;
