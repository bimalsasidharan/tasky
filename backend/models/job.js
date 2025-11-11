const mongoose = require("mongoose");

const add_more_taskSchema = new mongoose.Schema({
  task_title: {
    type: String,
  },
  task_budget: {
    type: Number,
  },
  task_time: {
    days: {
      type: Number,
      required: false,
    },
    hours: {
      type: Number,
      required: false,
    },
    minutes: {
      type: Number,
      required: false,
    },
  },
  task_media: {
    type: Array,
    required: false,
  },
  task_media_name: {
    type: Array,
    required: false,
  },
  task_downloadLinks: {
    type: Array,
    required: false,
  },
  description: {
    type: String,
  },
  discount_amount: {
    type: Number,
  },
  task_status: {
    type: String,
    enum: ["reject", "accept", "pending"],
    default: "pending",
  },
  payment_paid: {
    type: String,
    enum: ["pending", "complete", "refund", "funded"], 
  },
  request_for_fund: {
    type: Boolean,
    default: false,
  },
  request_for_fund_count: {
    type: Number,
    default: 0,
  },
  
});

const jobSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    job_id: {
      type: String,
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: false,
    },
    subcategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subcategory",
      required: false,
    },
    other_type: {
      type: Boolean,
      required: false,
    },
    job_quote: {
      type: {},
      required: true,
    },
    budget: {
      type: Number,
      required: true,
    },

    time: {
      days: {
        type: Number,
        required: false,
      },
      hours: {
        type: Number,
        required: false,
      },
      minutes: {
        type: Number,
        required: false,
      },
    },
    job_location: {
      type: String,
    },
    street_name: {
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
    state: {
      type: String,
      required: false,
    },
    service_location: {
      type: String,
      enum: ["Local", "Offshore"],
      required: false,
    },
    postal_code: {
      type: String,
      required: false,
    },
    media: {
      type: Array,
      required: false,
    },
    media_name: {
      type: Array,
      required: false,
    },
    downloadLinks: {
      type: Array,
      required: false,
    },

    description: {
      type: String,
      required: false,
    },
    total_bid_receive: {
      type: Number,
      default: 0,
    },
    job_status: {
      type: String,
      enum: [
        "bid_submitted",
        "in_process",
        "submitted",
        "cancelled",
        "completed",
      ],
    },
    bid_submitted_users: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    bid_rejected_users: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    award_provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    is_rating: {
      type: Boolean,
      default: false,
    },
    add_more_task: {
      type: [add_more_taskSchema],
      default: [],
    },
    assign_sub_provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    total_earning_amount_to_provider: {
      type: Number,
    },
    total_earning_amount_to_admin: {
      type: Number,
    },
    job_complete_date: {
      type: Date,
    },
    job_start_date: {
      type: Date,
    },
    payment_status: {
      type: String,
      enum: ["pending", "complete", "refund", "funded"], 
    },
    location: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number] }, 
    },
    project_end_date: {
      type: Date,
    },

    nda: {
      type: String,
      enum: ["on_tasky", "on_service_provider"],
      default: "on_tasky",
    },

    book_Provider_id: {
      type: String,
    },
    request_for_fund: {
      type: Boolean,
      default: false,
    },
    request_for_fund_count: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

jobSchema.index({ location: "2dsphere" });

const JobModel = new mongoose.model("jobs", jobSchema);
module.exports = JobModel;
