const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const referal_earningSchema = mongoose.Schema(
  {
    refered_user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    referal_user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    points: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("referal_earning", referal_earningSchema);
