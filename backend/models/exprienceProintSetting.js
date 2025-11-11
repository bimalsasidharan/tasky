const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    account_type: {
      type: String,
      enum: ["Common", "Rare", "Epic", "Legendary"],
      required: true,
    },
    level: {
      type: Number,
    },
    point: {
      type: Number,
    },
    key: {
      type: String,
    },
  },
  { timestamps: true }
);

schema.virtual("cost").get(function () {
  return this.point;
});

schema.set("toJSON", { virtuals: true });
schema.set("toObject", { virtuals: true });

const ExpriencePointSetting = new mongoose.model(
  "expriencePointSetting",
  schema
);
module.exports = ExpriencePointSetting;
