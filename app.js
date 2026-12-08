// Load environment variables
require("dotenv").config();

// Import express
const express = require("express");
const path = require("path");
// Import mongoose
const mongoose = require("mongoose");
// Import passport library
const passport = require("passport");
// Import session
const session = require("express-session");
// MongoDB Config
const config = require("./config/database");

// Import movie routes
var movies_routes = require("./routes/movies");
// Import authentication routes
var auth_routes = require("./routes/auth");
const Movie = require("./models/Movie");

// Connect to database
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Get database connection
const db = mongoose.connection;

// Check connection
db.once("open", function () {
  console.log("Connected to MongoDB");
});

// Check for DB errors
db.on("error", function (err) {
  console.log("DB Error");
});

// Initialize express app
const app = express();

// Initialize built-in middleware for urlencoding and json
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

// Initialize session
app.use(
  session({
    secret: "secret",
    resave: false,
    saveUninitialized: false,
    cookie: {},
  }),
);

// Passport config
require("./config/passport")(passport);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Import Book Mongoose schemas
// let Book = require("./models/book");

// Load view engine
app.set("/", path.join(__dirname, "views"));
app.set("view engine", "pug");

// Wildcard route to allow user to be
// used in templates
app.get("*", function (req, res, next) {
  res.locals.user = req.user || null;
  next();
});

app.use("/auth", auth_routes);
app.use("/movies", movies_routes);

// NEW home route with movies for the carousel
app.get("/", async (req, res) => {
  try {
    const movies = await Movie.find({ posterURL: { $nin: ["", null] } })
      .sort({ createdAt: -1 })
      .limit(10);
    res.render("index", { movies });
  } catch (err) {
    console.error(err);
    res.status(500).send("Could not load movies");
  }
});

// Set constant for port
const PORT = process.env.PORT || 8000;

// Listen on a port
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
