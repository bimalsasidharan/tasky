const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    title: {
      type: String,
    },

    action: {
      type: String,
    },
    type: {
      type: String,
    },
    key: {
      type: String,
    },
    point: {
      type: Number,
    },
  },
  { timestamps: true }
);

const XpPoints = new mongoose.model("xpPoints", schema);
module.exports = XpPoints;
