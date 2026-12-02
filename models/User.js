const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      minlength: 3,
      maxlength: 30,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      maxlength: 255,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
      maxlength: 255,
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("User", userSchema);
