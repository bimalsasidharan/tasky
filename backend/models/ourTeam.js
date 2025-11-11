const mongoose = require("mongoose");

const teamSchema = mongoose.Schema({
  content: [
    {
      language_Id: {
        type: String,
      },
      name: {
        type: String,
      },
      role: {
        type: String,
      },
    },
  ],
  image: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    defualt: true,
  },
});

module.exports = mongoose.model("ourTeam", teamSchema);
