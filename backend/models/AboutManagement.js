const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    image: {
      type: String,
    },
    content: [
      {
        language_Id: {
          type: String,
        },
        title: {
          type: String,
          required: true,
        },
        description: {
          type: String,
          required: true,
        },
      },
    ],
  },
  { timestamps: true }
);

const AboutModel = new mongoose.model("about", schema);
module.exports = AboutModel;
