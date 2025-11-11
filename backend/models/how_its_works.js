const mongoose = require("mongoose");

const { Schema } = mongoose;

const how_it_worksSchema = new Schema(
  {
    image: {
      type: String,
      required: false,
    },
    content: [
      {
        language_Id: {
          type: String,
        },
        external_main_title: {
          type: String,
        },
        title: {
          type: String,
        },
        description: {
          type: String,
        },
      },
    ],
    key: {
      type: String,
      enum: ["customer", "provider"],
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  { timestamps: true }
);

const How_it_works = mongoose.model("how_it_works", how_it_worksSchema);
module.exports = How_it_works;
