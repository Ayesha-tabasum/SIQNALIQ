const jwt = require("jsonwebtoken");
const { jwtSecret, production } = require("./config");

const COOKIE = "signaliq_token";
const WEEK = 7 * 86400000;

function readUser(req) {
  const cookie = (req.headers.cookie || "").split(";").map((c) => c.trim()).find((c) => c.startsWith(COOKIE + "="));
  if (!cookie) return null;
  try { return jwt.verify(cookie.slice(COOKIE.length + 1), jwtSecret); } catch { return null; }
}

function requireAuth(req, res, next) {
  req.user = readUser(req);
  return req.user ? next() : res.status(401).json({ detail: "Please log in." });
}

function requireAdmin(req, res, next) {
  return req.user.role === "admin" ? next() : res.status(403).json({ detail: "Admins only." });
}

function startSession(res, user) {
  const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, jwtSecret, { expiresIn: "7d" });
 res.cookie(COOKIE, token, {
  httpOnly: true,
  sameSite: "none",
  secure: true,
  path: "/",
  maxAge: WEEK
});
}

const endSession = (res) => res.clearCookie(COOKIE, {
  httpOnly: true,
  sameSite: "none",
  secure: true,
  path: "/"
});

module.exports = { readUser, requireAuth, requireAdmin, startSession, endSession };
