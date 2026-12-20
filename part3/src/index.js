import express from "express";
import "dotenv/config";
import { initDatabase } from "./db/connection.js";
import productsRouter from "./routes/products.js";
import suppliersRouter from "./routes/suppliers.js";
import salesRouter from "./routes/sales.js";
import schemaRouter from "./routes/schema.js";
import seedRouter from "./routes/seed.js";
import reportsRouter from "./routes/reports.js";
import adminRouter from "./routes/admin.js";

const app = express();
app.use(express.json());

app.use("/api/products", productsRouter);   // Q2, Q7, Q8
app.use("/api/suppliers", suppliersRouter); // Q3
app.use("/api/sales", salesRouter);         // Q4
app.use("/api/schema", schemaRouter);       // Q5
app.use("/api/seed", seedRouter);           // Q6
app.use("/api/reports", reportsRouter);     // Q9 - Q13
app.use("/api/admin", adminRouter);         // Q14 - Q16

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

// Central error handler (Express 5 forwards async errors here)
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ message: "Referenced record does not exist" });
  }
  res.status(500).json({ message: "Server error", error: err.message });
});

const PORT = process.env.PORT || 3000;

initDatabase()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });
