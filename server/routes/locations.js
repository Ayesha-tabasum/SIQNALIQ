const express = require("express");
const { getDb, insert } = require("../db");
const { wrap, number, text, HttpError } = require("../http");
const { summarize } = require("../scoring");

const router = express.Router();

function fields(body) {
  return {
    name: text(body.name, "Name", { min: 2, max: 60 }),
    lat: number(body.lat, "Latitude", { min: -90, max: 90 }),
    lng: number(body.lng, "Longitude", { min: -180, max: 180 }),
  };
}

const duplicate = (e) => { throw e.code === 11000 ? new HttpError(409, "A location with this name already exists.") : e; };

// A spot can be changed by whoever added it, or by an admin.
async function editable(req) {
  const id = number(Number(req.params.id), "Location", { min: 1, max: 1e9 });
  const loc = await getDb().collection("locations").findOne({ _id: id });
  if (!loc) throw new HttpError(404, "Location not found.");
  if (loc.created_by !== req.user.id && req.user.role !== "admin") throw new HttpError(403, "You can only change spots you added.");
  return loc;
}

router.get("/", wrap(async (req, res) => {
  const db = getDb();
  const locations = await db.collection("locations").find({}).sort({ name: 1 }).toArray();
  const measurements = await db.collection("measurements").find({}).toArray();
  res.json(locations.map((loc) => ({
    id: loc._id, name: loc.name, lat: loc.lat, lng: loc.lng,
    can_edit: loc.created_by === req.user.id || req.user.role === "admin",
    ...summarize(measurements.filter((m) => m.location_id === loc._id)),
  })));
}));

router.post("/", wrap(async (req, res) => {
  try { res.status(201).json({ id: await insert("locations", { ...fields(req.body), created_by: req.user.id }) }); } catch (e) { duplicate(e); }
}));

router.put("/:id", wrap(async (req, res) => {
  const loc = await editable(req);
  try { await getDb().collection("locations").updateOne({ _id: loc._id }, { $set: fields(req.body) }); } catch (e) { duplicate(e); }
  res.json({ ok: true });
}));

router.delete("/:id", wrap(async (req, res) => {
  const loc = await editable(req);
  const db = getDb();
  await db.collection("measurements").deleteMany({ location_id: loc._id });
  await db.collection("reports").deleteMany({ location_id: loc._id });
  await db.collection("locations").deleteOne({ _id: loc._id });
  res.json({ ok: true });
}));

module.exports = router;
