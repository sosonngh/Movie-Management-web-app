const mongoose = require("mongoose");
const movieSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 255, trim: true },
    description: { type: String, required: true, maxlength: 255, trim: true },
    year: { type: Number, required: true, validate: Number.isInteger },
    genres: { type: [String], required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Movie", movieSchema);
