const path = require("path");
const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const PORT = process.env.PORT || 3000;

// Change this to something only you know (used for /admin and /api/submissions)
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "change-this-token";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DB_PATH = process.env.DB_PATH || "choices.db";
const db = new Database(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    category TEXT NOT NULL,
    restaurant_name TEXT NOT NULL,
    restaurant_url TEXT NOT NULL
  );
`);

app.post("/api/choice", (req, res) => {
  const { category, restaurantName, restaurantUrl } = req.body || {};
  if (!category || !restaurantName || !restaurantUrl) {
    return res.status(400).json({ error: "Missing fields." });
  }

  const stmt = db.prepare(`
    INSERT INTO submissions (created_at, category, restaurant_name, restaurant_url)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(new Date().toISOString(), category, restaurantName, restaurantUrl);
  res.json({ ok: true });
});

app.get("/api/submissions", (req, res) => {
  const token = req.query.token;
  if (token !== ADMIN_TOKEN) return res.status(401).json({ error: "Unauthorized" });

  const rows = db.prepare(`
    SELECT id, created_at, category, restaurant_name, restaurant_url
    FROM submissions
    ORDER BY id DESC
  `).all();

  res.json({ rows });
});

// Optional: simple route to open admin page
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin?token=${ADMIN_TOKEN}`);
});