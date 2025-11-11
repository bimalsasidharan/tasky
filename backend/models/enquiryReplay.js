const mongoose = require("mongoose");

const schema = mongoose.Schema(
  {
    enquiry_id: {
        type: mongoose.Types.ObjectId,
        ref: "ContactUs",
        required: true,
    },
    message: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EnquiryReply", schema);