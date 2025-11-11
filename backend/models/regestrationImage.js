const mongoose = require("mongoose");
const { Schema } = mongoose;
const regestrationImageschema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    image: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const regestrationImage = mongoose.model(
  "regestrationImage",
  regestrationImageschema
);
module.exports = regestrationImage;
