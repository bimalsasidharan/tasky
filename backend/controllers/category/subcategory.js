const Subcategory = require("../../models/home/subcategory");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const {
  sendErrorResponse,
  sendSuccessResponse,
} = require("../../utils/ResponseHelper");
const Category = require("../../models/home/category");
const { generateUniqueSlug } = require("../../utils/helper");
const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");
const JobModel = require("../../models/job");

exports.createSubCategory = async (req, res) => {
  try {
    let { content, category_id } = req.body;

    const file = req.file ? req.file.path : "";
    content = await Promise.all(
      JSON.parse(content).map(async (it) => {
        let slug = it.name.toLowerCase().replace(/ /g, "_");

        while (await Subcategory.findOne({ "content.slug": slug })) {
          let findslug = await Subcategory.findOne({ "content.slug": slug });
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
    const createdSubcategory = await Subcategory.create({
      content: content,
      image: file,
      category_id,
    });

    if (!createdSubcategory) {
      return sendErrorResponse(res, "Subcategory is not found", 404);
    }

    const find_cate = await Category.findOne({ _id: category_id });
    find_cate.subcategories.push(createdSubcategory._id);

    await find_cate.save();
    sendSuccessResponse(
      res,
      createdSubcategory,
      "Subcategory created successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while creating Subcategory ----> ${error}`,
      500
    );
  }
};

exports.getSubcategory = async (req, res) => {
  try {
    let { page, size, category_id, name, sortBy, order } = req.query;

    let filter = { category_id: category_id, isDeleted: false };
 
    if (!category_id) {
      return sendSuccessResponse(
        res,

        "CategoryId missing",
        503
      );
    }
    category_id = new ObjectId(category_id);

    page = parseInt(page) || 1;
    size = parseInt(size) || 10;

    const skip = (page - 1) * size;

    const allSubcategories = await Subcategory.find({
      "content.name": { $regex: new RegExp(name, "i") },
      ...filter,
    })
      .sort({ [sortBy]: order == "asc" ? 1 : -1 })
      .skip(skip)
      .limit(size);

  

    const count = await Subcategory.countDocuments(filter);

    if (!allSubcategories) {
      sendErrorResponse("Subcategories not found", 404);
    }

    sendSuccessResponse(
      res,
      { data: allSubcategories, totalDocuments: count },
      "Subcategories fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching subcategory ----> ${error}`,
      500
    );
  }
};

exports.getOneSubcategory = async (req, res) => {
  try {
    let { id } = req.params;

    const findCategory = await Subcategory.findOne({ _id: id });

    sendSuccessResponse(
      res,
      findCategory,
      "Subcategories fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching subcategory ----> ${error}`,
      500
    );
  }
};



exports.updateSubCategory = async (req, res) => {
  try {
    let { payload, id } = req.body;
    payload = JSON.parse(payload);

    if (!payload.length) {
      return sendSuccessResponse(res, {}, "Payload Invalid", 501);
    }
    const find_data = await Subcategory.findOne({ _id: id });
    let image = req.file && req.file.path;
    if (!find_data) {
      return sendSuccessResponse(res, {}, "data not found", 201);
    }
    find_data.content = payload;
    if (image) {
      find_data.image = image;
    }

    await find_data.save();

    sendSuccessResponse(res, find_data, "Update successfully", 201);
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.fetchSubCategoryForSiteUsers = async (req, res) => {
  try {
    const { category_id } = req.query;
    const allSubcategories = await Subcategory.find({ category_id }).sort({
      createdAt: -1,
    });

    sendSuccessResponse(
      res,
      allSubcategories,
      "Subcategories fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching subcategory ----> ${error}`,
      500
    );
  }
};

exports.deleteCategory = async (req, res, next) => {
  const { id } = req.body;

  try {
    const findJob = await JobModel.find({ subcategory: id });

    if (findJob?.length) {
      return res.status(501).json({
        status: false,
        message: "Jobs have been assigned to this sub-category.",
      });
    }
    await Subcategory.findOneAndUpdate(
      { _id: id },
      { isDeleted: true },
      { new: true }
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not delete sub-category",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Sub-category Deleted Successfully.",
    id,
  });
};

exports.isPopularUpdate = async (req, res, next) => {
  const { id, status } = req.body;

  try {
    await Subcategory.findOneAndUpdate(
      { _id: id },
      { isPopular: status },
      { new: true }
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not change status of sub-category",
      500
    );
    return next(error);
  }
  res.status(200).json({
    status: true,
    isPopular: status,
    message: `Sub-category popular status has been changed successfully.`,
    id,
  });
};

exports.active_deactvieStatus = async (req, res, next) => {
  const { id, status } = req.body;

  try {
    await Subcategory.findOneAndUpdate(
      { _id: id },
      { isActive: status },
      { new: true }
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not change status of sub-category",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    isActive: status,
    message: `Sub-category status has been changed successfully.`,
    id,
  }); 
};

exports.allSubcategoryAddslug = async () => {
  try {
    const Subcategories = await Subcategory.find({});
    Subcategories.map(async (it) => {
      let content = it.content.map((val) => {
        return {
          name: val.name,
          slug: val.name.toLowerCase().replace(/ /g, "_"),
          language_Id: val.language_Id,
        };
      });
      await Subcategory.updateOne({ _id: it._id }, { $set: { content } });
    });
    res.status(201).send({ message: "update successfully" });
  } catch (err) {
    res.status(501).send({ message: err.message });
  }
};

exports.getJobsubCategoryForAdmin = async (req, res) => {
  try {
    const { language } = req.query;

    let matchfilter = {
      isActive: true,
      isDeleted: false,
    };

    const findsubCategory = await Subcategory.aggregate([
      {
        $match: matchfilter,
      },
      {
        $lookup: {
          from: "categories",
          localField: "category_id",
          foreignField: "_id",

          pipeline: [
            {
              $project: {
                content: {
                  $filter: {
                    input: "$content",
                    as: "content",
                    cond: { $eq: ["$$content.language_Id", language] },
                  },
                },
              },
            },
          ],
          as: "category",
        },
      },
      {
        $addFields: {
          contents: {
            $filter: {
              input: "$content",
              as: "content",
              cond: { $eq: ["$$content.language_Id", language] },
            },
          },
        },
      },
      {
        $project: {
          contents: 1,
          category: 1,
          _id: 1,
        },
      },
    ]);

    res.status(200).send({
      status: true,
      message: "Category fetch Successfull",
      data: findsubCategory,
    });
  } catch (err) {
    return res.status(501).send({
      status: false,
      message: err.message,
    });
  }
};

exports.exportssubCategory = async (req, res) => {
  try {
    let { page, size, category_id, name, sortBy, order } = req.query;
    let filter = {};
    if (!category_id) {
      return sendSuccessResponse(
        res,

        "CategoryId missing",
        503
      );
    }
    category_id = new ObjectId(category_id);

    const allCategories = await Subcategory.aggregate([
      {
        $match: {
          "content.name": { $regex: new RegExp(name, "i") },
          category_id: new ObjectId(category_id),
        },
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
        "SubCategory ID": categroy._id.toString(),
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
