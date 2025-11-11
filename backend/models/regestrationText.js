const mongoose = require("mongoose");
const { Schema } = mongoose;

const schema = new Schema(
  {
    key: {
      type: String,
      required: true,
    },

    content: [
      {
        language_Id: {
          type: String,
        },
        title: String,
        description: String,
      },
    ],
  },
  { timestamps: true }
);

const regestrationText = mongoose.model("regestrationText", schema);
module.exports = regestrationText;
