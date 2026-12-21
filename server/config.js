const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "..", ".env");
require("dotenv").config({ path: envPath });

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(48).toString("hex");
  fs.appendFileSync(envPath, `\nJWT_SECRET=${process.env.JWT_SECRET}\n`);
}

module.exports = {
  mongoUri: process.env.MONGO_URL || "mongodb://127.0.0.1:27017",
  dbName: process.env.DB_NAME || "signaliq",
  port: Number(process.env.PORT) || 8000,
  jwtSecret: process.env.JWT_SECRET,
  production: process.env.NODE_ENV === "production",
};
