const mongoose = require("mongoose");
const { Schema, Types } = mongoose;

const SubcategorySchema = new Schema(
  {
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
    image: {
      type: String,
      required: true,
    },
    display: {
      type: Boolean,
      default: false,
    },
    category_id: {
      type: Types.ObjectId,
      ref: "Category",
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  { timestamps: true }
);

SubcategorySchema.virtual("imageUrl").get(function () {
  return prependBackendUrl(this.image);
});

function prependBackendUrl(imageUrl) {
  const backendUrl = process.env.BACKEND_URL;

  return imageUrl ? backendUrl + imageUrl : "";
}

const Subcategory = mongoose.model("Subcategory", SubcategorySchema);
module.exports = Subcategory;
