const mongoose = require("mongoose");
const Subcategory = require("./subcategory");
const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    image: {
      type: String,
      required: true,
    },
    content: [
      {
        language_Id: {
          type: String,
        },
        name: {
          type: String,
        },
        description: {
          type: String,
        },
        slug: {
          type: String,
          required: true,
        },
      },
    ],
    image1: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
    faq: {
      type: Object,
    },

    subcategories: [{ type: Schema.Types.ObjectId, ref: "Subcategory" }],
  },
  { timestamps: true }
);

categorySchema.virtual("imageUrl").get(function () {
  return prependBackendUrl(this.image);
});



function prependBackendUrl(imageUrl) {
  const backendUrl = process.env.BACKEND_URL;

  return imageUrl ? backendUrl + "/" + imageUrl : "";
}
const Category = mongoose.model("Category", categorySchema);
module.exports = Category;
