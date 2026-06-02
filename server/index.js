require("dotenv").config();
const express  = require("express");
const Database = require("better-sqlite3");
const bcrypt   = require("bcrypt");
const jwt      = require("jsonwebtoken");
const cors     = require("cors");
const crypto   = require("crypto");
const path     = require("path");

const app    = express();
const PORT   = process.env.PORT   || 3001;
const SECRET = process.env.JWT_SECRET || "change-this-secret-in-env-file";

// ── Database ───────────────────────────────────────────────────
const db = new Database(path.join(__dirname, "typemaster.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    username      TEXT UNIQUE NOT NULL,
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role          TEXT DEFAULT 'user',
    active        INTEGER DEFAULT 1,
    created_at    TEXT NOT NULL,
    last_login    TEXT
  );

  CREATE TABLE IF NOT EXISTS user_stats (
    user_id      TEXT PRIMARY KEY,
    games_played INTEGER DEFAULT 0,
    total_time   INTEGER DEFAULT 0,
    best_wpm     INTEGER DEFAULT 0,
    avg_wpm      INTEGER DEFAULT 0,
    avg_accuracy INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_settings (
    user_id      TEXT PRIMARY KEY,
    language     TEXT    DEFAULT 'en',
    sound_enabled INTEGER DEFAULT 1,
    show_keyboard INTEGER DEFAULT 1,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id        TEXT PRIMARY KEY,
    user_id   TEXT,
    username  TEXT,
    action    TEXT,
    detail    TEXT,
    ip        TEXT,
    timestamp TEXT
  );

  CREATE TABLE IF NOT EXISTS app_settings (
    key   TEXT PRIMARY KEY,
    value TEXT
  );

  PRAGMA foreign_keys = ON;
`);

// Default app settings
const settingsCount = db.prepare("SELECT COUNT(*) as c FROM app_settings").get();
if (settingsCount.c === 0) {
  const defaults = {
    allow_registration:         "true",
    require_email_verification: "false",
    max_login_attempts:         "5",
    session_timeout:            "60",
    maintenance_mode:           "false",
    site_name:                  "TypeMaster",
    default_language:           "en",
    default_role:               "user",
  };
  const ins = db.prepare("INSERT INTO app_settings (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries(defaults)) ins.run(k, v);
}

// Default admin account
const userCount = db.prepare("SELECT COUNT(*) as c FROM users").get();
if (userCount.c === 0) {
  const adminId = crypto.randomUUID();
  const hash    = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users VALUES (?,?,?,?,'admin',1,?,?)")
    .run(adminId, "admin", "admin@typemaster.local", hash, new Date().toISOString(), new Date().toISOString());
  db.prepare("INSERT INTO user_stats VALUES (?,42,18340,87,64,96)").run(adminId);
  db.prepare("INSERT INTO user_settings VALUES (?,?,?,?)").run(adminId, "en", 1, 1);
  console.log("\n✓ Default admin created  →  username: admin  |  password: admin123\n");
}

// ── Middleware ─────────────────────────────────────────────────
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    /^http:\/\/192\.168\./,   // allow any local network IP
    /^http:\/\/10\./,
  ],
}));
app.use(express.json());
app.use((req, _res, next) => { console.log(`${req.method} ${req.path}`); next(); });

// ── Auth helpers ───────────────────────────────────────────────
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });
  try { req.user = jwt.verify(token, SECRET); next(); }
  catch { res.status(401).json({ error: "Invalid or expired token" }); }
};

const requireAdmin = (req, res, next) =>
  requireAuth(req, res, () =>
    req.user.role === "admin" ? next() : res.status(403).json({ error: "Admin only" })
  );

// ── Helpers ────────────────────────────────────────────────────
function logActivity(userId, username, action, detail, ip = "127.0.0.1") {
  db.prepare("INSERT INTO activity_log VALUES (?,?,?,?,?,?,?)")
    .run(crypto.randomUUID(), userId, username, action, detail, ip, new Date().toISOString());
}

function getFullUser(id) {
  const user = db.prepare("SELECT * FROM users WHERE id=?").get(id);
  if (!user) return null;
  const stats    = db.prepare("SELECT * FROM user_stats    WHERE user_id=?").get(id) || {};
  const settings = db.prepare("SELECT * FROM user_settings WHERE user_id=?").get(id) || {};
  const { password_hash, ...safe } = user;
  return { ...safe, stats, settings };
}

// ═══════════════════════════════════════════════════════════════
//  AUTH ROUTES
// ═══════════════════════════════════════════════════════════════

// Register
app.post("/api/auth/register", async (req, res) => {
  const { username, email, password } = req.body;

  const cfg = {};
  db.prepare("SELECT * FROM app_settings").all().forEach(r => cfg[r.key] = r.value);
  if (cfg.allow_registration !== "true")
    return res.status(403).json({ error: "Registration is currently disabled" });

  if (!username || !email || !password)
    return res.status(400).json({ error: "All fields are required" });
  if (username.length < 3)
    return res.status(400).json({ error: "Username must be at least 3 characters" });
  if (password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  const existing = db.prepare("SELECT id FROM users WHERE username=? OR email=?").get(username, email);
  if (existing) return res.status(400).json({ error: "Username or email already taken" });

  const id   = crypto.randomUUID();
  const hash = await bcrypt.hash(password, 10);
  const role = cfg.default_role || "user";

  db.prepare("INSERT INTO users VALUES (?,?,?,?,?,1,?,?)")
    .run(id, username, email, hash, role, new Date().toISOString(), new Date().toISOString());
  db.prepare("INSERT INTO user_stats VALUES (?,0,0,0,0,0)").run(id);
  db.prepare("INSERT INTO user_settings VALUES (?,?,1,1)").run(id, cfg.default_language || "en");

  logActivity(id, username, "REGISTER", "New user registered", req.ip);

  const token = jwt.sign({ id, username, role }, SECRET, { expiresIn: "7d" });
  res.json({ token, user: getFullUser(id) });
});

// Login
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "Username and password required" });

  const user = db.prepare("SELECT * FROM users WHERE username=? OR email=?").get(username, username);
  if (!user) {
    logActivity(null, username, "LOGIN_FAIL", "User not found", req.ip);
    return res.status(401).json({ error: "Invalid credentials" });
  }
  if (!user.active) return res.status(403).json({ error: "Account is disabled" });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    logActivity(user.id, username, "LOGIN_FAIL", "Wrong password", req.ip);
    return res.status(401).json({ error: "Invalid credentials" });
  }

  db.prepare("UPDATE users SET last_login=? WHERE id=?").run(new Date().toISOString(), user.id);
  logActivity(user.id, username, "LOGIN", "Successful login", req.ip);

  const token = jwt.sign({ id:user.id, username:user.username, role:user.role }, SECRET, { expiresIn:"7d" });
  res.json({ token, user: getFullUser(user.id) });
});

// Get current user (used on page refresh to restore session)
app.get("/api/auth/me", requireAuth, (req, res) => {
  const user = getFullUser(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

// Logout
app.post("/api/auth/logout", requireAuth, (req, res) => {
  logActivity(req.user.id, req.user.username, "LOGOUT", "Logged out", req.ip);
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════════
//  USER SELF-SERVICE ROUTES
// ═══════════════════════════════════════════════════════════════

// Update own profile
app.patch("/api/users/me", requireAuth, (req, res) => {
  const { username, email } = req.body;
  const conflict = db.prepare("SELECT id FROM users WHERE (username=? OR email=?) AND id!=?")
    .get(username, email, req.user.id);
  if (conflict) return res.status(400).json({ error: "Username or email already taken" });
  db.prepare("UPDATE users SET username=?, email=? WHERE id=?").run(username, email, req.user.id);
  logActivity(req.user.id, req.user.username, "USER_EDIT", "Updated own profile", req.ip);
  res.json(getFullUser(req.user.id));
});

// Change own password
app.patch("/api/users/me/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = db.prepare("SELECT password_hash FROM users WHERE id=?").get(req.user.id);
  const ok   = await bcrypt.compare(currentPassword, user.password_hash);
  if (!ok) return res.status(400).json({ error: "Current password is incorrect" });
  if (!newPassword || newPassword.length < 6)
    return res.status(400).json({ error: "New password must be at least 6 characters" });
  const hash = await bcrypt.hash(newPassword, 10);
  db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hash, req.user.id);
  logActivity(req.user.id, req.user.username, "USER_EDIT", "Changed own password", req.ip);
  res.json({ ok: true });
});

// Update own preferences
app.patch("/api/users/me/settings", requireAuth, (req, res) => {
  const { language, sound_enabled, show_keyboard } = req.body;
  db.prepare("UPDATE user_settings SET language=?, sound_enabled=?, show_keyboard=? WHERE user_id=?")
    .run(language, sound_enabled ? 1 : 0, show_keyboard ? 1 : 0, req.user.id);
  res.json({ ok: true });
});

// Save game stats (call this after each game)
app.patch("/api/users/me/stats", requireAuth, (req, res) => {
  const { wpm, accuracy, duration } = req.body;
  const cur   = db.prepare("SELECT * FROM user_stats WHERE user_id=?").get(req.user.id);
  const games = (cur?.games_played || 0) + 1;
  const best  = Math.max(cur?.best_wpm || 0, wpm || 0);
  const avgW  = Math.round(((cur?.avg_wpm || 0) * (games - 1) + (wpm || 0)) / games);
  const avgA  = Math.round(((cur?.avg_accuracy || 0) * (games - 1) + (accuracy || 0)) / games);
  const total = (cur?.total_time || 0) + (duration || 0);
  db.prepare("UPDATE user_stats SET games_played=?, total_time=?, best_wpm=?, avg_wpm=?, avg_accuracy=? WHERE user_id=?")
    .run(games, total, best, avgW, avgA, req.user.id);
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════════
//  ADMIN: USER MANAGEMENT
// ═══════════════════════════════════════════════════════════════

app.get("/api/admin/users", requireAdmin, (_req, res) => {
  const ids = db.prepare("SELECT id FROM users").all();
  res.json(ids.map(u => getFullUser(u.id)));
});

app.post("/api/admin/users", requireAdmin, async (req, res) => {
  const { username, email, password, role } = req.body;
  if (!username || !email || !password)
    return res.status(400).json({ error: "username, email and password required" });
  const id   = crypto.randomUUID();
  const hash = await bcrypt.hash(password, 10);
  try {
    db.prepare("INSERT INTO users VALUES (?,?,?,?,?,1,?,?)")
      .run(id, username, email, hash, role || "user", new Date().toISOString(), null);
    db.prepare("INSERT INTO user_stats VALUES (?,0,0,0,0,0)").run(id);
    db.prepare("INSERT INTO user_settings VALUES (?,?,1,1)").run(id, "en");
    logActivity(req.user.id, req.user.username, "USER_EDIT", `Created user: ${username}`, req.ip);
    res.json(getFullUser(id));
  } catch {
    res.status(400).json({ error: "Username or email already taken" });
  }
});

app.patch("/api/admin/users/:id", requireAdmin, (req, res) => {
  const { username, email, role, active } = req.body;
  db.prepare("UPDATE users SET username=?, email=?, role=?, active=? WHERE id=?")
    .run(username, email, role, active ? 1 : 0, req.params.id);
  logActivity(req.user.id, req.user.username, "USER_EDIT", `Edited user: ${username}`, req.ip);
  res.json(getFullUser(req.params.id));
});

app.patch("/api/admin/users/:id/password", requireAdmin, async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  const hash = await bcrypt.hash(password, 10);
  db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hash, req.params.id);
  const u = db.prepare("SELECT username FROM users WHERE id=?").get(req.params.id);
  logActivity(req.user.id, req.user.username, "USER_EDIT", `Reset password for: ${u?.username}`, req.ip);
  res.json({ ok: true });
});

app.delete("/api/admin/users/:id", requireAdmin, (req, res) => {
  if (req.params.id === req.user.id)
    return res.status(400).json({ error: "Cannot delete your own account" });
  const u = db.prepare("SELECT username FROM users WHERE id=?").get(req.params.id);
  db.prepare("DELETE FROM users WHERE id=?").run(req.params.id);
  logActivity(req.user.id, req.user.username, "USER_DELETE", `Deleted user: ${u?.username}`, req.ip);
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════════
//  ADMIN: ACTIVITY LOG
// ═══════════════════════════════════════════════════════════════

app.get("/api/admin/logs", requireAdmin, (_req, res) => {
  res.json(db.prepare("SELECT * FROM activity_log ORDER BY timestamp DESC LIMIT 200").all());
});

app.delete("/api/admin/logs", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM activity_log").run();
  logActivity(req.user.id, req.user.username, "SETTINGS_CHANGE", "Cleared activity log", req.ip);
  res.json({ ok: true });
});

// ═══════════════════════════════════════════════════════════════
//  ADMIN: APP SETTINGS
// ═══════════════════════════════════════════════════════════════

app.get("/api/admin/settings", requireAdmin, (_req, res) => {
  const rows = db.prepare("SELECT * FROM app_settings").all();
  const out  = {};
  rows.forEach(r => out[r.key] = r.value);
  res.json(out);
});

app.patch("/api/admin/settings", requireAdmin, (req, res) => {
  const upsert = db.prepare(
    "INSERT INTO app_settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value"
  );
  for (const [k, v] of Object.entries(req.body)) upsert.run(k, String(v));
  logActivity(req.user.id, req.user.username, "SETTINGS_CHANGE", "Updated app settings", req.ip);
  res.json({ ok: true });
});

// ── Health check ───────────────────────────────────────────────
app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", time: new Date().toISOString() })
);

// ── Start ──────────────────────────────────────────────────────
app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n🚀  TypeMaster API  →  http://localhost:${PORT}`);
  console.log(`📁  Database       →  ${path.join(__dirname, "typemaster.db")}`);
  console.log(`\n    Admin login: admin / admin123`);
  console.log(`    Frontend:    http://localhost:5173`);
  console.log(`    Admin panel: http://localhost:5173/admin\n`);
});
