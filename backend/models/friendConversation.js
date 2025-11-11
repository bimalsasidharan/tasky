const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    provider_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    sub_provider_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    sub_provider_assign_date: {
      type: Date,
    },
    job_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "jobs",
      required: true,
    },
    block_user: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },

    blocker_user: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
  },
  { timestamps: true }
);

const friendConversation = new mongoose.model("friendConversation", schema);
module.exports = friendConversation;
