const mongoose = require("mongoose");

const videoCallSchema = new mongoose.Schema(
  {
    startTime: { type: Date, required: false },
    endTime: { type: Date },
    callStatus: {
      type: String,
      enum: ["scheduled", "in-progress", "ended", "reject"],
      default: "scheduled",
    },
    room_id: {
      type: String,
      required: true,
    },
    callLink: { type: String, required: true },
    caller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    friendconversation_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "friendConversation",
      required: true,
    },
    call_receivers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
  },
  { timestamps: true }
);

const Call = new mongoose.model("Call", videoCallSchema);

module.exports = Call;
