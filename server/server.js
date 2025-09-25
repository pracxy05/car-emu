// server/server.js
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, "..", "transactions.db");

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend from /public
const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

// ----------------------
// Database Init
// ----------------------
function initDb() {
  const dbExists = fs.existsSync(DB_PATH);
  const db = new sqlite3.Database(DB_PATH);

  db.serialize(() => {
    if (!dbExists) {
      // Transactions table
      db.run(`
        CREATE TABLE transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          txn_id TEXT NOT NULL UNIQUE,
          amount INTEGER NOT NULL,
          status TEXT NOT NULL,
          timestamp INTEGER NOT NULL
        )
      `);
      console.log("Created transactions table.");

      // Rooms table
      db.run(`
        CREATE TABLE rooms (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          roomId TEXT NOT NULL UNIQUE,
          players TEXT NOT NULL
        )
      `);
      console.log("Created rooms table.");
    } else {
      console.log("Using existing DB at", DB_PATH);
    }
  });
  return db;
}

const db = initDb();

// ----------------------
// Transactions API
// ----------------------
app.get("/api/transactions", (req, res) => {
  db.all("SELECT txn_id, amount, status, timestamp FROM transactions ORDER BY timestamp DESC", (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB error" });
    }
    res.json(rows);
  });
});

app.post("/api/pay", (req, res) => {
  try {
    const amount = parseInt(req.body.amount || 10);
    const txnId = uuidv4();
    const status = "Success";
    const ts = Date.now();

    const stmt = db.prepare(
      "INSERT INTO transactions (txn_id, amount, status, timestamp) VALUES (?, ?, ?, ?)"
    );
    stmt.run(txnId, amount, status, ts, function (err) {
      if (err) {
        console.error("DB insert error:", err);
        return res.status(500).json({ error: "Could not record transaction" });
      }

      // Extend expiry
      const durationMs = 60 * 60 * 1000; // 1 hour
      const currentExpiry = parseInt(req.body.currentExpiry || 0);
      const base = currentExpiry && currentExpiry > Date.now() ? currentExpiry : Date.now();
      const newExpiry = base + durationMs;

      res.json({
        txn_id: txnId,
        amount,
        status,
        timestamp: ts,
        expiry: newExpiry,
      });
    });
    stmt.finalize();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

// ----------------------
// Friends / Rooms API
// ----------------------

// Create Room
app.post("/api/rooms/create", (req, res) => {
  const roomId = Math.random().toString(36).substring(2, 8);
  const player = req.body.name;

  db.run("INSERT INTO rooms (roomId, players) VALUES (?, ?)", [roomId, JSON.stringify([player])], function (err) {
    if (err) {
      console.error("DB error:", err);
      return res.json({ success: false });
    }
    res.json({ success: true, roomId });
  });
});

// Join Room
app.post("/api/rooms/join", (req, res) => {
  const { name, roomId } = req.body;

  db.get("SELECT * FROM rooms WHERE roomId = ?", [roomId], (err, row) => {
    if (err || !row) {
      return res.json({ success: false, error: "Room not found" });
    }

    let players = JSON.parse(row.players);
    if (!players.includes(name)) players.push(name);

    db.run("UPDATE rooms SET players = ? WHERE roomId = ?", [JSON.stringify(players), roomId], function (err2) {
      if (err2) {
        console.error("DB update error:", err2);
        return res.json({ success: false });
      }
      res.json({ success: true, players });
    });
  });
});

// Get Room Players
app.get("/api/rooms/:roomId", (req, res) => {
  const roomId = req.params.roomId;

  db.get("SELECT * FROM rooms WHERE roomId = ?", [roomId], (err, row) => {
    if (err || !row) {
      return res.json({ success: false, error: "Room not found" });
    }
    res.json({ success: true, players: JSON.parse(row.players) });
  });
});

// ----------------------
// Fallback
// ----------------------
app.get("*", (req, res) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ error: "Not found" });
  }
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
