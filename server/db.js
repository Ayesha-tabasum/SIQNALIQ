const { MongoClient } = require("mongodb");

let db;

async function connect(uri, name) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  db = client.db(name);
  await db.collection("locations").createIndex({ name: 1 }, { unique: true });
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("measurements").createIndex({ location_id: 1, created_at: -1 });
}

const getDb = () => db;
const setDb = (fake) => { db = fake; };

// Sequential integer ids keep the API simple for the frontend.
async function insert(collection, data) {
  const counter = await db.collection("counters").findOneAndUpdate(
    { _id: collection }, { $inc: { value: 1 } }, { upsert: true, returnDocument: "after" });
  const doc = { _id: counter.value, ...data };
  await db.collection(collection).insertOne(doc);
  return doc._id;
}

module.exports = { connect, getDb, setDb, insert };
