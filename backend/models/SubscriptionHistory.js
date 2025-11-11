const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptinoPlan",
    },
    promotion_plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "promotion_plans",
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    purchase_date: {
      type: Date,
      default: Date.now(),
      required: true,
    },
    expiry_date: {
      type: Date,
      required: true,
    },
    plan_type: {
      enum: ["monthly", "yearly", "days"],
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    payment_method: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["expire", "active", "cancelled"],
    },
    history_key: {
      enum: ["subscription", "promotion"],
      type: String,
    },
    task_id: {
      type: String,
    },
    milestone_id: {
      type: String,
    },
  },
  { timestamps: true }
);

const SubscriptionHistory = new mongoose.model("subscription_history", schema);
module.exports = SubscriptionHistory;
