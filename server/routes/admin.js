const express = require("express");
const { getDb } = require("../db");
const { wrap } = require("../http");

const router = express.Router();

router.get("/", wrap(async (req, res) => {
  const db = getDb();
  const names = Object.fromEntries((await db.collection("locations").find({}).toArray()).map((l) => [l._id, l.name]));
  const newest = (collection, limit) => db.collection(collection).find({}).sort({ created_at: -1 }).limit(limit).toArray();
  const byDay = {};
  for (const m of await db.collection("measurements").find({}).toArray()) (byDay[m.created_at.slice(0, 10)] ||= []).push(m.download);
  res.json({
    trends: Object.keys(byDay).sort().map((day) => ({ day, download: +(byDay[day].reduce((a, b) => a + b, 0) / byDay[day].length).toFixed(1) })),
    reports: (await newest("reports", 20)).map((r) => ({ name: names[r.location_id], rating: r.rating, comment: r.comment, created_at: r.created_at })),
    recent: (await newest("measurements", 20)).map((m) => ({ name: names[m.location_id], download: m.download, upload: m.upload, ping: m.ping, created_at: m.created_at })),
  });
}));

module.exports = router;
