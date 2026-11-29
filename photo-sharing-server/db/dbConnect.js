const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

async function dbConnect() {
  await mongoose.connect(process.env.DB_URL);
  console.log("Connected to MongoDB");
}

module.exports = dbConnect;
