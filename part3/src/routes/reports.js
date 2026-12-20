// Q9 - Q13: reporting endpoints
import { Router } from "express";
import { pool } from "../db/connection.js";

const router = Router();

// Q9: total quantity sold for each product (aggregate function)
router.get("/total-sold", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.ProductID, p.ProductName, COALESCE(SUM(s.QuantitySold), 0) AS TotalSold
      FROM Products p
      LEFT JOIN Sales s ON s.ProductID = p.ProductID
     GROUP BY p.ProductID, p.ProductName
     ORDER BY TotalSold DESC`);
  res.json(rows);
});

// Q10: product with the highest stock quantity (ties included)
router.get("/highest-stock", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT * FROM Products
     WHERE StockQuantity = (SELECT MAX(StockQuantity) FROM Products)`);
  res.json(rows);
});

// Q11: suppliers whose names start with 'F'
router.get("/suppliers-starting-with-f", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'");
  res.json(rows);
});

// Q12: products that have never been sold
router.get("/never-sold", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.* FROM Products p
      LEFT JOIN Sales s ON s.ProductID = p.ProductID
     WHERE s.SaleID IS NULL`);
  res.json(rows);
});

// Q13: all sales with product name, quantity sold and sale date (JOIN)
router.get("/sales-details", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT s.SaleID, p.ProductName, s.QuantitySold, s.SaleDate
      FROM Sales s
      INNER JOIN Products p ON p.ProductID = s.ProductID
     ORDER BY s.SaleDate`);
  res.json(rows);
});

export default router;
