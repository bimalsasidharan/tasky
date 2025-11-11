const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    multi_lang_data: {
      type: Object,
      required: true,
    },
    name: {
      required: true,
      type: String,
    },
    description: {
      required: true,
      type: String,
    },
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subcategory_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subcategory",
      required: true,
    },
    promotion_days: {
      type: Number,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    is_active: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { timestamps: true }
);

const Promotion_Plans = new mongoose.model("promotion_plans", schema);
module.exports = Promotion_Plans;
