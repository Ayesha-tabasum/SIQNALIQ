const express = require("express");
const path = require("path");
const { readUser, requireAuth, requireAdmin } = require("./auth");

const frontend = path.join(__dirname, "..", "frontend");

function createApp() {
  const app = express();
 const cors = require("cors");

const allowedOrigins = [
  "http://localhost:5173",
  "https://signaliq-network-monitor.vercel.app",
  "https://signaliq-hackathon-2026.vercel.app",
  "https://signaliq-hackathon-2026-jbb51fti1-its-bilal-dev.vercel.app"
];

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "strict-origin-when-cross-origin" });
    next();
  });
  app.use(express.json({ limit: "10kb" }));
  app.use("/api/auth", require("./routes/auth"));
  app.use("/api/locations", requireAuth, require("./routes/locations"));
  app.use("/api/admin", requireAuth, requireAdmin, require("./routes/admin"));
  app.use("/api", requireAuth, require("./routes/measurements"));
  app.use("/api", (req, res) => res.status(404).json({ detail: "Not found." }));
  app.get("/", (req, res) => (readUser(req) ? res.sendFile(path.join(frontend, "index.html")) : res.redirect("/login.html")));
  app.use(express.static(frontend, { index: false }));
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ detail: status < 500 ? err.message : "Server error." });
  });
  return app;
}

module.exports = { createApp };
