const mongoose = require("mongoose");

const Schema = new mongoose.Schema(
  {
    image: {
      type: String,
    },
    rating: {
      type: Number,
      default: 0,
    },
    content: [
      {
        language_Id: {
          type: String,
        },
        name: {
          type: String,
        },
        rating: {
          type: Number,
          default: 0,
        },
        description: {
          type: String,
        },
      },
    ],
    is_active: {
      type: Boolean,
    },
  },
  { timestamps: true }
);

const Testimonials = mongoose.model("testimonials", Schema);
module.exports = Testimonials;
