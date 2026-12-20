// Q6: insert the required data in one transaction
import { Router } from "express";
import { pool } from "../db/connection.js";

const router = Router();

router.post("/", async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // a. Supplier 'FreshFoods'
    const [supplier] = await conn.execute(
      "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
      ["FreshFoods", "01001234567"]
    );
    const supplierId = supplier.insertId;

    // b. Three products provided by 'FreshFoods'
    await conn.query(
      "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES ?",
      [[
        ["Milk", 15.0, 50, supplierId],
        ["Bread", 10.0, 30, supplierId],
        ["Eggs", 20.0, 40, supplierId],
      ]]
    );

    // c. Sale of 2 units of 'Milk' on 2025-05-20
    await conn.execute(
      `INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
       SELECT ProductID, 2, '2025-05-20' FROM Products
        WHERE ProductName = 'Milk' AND SupplierID = ?`,
      [supplierId]
    );

    await conn.commit();
    res.status(201).json({ message: "Data inserted successfully", SupplierID: supplierId });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

export default router;
