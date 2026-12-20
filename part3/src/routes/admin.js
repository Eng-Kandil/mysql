// Q14 - Q16: secure administrative endpoints for the store_manager user
// Every request must send the header  x-admin-key: <ADMIN_KEY from .env>
import { Router } from "express";
import { pool, DB } from "../db/connection.js";

const router = Router();
const USER = "'store_manager'@'localhost'";

router.use((req, res, next) => {
  if (!process.env.ADMIN_KEY || req.get("x-admin-key") !== process.env.ADMIN_KEY) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
});

const db = () => pool.escapeId(DB);

// Q14: create store_manager and grant SELECT, INSERT, UPDATE on all tables
router.post("/store-manager", async (req, res) => {
  const password = req.body.password || process.env.STORE_MANAGER_PASSWORD;
  if (!password) return res.status(400).json({ message: "password is required" });

  await pool.query(`CREATE USER IF NOT EXISTS ${USER} IDENTIFIED BY ${pool.escape(password)}`);
  await pool.query(`GRANT SELECT, INSERT, UPDATE ON ${db()}.* TO ${USER}`);
  await pool.query("FLUSH PRIVILEGES");
  res.status(201).json({ message: "store_manager created with SELECT, INSERT, UPDATE" });
});

// Q15: revoke UPDATE from store_manager
router.delete("/store-manager/update", async (req, res) => {
  await pool.query(`REVOKE UPDATE ON ${db()}.* FROM ${USER}`);
  await pool.query("FLUSH PRIVILEGES");
  res.json({ message: "UPDATE revoked from store_manager" });
});

// Q16: grant DELETE on the Sales table only
router.post("/store-manager/delete-sales", async (req, res) => {
  await pool.query(`GRANT DELETE ON ${db()}.Sales TO ${USER}`);
  await pool.query("FLUSH PRIVILEGES");
  res.json({ message: "DELETE granted to store_manager on Sales only" });
});

// Show current grants
router.get("/store-manager/grants", async (req, res) => {
  const [rows] = await pool.query(`SHOW GRANTS FOR ${USER}`);
  res.json(rows.map((r) => Object.values(r)[0]));
});

export default router;
