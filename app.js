const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

async function start() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/MovieAppDB");
    console.log("MongoDB Connected");
    app.listen(8000, () => console.log("http://localhost:8000"));
  } catch (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}
start();
