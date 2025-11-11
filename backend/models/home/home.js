const mongoose = require("mongoose");
const { Schema } = mongoose;

const schema = new Schema(
  {
    home_introduction: {
      image1: {
        type: String,
      },
      image2: {
        type: String,
      },
      image3: {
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
    whyChooseSection: [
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
    howDoes_itwork: [
      {
        language_Id: String,
        title: {
          type: String,
        },
        description: {
          type: String,
        },
        work: [
          {
            worktitle: {
              type: String,
            },
            description: {
              type: String,
            },
          },
        ],
      },
    ],
    service_head: [
      {
        language_Id: {
          type: String,
        },
        title: String,
        description: String,
      },
    ],

    feature_service: [
      {
        language_Id: {
          type: String,
        },
        title: String,
        description: String,
      },
    ],

    popular_service_head: [
      {
        language_Id: {
          type: String,
        },
        title: String,
        description: String,
      },
    ],
    referEarn: {
      image: String,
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
    ourClientSection: [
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

schema.virtual("home_introduction.imageUrl").get(function () {
  return prependBackendUrlHomeIntro(this.home_introduction.image);
});


schema.virtual("referEarn.imageUrl").get(function () {
  return prependBackendUrl(this.referEarn.image);
});

schema.virtual("ourClientSection.imageUrl").get(function () {
  return prependBackendUrl(this.ourClientSection.image);
});

function prependBackendUrl(imageUrl) {
  const backendUrl = process.env.BACKEND_URL;

  return imageUrl ? backendUrl + "/" + imageUrl : "";
}

function prependBackendUrlHomeIntro(imageUrl) {
  const backendUrl = process.env.BACKEND_URL;
  if (imageUrl) {
    imageUrl = imageUrl.map((it) => {
      return backendUrl + "/" + it;
    });
  }
  return imageUrl;
}
schema.set("toJSON", { virtuals: true });
schema.set("toObject", { virtuals: true });

const Homepage = mongoose.model("home", schema);
module.exports = Homepage;
