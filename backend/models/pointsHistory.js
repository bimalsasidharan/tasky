const mongoose = require("mongoose");
const { Schema } = mongoose;

const point_historySchema = new Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    xp_point_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "xpPoints",
      required: true,
    },
    referred_user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    point: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

const PointHistory = new mongoose.model("point_history", point_historySchema);

module.exports = PointHistory;
