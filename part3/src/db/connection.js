// Q1: MySQL connection pool (mysql2/promise), database + tables creation
import mysql from "mysql2/promise";
import "dotenv/config";

const {
  DB_HOST = "localhost",
  DB_PORT = 3306,
  DB_USER = "root",
  DB_PASSWORD = "",
  DB_NAME = "retail_store",
} = process.env;

export const DB = DB_NAME;

export let pool;

export async function initDatabase() {
  // 1) Connect without a database to create it if it does not exist
  const bootstrap = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
  });
  await bootstrap.query(`CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(DB_NAME)}`);
  await bootstrap.end();

  // 2) Connection pool bound to the database
  pool = mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true,
  });

  // 3) Tables with primary / foreign keys
  await pool.query(`
    CREATE TABLE IF NOT EXISTS Suppliers (
      SupplierID    INT AUTO_INCREMENT PRIMARY KEY,
      SupplierName  VARCHAR(255) NOT NULL,
      ContactNumber TEXT
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Products (
      ProductID     INT AUTO_INCREMENT PRIMARY KEY,
      ProductName   VARCHAR(255),
      Price         DECIMAL(10, 2) NOT NULL DEFAULT 0,
      StockQuantity INT NOT NULL DEFAULT 0,
      SupplierID    INT,
      CONSTRAINT fk_products_supplier FOREIGN KEY (SupplierID)
        REFERENCES Suppliers(SupplierID)
        ON UPDATE CASCADE ON DELETE SET NULL
    )`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Sales (
      SaleID       INT AUTO_INCREMENT PRIMARY KEY,
      ProductID    INT NOT NULL,
      QuantitySold INT NOT NULL,
      SaleDate     DATE NOT NULL,
      CONSTRAINT fk_sales_product FOREIGN KEY (ProductID)
        REFERENCES Products(ProductID)
        ON UPDATE CASCADE ON DELETE CASCADE
    )`);

  console.log(`Database "${DB_NAME}" and tables are ready`);
  return pool;
}
