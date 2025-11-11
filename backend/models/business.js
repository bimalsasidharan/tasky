const mongoose = require("mongoose");

const ContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: false,
  },
  phone_number: {
    type: String,
    required: false,
  },
  countryCode: {
    type: String,
    required: false,
  },
});

const ServiceSchema = new mongoose.Schema({
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: false,
  },
  subCategory: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "Subcategory",
    required: false,
  },
  price: {
    type: Number,
    required: false,
  },
});

const BusinessSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    businessName: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: false,
    },
    address1: {
      type: String,
      required: false,
    },
    address2: {
      type: String,
      required: false,
    },
    country: {
      type: String,
      required: false,
    },
    city: {
      type: String,
      required: false,
    },
    postalcode: {
      type: String,
      required: false,
    },

    contactPerson: ContactSchema,
    description: {
      type: String,
      required: false,
    },
    services: [ServiceSchema],
  },
  { timestamps: true }
);

const Business = mongoose.model("Business", BusinessSchema);

module.exports = Business;
