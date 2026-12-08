const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const passport = require("passport");
// Import Express validatior
const { check, validationResult } = require("express-validator");

// Import User Mongoose schemas
let User = require("../models/User");

// Create register route
router
  .route("/register")
  // Get method renders the register user page
  .get((req, res) => {
    // Render page with list of genres
    res.render("auth/register");
  })
  .post(async (req, res) => {
    // Async validation check of form elements
    await check("username", "Username is required.").notEmpty().run(req);
    await check("username", "Username must be between 3 and 30 characters.")
      .isLength({ min: 3, max: 30 })
      .run(req);

    await check("email", "Email is required.").notEmpty().run(req);
    await check("email", "Email is invalid.").isEmail().run(req);
    await check("email", "Email must be no longer than 255 characters.")
      .isLength({ max: 255 })
      .run(req);

    await check("password", "Password is required.").notEmpty().run(req);
    await check("password", "Password must be between 8 and 255 characters.")
      .isLength({ min: 8, max: 255 })
      .run(req);
    await check("confirm_password", "Confirm password is required.")
      .notEmpty()
      .run(req);
    await check(
      "confirm_password",
      "Password and confirm password do not match.",
    )
      .equals(req.body.password)
      .run(req);

    // Get validation errors
    const errors = validationResult(req);

    if (errors.isEmpty()) {
      let username = req.body.username;
      if (await User.findOne({ username: username })) {
        return res.render("auth/register", {
          errors: [{ msg: "User with that username already exists." }],
        });
      }

      // Create new user from mongoose model
      let newUser = new User();
      // Assign attributes based on form data
      newUser.username = username;
      newUser.email = req.body.email;

      bcrypt.genSalt(10, function (err, salt) {
        bcrypt.hash(
          req.body.password,
          salt,
          async function (err, hashed_password) {
            if (err) {
              console.log(err);
            } else {
              newUser.passwordHash = hashed_password;
              // Save new user to MongoDB
              let result = await newUser.save();
              if (!result) {
                // Log error if failed
                res.send("Could not save user");
              } else {
                // Route to login if user created
                res.redirect("/auth/login");
              }
            }
          },
        );
      });
    } else {
      // Render form with errors
      res.render("auth/register", {
        errors: errors.array(),
      });
    }
  });

router
  .route("/login")
  .get((req, res) => {
    const messages = req.session.messages || [];
    req.session.messages = [];
    res.render("auth/login", {
      errors: messages.map((msg) => ({ msg })),
    });
  })
  .post(async (req, res, next) => {
    // Check form elements are submitted and valid
    await check("username", "Username is required.").notEmpty().run(req);
    await check("password", "Password is required.").notEmpty().run(req);

    // Get validation errors
    const errors = validationResult(req);

    if (errors.isEmpty()) {
      // Authenticate using passport and redirect
      passport.authenticate("local", {
        successRedirect: "/",
        failureRedirect: "/auth/login",
        failureMessage: true,
      })(req, res, next);
    } else {
      // If form errors then render login with errors
      res.render("auth/login", {
        errors: errors.array(),
      });
    }
  });

router.get("/logout", function (req, res) {
  // Function to logout user
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    res.redirect("/auth/login");
  });
});

module.exports = router;
