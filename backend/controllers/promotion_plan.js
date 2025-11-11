const { default: mongoose } = require("mongoose");
const SubscriptionHistory = require("../models/SubscriptionHistory");
const Promotion_Plans = require("../models/promotio_plans");
const setting = require("../models/setting");
const user = require("../models/user");
const moment = require("moment");

const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");
exports.createPromotionPlans = async (req, res) => {
  try {
    const {
      name,
      description,
      category_id,
      subcategory_id,
      promotion_days,
      amount,
      multi_lang_data,
    } = req.body;

    const find_promotion_plan = await Promotion_Plans.findOne({
      category_id,
      subcategory_id,
    });
    if (find_promotion_plan) {
      return res.status(501).send({
        status: false,
        message: "Already Exist This Plan of Category and Subcategory.",
      });
    }

    const create_promotion_plan = await Promotion_Plans.create({
      name,
      category_id,
      description,
      subcategory_id,
      promotion_days,
      amount,
      multi_lang_data,
    });
    if (create_promotion_plan) {
      return res.status(201).send({
        status: true,
        message: "plan create successfully",
      });
    }
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getAllPromotionPlan = async (req, res) => {
  try {
    let { page, per_page, sortBy, order, name } = req.query;

    page = parseInt(page);
    per_page = parseInt(per_page);
    let skip = (page - 1) * per_page;
    let filter = {};
    if (name) {
      filter.name = {
        $regex: name,
        $options: "i",
      };
    }
  
    const find_plan = await Promotion_Plans.aggregate([
      {
        $match: filter,
      },
      {
        $addFields: {
          plan_info: `$multi_lang_data.en`,
        },
      },

      {
        $lookup: {
          from: "subcategories",
          localField: "subcategory_id",
          foreignField: "_id",
          pipeline: [
            {
              $unwind: {
                path: "$content",
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$content.language_Id", "en"],
                },
              },
            },
            {
              $project: {
                name: "$content.name",
                slug: "$content.slug",
              },
            },
          ],
          as: "subcategory",
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "category_id",
          foreignField: "_id",
          pipeline: [
            {
              $unwind: {
                path: "$content",
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$content.language_Id", "en"],
                },
              },
            },
            {
              $project: {
                name: "$content.name",
                slug: "$content.slug",
              },
            },
          ],
          as: "category",
        },
      },
      {
        $lookup: {
          from: "subscription_histories",
          localField: "_id",
          foreignField: "promotion_plan_id",
          as: "subscriptions",
        },
      },
      {
        $addFields: {
          totalCurrentSubscribers: {
            $size: {
              $filter: {
                input: "$subscriptions",
                as: "sub",
                cond: { $eq: ["$$sub.status", "active"] },
              },
            },
          },
          totalSubscribers: { $size: "$subscriptions" },
        },
      },
      {
        $sort: {
          [sortBy || "createdAt"]: order.trim() == "desc" ? -1 : 1,
        },
      },
      {
        $project: {
          promotion_days: 1,
          amount: 1,
          category: { $arrayElemAt: ["$category", 0] },
          subcategory: { $arrayElemAt: ["$subcategory", 0] },
          description: 1,
          amount: 1,
          name: 1,
          plan_info: 1,
          is_active: 1,
          totalCurrentSubscribers: 1,
          totalSubscribers: 1,
          subscriptions: 1,
          createdAt: 1,
        },
      },
    ]);

    const totalDocuments = await Promotion_Plans.countDocuments();

    res.status(201).send({
      status: true,
      message: "fetch successfully",
      data: find_plan,
      totalDocuments,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getOnePromotionPlan = async (req, res) => {
  try {
    let { id } = req.params;

    const find_plan = await Promotion_Plans.findOne({ _id: id });

    res.status(201).send({
      status: true,
      message: "fetch successfully",
      data: find_plan,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.editPromotionPlan = async (req, res) => {
  try {
    let { id } = req.params;

    const {
      amount,
      name,
      description,
      multi_lang_data,
      category_id,
      promotion_days,
      subcategory_id,
    } = req.body;

    const find_plan = await Promotion_Plans.findOne({ _id: id });
    if (find_plan) {
      await Promotion_Plans.updateOne(
        { _id: id },
        {
          $set: {
            amount,
            name,
            description,
            multi_lang_data,
            category_id,
            subcategory_id,
            promotion_days,
          },
        }
      );
    }
    res.status(201).send({
      status: true,
      message: "fetch successfully",
      data: find_plan,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.deletePromotionPlan = async (req, res) => {
  try {
    let { id } = req.params;

    const find_plan = await Promotion_Plans.findOne({ _id: id });
    if (find_plan) {
      await Promotion_Plans.deleteOne({ _id: id });
      return res.status(201).send({
        status: true,
        message: "delete successfully",
        id,
      });
    }

    res.status(201).send({
      status: false,
      message: "subscription not found",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getAllPromotionPlanForSiteUser = async (req, res) => {
  try {
    const { longitude = 0, latitude = 0 } = req.query;
    const language = req.get("Language");
    const currentDate = moment();
    const find_miles = await setting.aggregate([
      {
        $addFields: {
          keySplit: {
            $split: ["$key", "."],
          },
        },
      },
      {
        $addFields: {
          firstElem: {
            $first: "$keySplit",
          },
          secondElm: {
            $arrayElemAt: ["$keySplit", 1],
          },
        },
      },
      {
        $match: {
          firstElem: "Miles",
        },
      },
      {
        $sort: {
          secondElm: -1,
        },
      },
      {
        $project: {
          title: 1,
          value: 1,
          inputType: 1,
          isEditable: 1,
          key: 1,
          selected: 1,
          isRequired: 1,
        },
      },
    ]);

    const calculate_in_KM = parseInt(find_miles[0]?.value) * 1.60934;
    let nearBy_user = await user.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [
              parseFloat(req?.userdata?.location?.coordinates[0] ?? 0),
              parseFloat(req?.userdata?.location?.coordinates[1] ?? 0),
            ],
          },
          distanceField: "dist.calculated",
          maxDistance: calculate_in_KM,

          spherical: true,
        },
      },
      {
        $match: {
          _id: { $ne: new mongoose.Types.ObjectId(req?.userId) },
        },
      },
    ]);

    let usr_ids = nearBy_user.map((it) => it._id);
    const find_promotionPlanUser = await SubscriptionHistory.find({
      history_key: "promotion",
      status: "active",
      user_id: {
        $in: usr_ids,
      },
      expiry_date: { $gt: currentDate.format("YYYY-MM-DD") },
    });
    const subcategories = req?.userdata?.services.map(
      (it) => it.subCategory[0]
    );
    let plan_ids = find_promotionPlanUser.map((it) => it?.promotion_plan_id);
    const find_plan = await Promotion_Plans.aggregate([
      {
        $match: {
          subcategory_id: { $in: subcategories },
          is_active: true,
        },
      },
      {
        $addFields: {
          plan_info: `$multi_lang_data.${language}`,
        },
      },

      {
        $lookup: {
          from: "subcategories",
          localField: "subcategory_id",
          foreignField: "_id",
          pipeline: [
            {
              $unwind: {
                path: "$content",
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$content.language_Id", language],
                },
              },
            },
            {
              $project: {
                name: "$content.name",
                slug: "$content.slug",
              },
            },
          ],
          as: "subcategory",
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "category_id",
          foreignField: "_id",
          pipeline: [
            {
              $unwind: {
                path: "$content",
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$content.language_Id", language],
                },
              },
            },
            {
              $project: {
                name: "$content.name",
                slug: "$content.slug",
              },
            },
          ],
          as: "category",
        },
      },
      {
        $lookup: {
          from: "subscription_histories",
          localField: "_id",
          foreignField: "promotion_plan_id",
          pipeline: [
            {
              $match: {
                history_key: "promotion",
                status: "active",
                user_id: {
                  $in: usr_ids,
                },
              },
            },
          ],
          as: "promtion_plan_user",
        },
      },
      {
        $project: {
          promotion_days: 1,
          amount: 1,
          category: { $arrayElemAt: ["$category", 0] },
          subcategory: { $arrayElemAt: ["$subcategory", 0] },
          description: 1,
          amount: 1,
          name: 1,
          plan_info: 1,
          promtion_plan_user: { $arrayElemAt: ["$promtion_plan_user", 0] },
          planSelected_another_user: {
            $cond: [{ $in: ["$_id", plan_ids] }, true, false],
          },
        },
      },
    ]);

    res.status(201).send({
      status: true,
      message: "fetch successfully",
      data: find_plan,
      date: currentDate.format("YYYY-MM-DD"),
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.promotion_planchange_status = async (req, res) => {
  try {
    let { id } = req.params;
    let { status } = req.body;

    const find_plan = await Promotion_Plans.findOne({ _id: id });
    if (find_plan) {
      find_plan.is_active = status;
      await find_plan.save();
    }

    res.status(201).send({
      status: status,
      message: "update successfully",
      data: find_plan,
      id,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getAllPromotionPlanExport = async (req, res) => {
  try {
    let { sortBy, order, name } = req.query;

    let filter = {};
    if (name) {
      filter.name = {
        $regex: name,
        $options: "i",
      };
    }

    const find_plan = await Promotion_Plans.aggregate([
      {
        $match: filter,
      },
      {
        $addFields: {
          plan_info: `$multi_lang_data.en`,
        },
      },

      {
        $lookup: {
          from: "subcategories",
          localField: "subcategory_id",
          foreignField: "_id",
          pipeline: [
            {
              $unwind: {
                path: "$content",
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$content.language_Id", "en"],
                },
              },
            },
            {
              $project: {
                name: "$content.name",
                slug: "$content.slug",
              },
            },
          ],
          as: "subcategory",
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "category_id",
          foreignField: "_id",
          pipeline: [
            {
              $unwind: {
                path: "$content",
              },
            },
            {
              $match: {
                $expr: {
                  $eq: ["$content.language_Id", "en"],
                },
              },
            },
            {
              $project: {
                name: "$content.name",
                slug: "$content.slug",
              },
            },
          ],
          as: "category",
        },
      },
      {
        $lookup: {
          from: "subscription_histories",
          localField: "_id",
          foreignField: "promotion_plan_id",
          as: "subscriptions",
        },
      },
      {
        $addFields: {
          totalCurrentSubscribers: {
            $size: {
              $filter: {
                input: "$subscriptions",
                as: "sub",
                cond: { $eq: ["$$sub.status", "active"] },
              },
            },
          },
          totalSubscribers: { $size: "$subscriptions" },
        },
      },
      {
        $addFields: {
          sub_category: { $arrayElemAt: ["$subcategory.name", 0] },
          category_name: { $arrayElemAt: ["$category.name", 0] },
        },
      },
      {
        $sort: {
          [sortBy || "createdAt"]: order.trim() == "desc" ? -1 : 1,
        },
      },
      {
        $project: {
          promotion_days: 1,
          amount: 1,
          category: { $arrayElemAt: ["$category", 0] },
          subcategory: { $arrayElemAt: ["$subcategory", 0] },
          description: 1,
          amount: 1,
          name: 1,
          plan_info: 1,
          is_active: 1,
          totalCurrentSubscribers: 1,
          totalSubscribers: 1,
          subscriptions: 1,
          createdAt: 1,
        },
      },
    ]);

    const data = find_plan?.map((it) => {
      let obj = {
        Name: it?.name,
        Description: it?.description?.replace(/<\/?[^>]+(>|$)/g, ""),
        Category: it?.category?.name,
        "Sub Category": it?.subcategory?.name,
        "Promotion Days": it?.promotion_days,
        "Total Subscribers": it?.totalSubscribers,
        "Total Current Subscribers": it.totalCurrentSubscribers,
        Amount: it?.amount,
        Status: it?.is_active,
        "Created At": it?.createdAt?.toString(),
      };

      return obj;
    });

    const filePath = "./uploads/images/export/PromotionPlan_Export.xlsx";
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
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
