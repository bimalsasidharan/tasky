const mongoose = require("mongoose");
let backend_url = process.env.BACKEND_URL;
const schema = new mongoose.Schema(
  {
    friendConversationID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "friendConversation",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receivers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    message: {
      type: String,
    },
    media: {
      type: [String],
    },
    is_Seen: {
      type: Boolean,
      default: false,
    },
    seen_users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    media_name: {
      type: [String],
    },
    message_type: {
      type: String,
      enum: ["text", "media", "call"],
      default: "text",
    },
    delete_key: {
      type: String,
    },
    callType: {
      type: String,
      enum: ["audio", "video"],
    },
    callStatus: {
      type: String,
      enum: ["outgoing", "incoming", "missed", "rejected", "ended"],
    },
    duration: {
      type: Number, // in seconds
    },
  },
  { timestamps: true }
);


const Chat = mongoose.model("Chat", schema);
module.exports = Chat;
