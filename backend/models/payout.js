const mongoose = require("mongoose");

const PayoutSchema = mongoose.Schema(
  {
    in_voice_id: {
      type: String,
      required: true,
    },
    provider_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    total_orders: {
      type: Number,
      required: true,
    },

    total_amount: {
      type: Number,
      required: true,
    },

    payout_to: {
      type: Date,
      required: true,
    },
    payout_from: {
      type: Date,
      required: true,
    },
    bank_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "bank_account",
      required: true,
    },

    order_ids: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "transactions" }],

      required: true,
    },

    status: {
      enum: ["approved", "pending", "reject"],
      type: String,
      default: "pending",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("payout", PayoutSchema);
