const express = require("express");
const router = express.Router();
// Import Express validatior
const { check, validationResult } = require("express-validator");

// Import Movie Mongoose schemas
let Movie = require("../models/Movie");

// Genres
let genres = [
  "Horror",
  "Action",
  "Sci-Fi",
  "Comedy",
  "Romance",
  "Mystery",
  "Drama",
];

router.get("/", async (req, res) => {
  try {
    const movies = await Movie.find().sort({ title: 1 });
    res.render("movies/index", { movies });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Attach routes to router
router
  .route("/add")
  // Get method renders the pug AddMovie page
  .get((req, res) => {
    // redirect to login page if not logged in
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }
    // Render page
    res.render("movies/AddMovie", {
      genres: genres,
    });
    // Post method accepts form submission and saves movie in MongoDB
  })
  .post(async (req, res) => {
    // redirect to login page if not logged in
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }

    // Async validation check of form elements
    await check("title", "Title is required").notEmpty().run(req);
    await check("title", "Title must be shorter than 255 characters")
      .isLength({ max: 255 })
      .run(req);

    await check("director", "Director is required").notEmpty().run(req);
    await check("director", "Director must be shorter than 255 characters")
      .isLength({ max: 255 })
      .run(req);

    await check("length", "Movie length is required").notEmpty().run(req);
    await check("length", "Movie length must be a positive integer.")
      .isInt({
        min: 1,
      })
      .run(req);

    await check("description", "Description is required").notEmpty().run(req);
    await check(
      "description",
      "Description must be shorter than 5000 characters",
    )
      .isLength({ max: 5000 })
      .run(req);

    await check("releaseYear", "Release year is required").notEmpty().run(req);
    await check("releaseYear", "Release year must be 1888 or later")
      .isInt({ min: 1888 })
      .run(req);

    await check("genres", "Genre is required").notEmpty().run(req);

    await check("rating", "Rating must be between 1 and 5")
      .optional({ values: "falsy" })
      .matches(/^(?:[1-4](?:\.\d)?|5(?:\.0)?)$/)
      .run(req);

    // Get validation errors
    const errors = validationResult(req);

    if (errors.isEmpty()) {
      // Create new movie from mongoose model
      let movie = new Movie();
      // Assign attributes based on form data
      movie.title = req.body.title;
      movie.director = req.body.director;
      movie.length = req.body.length;
      movie.description = req.body.description;
      movie.releaseYear = req.body.releaseYear;
      movie.genres = req.body.genres;
      movie.rating = req.body.rating;
      movie.posterURL = req.body.posterURL; // Save the poster image URL when adding a movie
      movie.ownerID = req.user._id;

      // Save movie to MongoDB
      try {
        let result = await movie.save();

        if (!result) {
          res.send("Could not save movie");
        } else {
          res.redirect("/movies");
        }
      } catch (err) {
        console.error(err);
        res.status(500).send("Could not save movie");
      }
    } else {
      res.render("movies/AddMovie", {
        // Render form with errors
        errors: errors.array(),
        genres: genres,
      });
    }
  });

// Route that return form to edit movie
router
  .route("/:id/edit")
  .get(async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }

    // Get movie by id from MongoDB
    let movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.send("Could not find movie");
    }
    if (!movie.ownerID.equals(req.user._id)) {
      return res.status(403).send("You can't edit this movie.");
    }
    res.render("movies/EditMovie", {
      movie: movie,
      genres: genres,
    });
  })
  .post(async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }

    let movie_db = await Movie.findById(req.params.id);
    if (!movie_db) {
      return res.send("Could not find movie");
    }
    if (!movie_db.ownerID.equals(req.user._id)) {
      return res.status(403).send("You can't edit this movie.");
    }

    await check("title", "Title is required.").notEmpty().run(req);
    await check("title", "Title must be shorter than 255 characters.")
      .isLength({ max: 255 })
      .run(req);

    await check("director", "Director is required.").notEmpty().run(req);
    await check("director", "Director must be shorter than 255 characters.")
      .isLength({ max: 255 })
      .run(req);

    await check("length", "Movie length is required.").notEmpty().run(req);
    await check("length", "Movie length must be a positive integer.")
      .isInt({
        min: 1,
      })
      .run(req);

    await check("description", "Description is required.").notEmpty().run(req);
    await check(
      "description",
      "Description must be shorter than 5000 characters.",
    )
      .isLength({ max: 5000 })
      .run(req);

    await check("releaseYear", "Release year is required.").notEmpty().run(req);
    await check("releaseYear", "Release year must be 1888 or later.")
      .isInt({ min: 1888 })
      .run(req);

    await check("genres", "Genre is required.").notEmpty().run(req);

    await check("rating", "Rating must be between 1 and 5")
      .optional({ values: "falsy" })
      .matches(/^(?:[1-4](?:\.\d)?|5(?:\.0)?)$/)
      .run(req);

    // Get validation errors
    const errors = validationResult(req);

    if (errors.isEmpty()) {
      // Create dict to hold movie values
      let movie = {};

      // Assign attributes based on form data
      movie.title = req.body.title;
      movie.director = req.body.director;
      movie.length = req.body.length;
      movie.description = req.body.description;
      movie.releaseYear = req.body.releaseYear;
      movie.genres = req.body.genres;
      movie.rating = req.body.rating;
      movie.posterURL = req.body.posterURL; // Save the poster image URL when editing a movie

      let query = { _id: req.params.id };
      console.log(query);

      // Update movie in MongoDB
      let result = await Movie.updateOne(query, movie);
      if (result.matchedCount === 0) {
        res.send("Could not update movie");
      } else {
        res.redirect("/movies");
      }
    } else {
      res.render("movies/EditMovie", {
        // Render form with errors
        errors: errors.array(),
        movie: movie_db,
        genres: genres,
      });
    }
  });

// Route that returns and deletes a movie based on id
router
  .route("/:id")
  .get(async (req, res) => {
    // Get movie by id from MongoDB
    let movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.send("Could not find movie");
    }
    res.render("movies/Movie", { movie: movie });
  })
  .delete(async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.redirect("/auth/login");
    }
    // Create query dict
    let query = { _id: req.params.id };

    let movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.send("Could not find movie");
    } else {
      if (!movie.ownerID.equals(req.user._id)) {
        return res.status(403).send("You can't delete this movie.");
      }
    }

    // Delete movie from MongoDB
    let result = await Movie.deleteOne(query);

    if (result.deletedCount === 0) {
      res.status(500).send("Could not delete movie");
    } else {
      res.send("Successfully Deleted");
    }
  });

module.exports = router;
