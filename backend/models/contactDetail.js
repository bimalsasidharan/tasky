const mongoose = require("mongoose");

const deatilSchema = mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
    },
    image: {
      type: String,  
      required: true,    
    },
    countryCode: {
      type: String,
      required: true,
    },
    contactNumber: {
        type: Number,
        required: true,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ContactDetail", deatilSchema);
