const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    promotion_plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "promotion_plans",
    },
    subscription_plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptinoPlan",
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
      enum: ["completed", "pending", "canceled", "refunded"],
    },
    payment_release_status: {
      type: String,
      enum: ["funded", "release"],
    },
    description: {
      type: Object,
    },

    job_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "jobs",
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    key: {
      type: String,
      enum: ["subscription", "promotion", "other_transaction"],
    },

    job_payment_type: {
      enum: ["addtitional_task", "complete_job", "milestone"],
      type: String,
    },
    transaction_id: {
      type: String,
    },
    total_earning_amount_to_provider: {
      type: Number,
    },
    total_earning_amount_to_admin: {
      type: Number,
    },
    milestone_id: {
      type: String, 
    },

    task_id: {
      type: String, 
    },
    refund_amount: {
      type: Number,
    },
    refund_ref_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "transactions",
    },
    release_date: {
      type: Date,
    },
    milestone_name: {
      type: String,
    },
    receiver_payout: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Transactions = new mongoose.model("transactions", schema);
module.exports = Transactions;
