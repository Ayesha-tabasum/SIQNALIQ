const express = require("express");
const { getDb, insert } = require("../db");
const { wrap, number, text, HttpError } = require("../http");

const router = express.Router();

// This project intentionally uses sequential numeric MongoDB _id values
// (see server/db.js). Do not convert these IDs to ObjectId.
async function locationId(value) {
  const id = number(value, "Location", { min: 1, max: 1e9 });
  const location = await getDb().collection("locations").findOne({ _id: id });

  if (!location) throw new HttpError(404, "Location not found.");
  return id;
}

router.post("/measurements", wrap(async (req, res) => {
  const b = req.body || {};

  const data = {
    location_id: await locationId(b.location_id),
    download: number(b.download, "Download", { min: 0.001, max: 10000 }),
    upload: number(b.upload, "Upload", { min: 0.001, max: 10000 }),
    ping: number(b.ping, "Ping", { min: 0.001, max: 10000 }),
    jitter: number(b.jitter, "Jitter", { min: 0, max: 10000, optional: true }),
    packet_loss: number(b.packet_loss, "Packet loss", { min: 0, max: 100, optional: true }),
    user_id: req.user.id,
    created_at: new Date().toISOString(),
  };

  const id = await insert("measurements", data);
  res.status(201).json({ id });
}));

router.post("/reports", wrap(async (req, res) => {
  const body = req.body || {};
  const data = {
    location_id: await locationId(body.location_id),
    rating: number(body.rating, "Rating", { min: 1, max: 5 }),
    comment: text(body.comment ?? "", "Comment", { max: 300 }),
    user_id: req.user.id,
    created_at: new Date().toISOString(),
  };

  const id = await insert("reports", data);
  res.status(201).json({ id });
}));

module.exports = router;
