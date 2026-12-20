const express = require("express");
const path = require("path");
const { readUser, requireAuth, requireAdmin } = require("./auth");

const frontend = path.join(__dirname, "..", "frontend");

function createApp() {
  const app = express();
 app.use((req, res, next) => {
  const allowedOrigins = [
    "https://signaliq-beryl.vercel.app",
    "https://siqnaliq-frontend-ejpzg6sar-its-bilal-dev.vercel.app"
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
    res.setHeader("Vary", "Origin");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});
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
