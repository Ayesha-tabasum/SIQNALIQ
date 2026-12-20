const config = require("./config");
const { connect } = require("./db");
const { createApp } = require("./app");

connect(config.mongoUri, config.dbName)
  .then(() => {
    createApp().listen(config.port, "0.0.0.0", () => {
      console.log(`SIGNALIQ running on port ${config.port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
