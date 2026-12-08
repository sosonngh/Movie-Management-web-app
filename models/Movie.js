const mongoose = require("mongoose");
const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 255, trim: true },
    director: { type: String, required: true, maxlength: 255, trim: true },
    length: { type: Number, required: true },
    description: { type: String, required: true, trim: true },
    releaseYear: { type: Number, required: true, validate: Number.isInteger },
    genres: { type: [String], required: true },
    rating: { type: Number, min: 1, max: 5 },
    posterURL: {
    type: String,
    trim: true,
    default: ""
    }, // Save the poster image URL when editing a movie
    ownerID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Movie", movieSchema);
