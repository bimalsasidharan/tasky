const mongoose = require("mongoose");

const bankSchema = mongoose.Schema(
  {
    account_type: {
      enum: ["bank", "paypal", "bitcoin"],
      type: String,
      required: true,
    },
    bank_name: {
      type: String,
    },
    name: {
      type: String,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    routing_number: {
      type: String,
    },
    account_number: {
      type: Number,
    },
    bank_account_type: {
      enum: ["individual", "company"],
      type: String,
    },
    receipt_name: {
      type: String,
    },
    bank_country: {
      type: String,
    },

    address: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      required: true,
    },
    zip_code: {
      type: String,
      required: true,
    },
    SWIFT_BIC: {
      type: String,
    },
    paypal_email: {
      type: String,
    },
    bitcoin_id: {
      type: String,
    },
    qr_image: {
      type: String,
    },
    status: {
      enum: ["approved", "pending", "reject"],
      default: "pending",
      type: String,
    },
    is_primary: {
      type: Boolean,
      default: false,
    },
    bank_stripe_id: {
      type: String,
    },
    bank_stripe_response: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("bank_account", bankSchema);
