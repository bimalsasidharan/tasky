const mongoose = require("mongoose");

const footer = mongoose.Schema(
  {
    image: {
      type: String,
      required: true,
    },
    content: [
      {
        language_Id: {
          type: String,
        },
        text: {
          type: String,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Footer = mongoose.model("footer", footer);
module.exports = Footer;
