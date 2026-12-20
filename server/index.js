const config = require("./config");
const { connect } = require("./db");
const { createApp } = require("./app");

connect(config.mongoUri, config.dbName)
  .then(() => createApp().listen(config.port, "127.0.0.1", () => console.log(`SIGNALIQ running: http://127.0.0.1:${config.port}`)))
  .catch((error) => {
    console.error("Could not connect to MongoDB. Is it running? Check MONGO_URI in .env.\n" + error.message);
    process.exit(1);
  });
