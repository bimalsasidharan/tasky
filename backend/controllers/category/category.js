const Category = require("../../models/home/category");
const Subcategory = require("../../models/home/subcategory");
const {
  sendErrorResponse,
  sendSuccessResponse,
} = require("../../utils/ResponseHelper");
const HttpError = require("../../http-error");
const { generateUniqueSlug } = require("../../utils/helper");
const Business = require("../../models/business");
const User = require("../../models/user");
const mongoose = require("mongoose");
const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");
const JobModel = require("../../models/job");
exports.createCategory = async (req, res) => {
  try {
    let { content, faq } = req.body;
    let icon, image;
    if (req.files) {
      if (req.files["icon"].length) {
        icon = req.files["icon"][0]?.path;
      }
      if (req.files["image"].length) {
        image = req.files["image"][0]?.path;
      }
    }

    content = await Promise.all(
      JSON.parse(content).map(async (it) => {
        let slug = it.name.toLowerCase().replace(/ /g, "_");
        let findata = await Category.findOne({ "content.slug": slug });
        while (await Category.findOne({ "content.slug": slug })) {
          let findslug = await Category.findOne({ "content.slug": slug });
          let existingSlugs = findslug.content.map((c) => c.slug);
          slug = generateUniqueSlug(slug, existingSlugs);
        }

     

        return {
          language_Id: it.language_Id,
          name: it.name,
          description: it.description,
          slug: slug,
        };
      })
    );

    const file = req.file ? req.file.path : "";
    const createdCategory = await Category.create({
      image: icon, 
      image1: image,
      content: content,
      faq: JSON.parse(faq),
    });

    const highestOrderCategory = await Category.findOne().sort({ order: -1 });
    const findcategory = await Category.findOne({ _id: createdCategory._id });

    findcategory.order = highestOrderCategory
      ? highestOrderCategory.order + 1
      : 0;
    await findcategory.save();

    sendSuccessResponse(
      res,
      createdCategory,
      "Category created successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(res, `Error while creating category ----> ${error}`, 500);
  }
};



exports.updateCategory = async (req, res) => {
  try {
    let { payload, id, faq } = req.body;
    payload = JSON.parse(payload);
    let icon, image;
    if (req.files) {
      if (req.files["icon"]?.length) {
        icon = req.files["icon"][0]?.path;
      }
      if (req.files["image"]?.length) {
        image = req.files["image"][0]?.path;
      }
    }
    if (!payload.length) {
      return sendSuccessResponse(res, {}, "Payload Invalid", 501);
    }
    const find_data = await Category.findOne({ _id: id });

    if (!find_data) {
      return sendSuccessResponse(res, {}, "data not found", 201);
    }
    find_data.content = payload;
    if (icon) {
      find_data.image = icon; 
    }
    if (image) {
      find_data.image1 = image;
    }

    find_data.faq = JSON.parse(faq);

    await find_data.save();

    sendSuccessResponse(res, find_data, "Update successfully", 201);
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getCategory = async (req, res) => {
  try {
    let { page, size, name, sortBy, order } = req.query;
    let filter = {};
    if (name !== "") {
      filter["content.name"] = name;
    }
    page = parseInt(page) || 1;
    size = parseInt(size) || 10;

    const skip = (page - 1) * size;

    const allCategories = await Category.find({
      "content.name": { $regex: new RegExp(name, "i") },
    })
      .sort({
        [sortBy]: order == "asc" ? 1 : -1,
      })
      .skip(skip)
      .limit(size);

    const count = await Category.countDocuments(filter);

    sendSuccessResponse(
      res,
      { data: allCategories, totalDocuments: count },
      "Categories fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(res, `Error while fetching category ----> ${error}`, 500);
  }
};

exports.getOneCategory = async (req, res) => {
  try {
    let { id } = req.params;

    const allCategories = await Category.findOne({ _id: id });

    sendSuccessResponse(
      res,
      allCategories,
      "Categories fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(res, `Error while fetching category ----> ${error}`, 500);
  }
};

exports.fetchCategoryForSiteUsers = async (req, res) => {
  try {
    const allCategories = await Category.find({
      isActive: true,
      isDeleted: false,
    }).sort({ createdAt: -1 });

    sendSuccessResponse(
      res,
      allCategories,
      "Categories fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching category ----> ${error.message}`,
      500
    );
  }
};

exports.getcategoryUser = async (req, res) => {
  try {
    const { language } = req.query;
    const allCategories = await Category.find({
      isActive: true,
      isDeleted: false,
    }).sort({ order: 1 });

    let category = allCategories?.map((it) => {
      return {
        _id: it?._id,
        name: it?.content.find((val) => val.language_Id === language)?.name,
        slug: it?.content.find((val) => val.language_Id === language)?.slug,
        description: it?.content.find((val) => val.language_Id === language)
          ?.description,
        image: it?.image,
      };
    });
    sendSuccessResponse(res, category, "Categories fetched successfuly", 200);
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching category ----> ${error.message}`,
      500
    );
  }
};

exports.deleteCategory = async (req, res, next) => {
  const { id } = req.body;

  try {
    const findJob = await JobModel.find({ category: id });
    if (findJob?.length) {
      return res.status(501).json({
        status: false,
        message: "Jobs have been assigned to this category.",
      });
    }
    const find_category = await Category.findOne({ _id: id });
    await Category.deleteOne({ _id: id });
    await Subcategory.deleteMany({ category_id: id });
    await Category.updateMany(
      { order: { $gt: find_category.order }, isDeleted: false },
      { $inc: { order: -1 } }
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not delete category",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Category Deleted Successfully.",
    id,
  });
};

exports.changeStatus = async (req, res, next) => {
  const { id, status } = req.body;

  try {
    await Category.findOneAndUpdate(
      { _id: id },
      { isActive: status },
      { new: true }
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not change status of category",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status,
    message: `Status changed Successfully.`,
    id,
  }); 
};

exports.getOneCategoryForUser = async (req, res) => {
  try {
    let { slug } = req.params;
    const { language } = req.query;
    let category = await Category.findOne({ "content.slug": slug });
    if (!category) {
      return res.status(201).send({
        status: false,
        message: "category not found",
      });
    }
    let subcategory = await Subcategory.find({
      category_id: category._id,
      isDeleted: false,
      isActive: true,
    });

    subcategory = await Promise.all(
      subcategory.map(async (it) => {
        const count = await User.countDocuments({
          "services.subCategory": it._id,
          isDeleted: false,
          isActive: true,
          role: "provider",
        });
        return {
          _id: it?._id,
          count,
          name: it?.content.find((val) => val.language_Id === language)?.name,
          slug: it?.content.find((val) => val.language_Id === language)?.slug,
      
          image: it?.image,
        };
      })
    );

    category = {
      image: category.image1,
      content: category.content.find(
        (it) => it.language_Id.toString() == language.toString()
      ),
      faq: category?.faq ? category?.faq[language] : [],
    };
    let exploreOtherCategory = await Category.find({
      "content.slug": { $ne: slug },
    });
    exploreOtherCategory = exploreOtherCategory?.map((it) => {
      return {
        _id: it?._id,
        name: it?.content.find((val) => val.language_Id === language)?.name,
        slug: it?.content.find((val) => val.language_Id === language)?.slug,
        description: it?.content.find((val) => val.language_Id === language)
          ?.description,
        image: it?.image,
      };
    });

    sendSuccessResponse(
      res,
      { category, subcategory, exploreOtherCategory },
      "Categories fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(res, `Error while fetching category ----> ${error}`, 500);
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const { payload, categoryId, newIndex, newOrder, oldIndex } = req.body;
   
    const category = await Category.findById(categoryId);
    if (!category) {
      throw new Error("Category not found");
    }

    const oldOrder = category.order;
    if (oldOrder === newOrder) {
      return res.status(200).send({
        status: true,
        message: "No changes needed",
      });
    }

    category.order = newOrder;
    await category.save();

    await adjustCategoryOrders(categoryId, oldOrder, newOrder);
    return res.status(200).send({
      status: true,
      message: "Category Arrange Successfully",
    });

  } catch (err) {
    res.status(500).send({
      status: false,
      msg: err.message,
    });
  }
};

async function adjustCategoryOrders(categoryId, oldOrder, newOrder) {
  if (oldOrder < newOrder) {
    await Category.updateMany(
      { _id: { $ne: categoryId }, order: { $gt: oldOrder, $lte: newOrder } },
      { $inc: { order: -1 } }
    );
  } else {
    await Category.updateMany(
      { _id: { $ne: categoryId }, order: { $lt: oldOrder, $gte: newOrder } },
      { $inc: { order: 1 } }
    );
  }
}

exports.exportsCategory = async (req, res) => {
  try {
    let { name, sortBy, order } = req.query;
    let filter = {};
    if (name !== "") {
      filter["content.name"] = name;
    }

    const allCategories = await Category.aggregate([
      {
        $match: { "content.name": { $regex: new RegExp(name, "i") } },
      },
      {
        $addFields: {
          content: {
            $filter: {
              input: "$content",
              as: "content",
              cond: {
                $eq: ["$$content.language_Id", "en"],
              },
            },
          },
        },
      },
      {
        $unwind: {
          path: "$content",
        },
      },

      {
        $sort: {
          [sortBy]: order == "asc" ? 1 : -1,
        },
      },
    ]);

    const data = allCategories?.map((categroy) => {
      let obj = {
        "Category ID": categroy._id.toString(),
        "Category Name": categroy.content.name,
        Description: categroy.content.description,

        image: categroy.image,

        "Created At": categroy.createdAt.toString(),
      };

      return obj;
    });

    const filePath = "./uploads/images/export/Category_Export.xlsx";
    path.join(__dirname, filePath);

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");

    XLSX.writeFile(workbook, filePath);


    res.download(filePath, (err) => {
      if (err) {
        console.error("Error sending file:", err);
        res.status(500).send({
          status: false,
          message: "Error exporting allCategories to Excel",
        });
      }
    });
  } catch (error) {
    sendErrorResponse(res, `Error while fetching category ----> ${error}`, 500);
  }
};
