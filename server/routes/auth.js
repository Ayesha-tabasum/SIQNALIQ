const bcrypt = require("bcryptjs");
const express = require("express");
const rateLimit = require("express-rate-limit");
const { getDb, insert } = require("../db");
const { readUser, startSession, endSession } = require("../auth");
const { HttpError, wrap, text } = require("../http");

const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, message: { detail: "Too many attempts. Try again later." } });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post("/register", limiter, wrap(async (req, res) => {
  const name = text(req.body.name, "Name", { min: 2, max: 60 });
  const email = text(req.body.email, "Email", { min: 5, max: 120 }).toLowerCase();
  const password = text(req.body.password, "Password", { min: 8, max: 100 });
  if (!EMAIL.test(email)) throw new HttpError(422, "Enter a valid email.");
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) throw new HttpError(422, "Password needs a letter and a number.");
  const first = (await getDb().collection("users").countDocuments({})) === 0; // first account becomes admin
  const user = { name, email, role: first ? "admin" : "user", password: await bcrypt.hash(password, 12), created_at: new Date().toISOString() };
  try { user._id = await insert("users", user); } catch (e) {
    if (e.code === 11000) throw new HttpError(409, "This email is already registered.");
    throw e;
  }
  startSession(res, user);
  res.status(201).json({ name, role: user.role });
}));

router.post("/login", limiter, wrap(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = await getDb().collection("users").findOne({ email });
  const ok = user && (await bcrypt.compare(String(req.body.password || ""), user.password));
  if (!ok) throw new HttpError(401, "Wrong email or password.");
  startSession(res, user);
  res.json({ name: user.name, role: user.role });
}));

router.post("/logout", (req, res) => { endSession(res); res.json({ ok: true }); });

router.get("/me", (req, res) => {
  const user = readUser(req);
  return user ? res.json({ name: user.name, role: user.role }) : res.status(401).json({ detail: "Please log in." });
});

module.exports = router;
