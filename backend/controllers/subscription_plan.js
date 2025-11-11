const { default: mongoose } = require("mongoose");
const SubscriptionHistory = require("../models/SubscriptionHistory");
const SubscriptinoPlan = require("../models/subscription_Plan");

const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");
const { decodeEntities } = require("../utils/helper");

exports.create_plan = async (req, res) => {
  try {
    const { name, levels, description, amount, multi_lang_data, features } =
      req.body;
    const image = req.file ? req.file.path : "";
    const create_plan = SubscriptinoPlan.create({
      name,
      levels,
      description,
      amount: JSON.parse(amount),
      features: JSON.parse(features),
      image,
      multi_lang_data: JSON.parse(multi_lang_data),
    });

    if (create_plan) {
      return res.status(201).send({
        status: true,
        data: create_plan,
        message: "plan create successfully",
      });
    }
    return res.status(201).send({
      status: false,

      message: "oops server error",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getAllPlan = async (req, res) => {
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


    const find_plan = await SubscriptinoPlan.aggregate([
      {
        $match: filter,
      },
      {
        $lookup: {
          from: "subscription_histories",
          localField: "_id",
          foreignField: "plan_id",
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
          multi_lang_data: 1,
          features: 1,
          name: 1,
          image: 1,
          levels: 1,
          description: 1,
          amount: 1,
          is_active: 1,
          totalCurrentSubscribers: 1,
          totalSubscribers: 1,
          subscriptions: 1,
          createdAt: 1,
        },
      },
    ]);

    const totalDocuments = await SubscriptinoPlan.countDocuments();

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

exports.allSubscriberTakePlan = async (req, res) => {
  try {
    let { type, plan_id, phone, email, page, per_page, sortBy, order, name } =
      req.query;

    page = parseInt(page);
    per_page = parseInt(per_page);
    let skip = (page - 1) * per_page;
    let filter = {},
      fieldFilter = {};

    if (!plan_id) {
      return res.status(501).send({
        staus: false,
        message: "plan Id is required",
      });
    }
    if (name !== "undefined" && name.trim() !== "") {
      fieldFilter["user.fullName"] = {
        $regex: name.trim(),
        $options: "i",
      };
    }
    if (email !== "undefined" && email.trim() !== "") {
      fieldFilter["user.email"] = {
        $regex: email.trim(),
        $options: "i",
      };
    }
    if (phone !== "undefined" && phone.trim() !== "") {
      fieldFilter["user.contact"] = phone;
    }
    if (type == "promotion") {
      filter.history_key = "promotion";
      filter.promotion_plan_id = new mongoose.Types.ObjectId(plan_id);
    }
    if (type.trim() == "subscription") {
      filter.history_key = "subscription";
      filter.plan_id = new mongoose.Types.ObjectId(plan_id);
    }

    const find_user = await SubscriptionHistory.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: fieldFilter,
      },
      {
        $sort: { [sortBy || "createdAt"]: order == "desc" ? -1 : 1 },
      },
      {
        $skip: skip,
      },
      {
        $limit: per_page,
      },
    ]);

    const totalDocuments = await SubscriptionHistory.countDocuments(filter);

    res.status(201).send({
      status: true,
      message: "fetch successfully",
      data: find_user,
      totalDocuments,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getOnePlan = async (req, res) => {
  try {
    let { id } = req.params;

    const find_plan = await SubscriptinoPlan.findOne({ _id: id });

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
exports.subscription_planchange_status = async (req, res) => {
  try {
    let { id } = req.params;
    let { status } = req.body;

    const find_plan = await SubscriptinoPlan.findOne({ _id: id });
    if (find_plan) {
      find_plan.is_active = status;
      await find_plan.save();
    }

    res.status(201).send({
      status: true,
      message: "update successfully",
      data: find_plan,
      status: status,
      id,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.deleteSubscriptionPlan = async (req, res) => {
  try {
    let { id } = req.params;

    const find_active_plan = await SubscriptionHistory.find({
      status: "active",
      plan_id: id,
    });

    if (find_active_plan?.length) {
      return res.status(500).send({
        status: false,
        message: "Users have taken this plan, you cannot delete this plan.",
      });
    }

    const find_plan = await SubscriptinoPlan.findOne({ _id: id });
    if (find_plan) {
      await SubscriptinoPlan.deleteOne({ _id: id });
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

exports.editPlan = async (req, res) => {
  try {
    let { id } = req.params;
    let { name, description, amount, multi_lang_data, features } = req.body;

    const image = req.file && req.file.path;

    const find_plan = await SubscriptinoPlan.findOne({ _id: id });

    if (!find_plan) {
      return res.status(201).send({
        status: false,
        message: "plan not found",
      });
    }
    await SubscriptinoPlan.updateOne(
      { _id: id },
      {
        $set: {
          amount: JSON.parse(amount),
          image,
          multi_lang_data: JSON.parse(multi_lang_data),
          description: description,
          name,
          features: JSON.parse(features),
        },
      }
    );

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



exports.getAllSubscriptionPlanForSiteUser = async (req, res) => {
  try {
    const language = req.get("Language");

    const find_plan = await SubscriptinoPlan.aggregate([
      {
        $match: {
          is_active: true,
        },
      },
      {
        $addFields: {
          subscription_info: `$multi_lang_data.${language}`,
          subscription_features: `$features.${language}`,
        },
      },
      // Extract the starting number from "levels"
      {
        $addFields: {
          startLevel: {
            $toInt: {
              $arrayElemAt: [
                { $split: ["$levels", " "] }, 
                0, 
              ],
            },
          },
        },
      },
      {
        $project: {
          subscription_features: 1,
          levels: 1,
          image: 1,
          amount: 1,
          name: 1,
          subscription_info: 1,
          startLevel: 1,
        },
      },
      // Sort by startLevel
      {
        $sort: { startLevel: 1 },
      },
    ]);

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

exports.getAllPlanExport = async (req, res) => {
  try {
    let { sortBy, order, name } = req.query;

    let filter = {};
    if (name) {
      filter.name = {
        $regex: name,
        $options: "i",
      };
    }
    function removeHTMLTags(inputString) {
      return inputString.replace(/<[^>]*>/g, "");
    }

    const find_plan = await SubscriptinoPlan.aggregate([
      {
        $match: filter,
      },
      {
        $lookup: {
          from: "subscription_histories",
          localField: "_id",
          foreignField: "plan_id",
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
          multi_lang_data: 1,
          features: 1,
          name: 1,
          image: 1,
          levels: 1,
          description: 1,
          amount: 1,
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
        Description: removeHTMLTags(it?.description),
        "Monthly Price": it?.amount?.monthly,
        "Yearly Price": it?.amount?.yearly,
        "Total Subscribers": it.totalSubscribers,
        "Total Current Subscribers": it.totalCurrentSubscribers,
        Status: it?.is_active,
      };

      return obj;
    });

    const filePath = "./uploads/images/export/SubscriptionPlan_Export.xlsx";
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
