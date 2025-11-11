const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema({
  milestone_name: {
    type: String,
  },
  date: {
    type: Date,
  },
  description: {
    type: String,
  },
  status: {
    type: String,
    enum: ["requested", "funded", "realesed", "cancelled"],
    default: "requested",
  },
  multi_lang_status: {
    type: {},
  },
  amount: {
    type: Number,
  },
  payment_paid: {
    type: String,
    enum: ["pending", "complete", "refund", "funded"],
  },
  request_for_fund: {
    type: Boolean,
    enum: false,
  },
  request_for_fund_count: {
    type: Number,
    default: 0,
  },
  duration: {
    type: Number,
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
  endDate: {
    type: Date,
  },
});

const jobSchema = new mongoose.Schema(
  {
    provider_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    job_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "jobs",
      required: true,
    },

    job_quote: {
      type: {},
    },
    price: {
      type: Number,
    },
    note: {
      type: String,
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
    status: {
      enum: ["accept", "reject"],
      type: String,
    },
    payment_term: {
      type: String,
      enum: ["one_time", "milestone"],
      required: true,
    },
    multi_lang_payment_term: {
      type: {},
    },

    milestone: [milestoneSchema],
    nda_file: {
      access_url: String,
      name: String,
      downloadLink: String,
    },
    duration: {
      type: Number,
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
  },
  { timestamps: true }
);

const JobBidModel = new mongoose.model("job_bids", jobSchema);
module.exports = JobBidModel;
