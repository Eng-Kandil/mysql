# Assignment 4 – Part 3: Retail Store REST API (Node.js + Express + MySQL)

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and put your MySQL password in it.
3. `npm start`. The database `retail_store` and its 3 tables are created automatically.

## Endpoints (base URL: http://localhost:3000/api)

| Q | Method & path | Description |
|---|---|---|
| 1 | (on startup) | Connection pool, CREATE DATABASE/TABLES with PK/FK |
| 2 | POST /products · GET /products · GET /products/:id · PUT /products/:id · DELETE /products/:id | Products CRUD |
| 3 | POST /suppliers · GET /suppliers · PUT /suppliers/:id · DELETE /suppliers/:id | Suppliers CRUD |
| 4 | POST /sales · GET /sales · GET /sales/product/:productId | Sales |
| 5 | POST /schema/products/category | Add Category column |
| 5 | DELETE /schema/products/category | Remove Category column |
| 5 | PATCH /schema/suppliers/contact-number | ContactNumber → VARCHAR(15) |
| 5 | PATCH /schema/products/product-name/not-null | ProductName NOT NULL |
| 6 | POST /seed | Insert FreshFoods, Milk/Bread/Eggs, Milk sale |
| 7 | PATCH /products/bread/price | Bread price → 25.00 |
| 8 | DELETE /products/eggs | Delete Eggs |
| 9 | GET /reports/total-sold | SUM of quantity sold per product |
| 10 | GET /reports/highest-stock | Product with highest stock |
| 11 | GET /reports/suppliers-starting-with-f | Suppliers LIKE 'F%' |
| 12 | GET /reports/never-sold | Products never sold |
| 13 | GET /reports/sales-details | Sales JOIN Products |
| 14 | POST /admin/store-manager | Create user + GRANT SELECT, INSERT, UPDATE |
| 15 | DELETE /admin/store-manager/update | REVOKE UPDATE |
| 16 | POST /admin/store-manager/delete-sales | GRANT DELETE on Sales only |

Admin endpoints (14–16) need the header `x-admin-key: <ADMIN_KEY>`.
The same statements are in `sql/permissions.sql` as a plain SQL script.

## Example bodies
POST /products  `{"ProductName":"Cheese","Price":30,"StockQuantity":5,"SupplierID":1}`
POST /suppliers `{"SupplierName":"GoodMart","ContactNumber":"01112223334"}`
POST /sales     `{"ProductID":1,"QuantitySold":2,"SaleDate":"2025-05-20"}`
