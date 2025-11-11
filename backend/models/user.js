const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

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

const userSchema = mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    fullName: {
      type: String,
    },
    email: {
      type: String,
      unique: false,
      sparse: false,
    },
    contact: {
      type: String,
      unique: false,
      required: false,
    },
    countryCode: {
      type: String,
    },
    country_flag_code: {
      type: String,
    },


    subAdminRole: {
      type: mongoose.Types.ObjectId,
      ref: "SubAdminRoles",
      required: false,
    },

    permissions: [],
    password: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
    },
    isNotification: {
      type: Boolean,
      default: false,
      required: false,
    },
    googleData: {},
    providers: [],
    reset_otp: {
      type: Number,
    },
    otpRequestedAt: {
      type: Date,
    },
    role: {
      type: String,
      enum: ["customer", "provider", "sub-provider"],
      required: true,
      default: "customer",
    },
    isContactVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: Number,
    },
    emailVerifyOtp: {
      type: Number,
    },
    contactVerifyOtp: {
      type: Number,
    },
    temporaryData: {

    },
    profilePic: {
      type: String,
   
      required: false,
    },
    notificationSettings: {
      isNewChat: {
        type: Boolean,
        default: true,
        required: false,
      },
      isJobUpdates: {
        type: Boolean,
        default: true,
        required: false,
      },
      isSubscriptionRenewal: {
        type: Boolean,
        default: true,
        required: false,
      },
    },
    referal_code: {
      type: String,
      default: null,
    },
    unique_code: {
      type: String,
      default: null,
    },
    slug: {
      type: String,
      default: null,
    },

    businessName: {
      type: String,
      required: false,
    },
    bussiness_email: {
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
    latitude: {
      type: String,
    },
    longitude: {
      type: String,
    },
    contactPerson: ContactSchema,
    description: {
      type: String,
      required: false,
    },
    services: [ServiceSchema],
    total_exp_points: {
      type: Number,
      default: 0,
    },
    afterSubscriptionEarn_exp_point: {
      type: Number,
      default: 0,
    },
    is_subscription: {
      type: Boolean,
      default: false,
    },
    exprience_level: {
      type: Number,
      default: 1,
    },
    exprience_type: {
      enum: ["Common", "Rare", "Epic", "Legendary"],
      type: String,
      default: "Common",
    },

    location: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number] }, 
    },
    is_online: {
      type: Boolean,
    },

    sub_role: {
      enum: ["sub-provider"],
      type: String,
    },

    sub_service_provider_parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    stripe_customer_id: {
      type: String,
    },
    skills: {
      type: [String],
    },

    stripe_account_id: {
      type: String,
    },
  },
  {
    timestamps: true,
    strictPopulate: false,
  }
);

userSchema.index({ address: "text", description: "text" });

userSchema.index({ location: "2dsphere" });

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


module.exports = mongoose.model("User", userSchema);
