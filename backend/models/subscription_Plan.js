const mongoose = require("mongoose");
const { Schema } = mongoose;

const planSchema = new Schema(
  {
    multi_lang_data: {
      type: Object,
    },
    features: {
      type: Object,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    levels: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      monthly: {
        type: Number,
        required: true,
        min: 0,
      },
      yearly: {
        type: Number,
        required: true,
        min: 0,
      },
    },
    is_active: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const SubscriptinoPlan = new mongoose.model("SubscriptinoPlan", planSchema);

module.exports = SubscriptinoPlan;
