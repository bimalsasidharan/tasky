const mongoose = require("mongoose");
const { Schema } = mongoose;

const schema = new Schema(
  {
    become_a_tasker: {
      image: {
        type: String,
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
    flexible_work: [
      {
        language_Id: String,
        title: {
          type: String,
        },
        description: {
          type: String,
        },
        options: [
          {
            name: {
              type: String,
            },
            image: String,
            description: {
              type: String,
            },
          },
        ],
      },
    ],

    what_is_tasky: {
      image: {
        type: String,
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
    getting_started: [
      {
        language_Id: String,
        title: {
          type: String,
        },
        description: {
          type: String,
        },
        options: [
          {
            name: {
              type: String,
            },
            image: String,
            description: {
              type: String,
            },
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

const BecomeTasker = mongoose.model("become_tasker", schema);
module.exports = BecomeTasker;
