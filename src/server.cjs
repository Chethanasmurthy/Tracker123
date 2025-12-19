const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize SQLite DB
const db = new sqlite3.Database("./equipment.db", (err) => {
  if (err) {
    console.error("DB connection error:", err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// Create equipment table if not exists
db.run(`
  CREATE TABLE IF NOT EXISTS equipment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    lastCleaned TEXT NOT NULL
  )
`);

// API routes

// GET all equipment
app.get("/api/equipment", (req, res) => {
  db.all("SELECT * FROM equipment", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

// POST add new equipment
app.post("/api/equipment", (req, res) => {
  const { name, type, status, lastCleaned } = req.body;
  const sql = `INSERT INTO equipment (name, type, status, lastCleaned) VALUES (?, ?, ?, ?)`;
  db.run(sql, [name, type, status, lastCleaned], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ id: this.lastID, name, type, status, lastCleaned });
    }
  });
});

// PUT update equipment
app.put("/api/equipment/:id", (req, res) => {
  const { id } = req.params;
  const { name, type, status, lastCleaned } = req.body;
  const sql = `UPDATE equipment SET name = ?, type = ?, status = ?, lastCleaned = ? WHERE id = ?`;
  db.run(sql, [name, type, status, lastCleaned, id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ id, name, type, status, lastCleaned });
    }
  });
});

// DELETE equipment
app.delete("/api/equipment/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM equipment WHERE id = ?", id, function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ deletedId: id });
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
