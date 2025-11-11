const SubscriptionHistory = require("../models/SubscriptionHistory");
const user = require("../models/user");
const ExpriencePointSetting = require("../models/exprienceProintSetting");
const moment = require("moment");
const mongoose = require("mongoose");
const Transactions = require("../models/transaction");
const setting = require("../models/setting");
const { createStripCharge } = require("../utils/helper");
const { MESSAGES } = require("../utils/multilanguageConstant");
exports.createSubscription = async (req, res) => {
  try {
    const {
      plan_id,
      amount,
      payment_method,
      type,
      account_type,
      history_key,
      promotion_plan_id,
      validity_days,
      card_id,
    } = req.body;


    if (!amount || !payment_method || !type) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (history_key == "subscription") {
      if (!plan_id) {
        return res.status(400).json({ message: "All fields are required" });
      }
    }
    if (history_key == "promotion") {
      if (!promotion_plan_id) {
        return res.status(400).json({ message: "All fields are required" });
      }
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

      const calculate_in_KM = Math.round(find_miles[0]?.value * 1.60934);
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
        promotion_plan_id,
        expiry_date: { $gt: currentDate.format("YYYY-MM-DD") },
      });
      if (find_promotionPlanUser.length) {
        return res
          .status(400)
          .json({ message: "this plan already taken by another user" });
      }
    }

   

    if (account_type && history_key == "subscription") {
      const find_previous_active_plan = await SubscriptionHistory.findOne({
        user_id: req.userId,
        status: "active",
      });
      if (find_previous_active_plan) {
        find_previous_active_plan.status = "expire";
        await find_previous_active_plan.save();
      }
    }

    let expiry_date, plan_type;
    const today = moment();

    if (type === "monthly") {
      plan_type = "monthly";
      expiry_date = today.add(1, "months");
    } else if (type === "yearly") {
      plan_type = "yearly";
      expiry_date = today.add(1, "years");
    } else if (type === "days") {
      plan_type = "days";
      expiry_date = today.add(parseInt(validity_days), "days");
    } else {
      return res.status(400).json({ message: "Invalid subscription type" });
    }

    const formattedExpiryDate = expiry_date.format("YYYY-MM-DD");

    let extras = {};
    if (promotion_plan_id) {
      extras.promotion_plan_id = promotion_plan_id;
    }
    if (plan_id) {
      extras.plan_id = plan_id;
    }

    const charge = await createStripCharge(
      amount,
      req?.userdata?.stripe_customer_id,
      card_id
    );

    if (!charge) {
      return res.status(501).send({
        message: MESSAGES[language]["SOMETHING_WENT_WRONG"],
        status: false,
      });
    }

    const transaction_id = charge?.id || "mock_transaction_id";

    const create_subscription = await SubscriptionHistory.create({
      ...extras,
      user_id: req.userId,
      expiry_date: formattedExpiryDate,
      amount,
      payment_method: charge?.source?.object || "card",
      plan_type,
      status: "active",
      history_key,
    });
    let transactiondata = {};
    if (create_subscription) {
      let find_user;
      let userSubscriptionInfo, userPromotion_PlanInfo;
      if (account_type && history_key == "subscription") {
        const findExpreiencePoint = await ExpriencePointSetting.findOne({
          account_type,
        }).sort({ point: 1 });
        if (findExpreiencePoint) {
          find_user = await user
            .findOne({ _id: req.userId })
            .populate({
              path: "services.category",
              model: "Category",
              populate: {
                path: "subcategories",
                model: "Subcategory",
              },
            })
            .populate({
              path: "services.subCategory",
              model: "Subcategory",
              populate: {
                path: "category_id",
                model: "Category",
                populate: {
                  path: "subcategories",
                  model: "Subcategory",
                },
              },
            });
          if (find_user) {
            find_user.total_exp_points =
              findExpreiencePoint?.point +
              find_user.afterSubscriptionEarn_exp_point;
            find_user.exprience_level = findExpreiencePoint?.level;
            find_user.exprience_type = findExpreiencePoint?.account_type;
            find_user.is_subscription = true;
            await find_user.save();
          }
        }
        find_user.profilePic =
          find_user.profilePic != undefined
            ? `${process.env.BACKEND_URL}/${find_user.profilePic}`
            : null;
        userSubscriptionInfo = await SubscriptionHistory.findOne({
          _id: create_subscription._id,
        }).populate("plan_id", "name");
        transactiondata.subscription_plan_id = plan_id;

        transactiondata.description = {
          en: "Subscripton plan purchased",
          ar: "تم شراء خطة الاشتراك",
        };
      }

      if (history_key == "promotion") {
        userPromotion_PlanInfo = await SubscriptionHistory.find({
          user_id: req.userId,
          status: "active",

          history_key: "promotion",
        }).populate("promotion_plan_id", "name");
        transactiondata.promotion_plan_id = promotion_plan_id;
        transactiondata.description = {
          en: "Promotion plan purchased",
          ar: "تم شراء خطة الترويج",
        };
      }

      transactiondata = {
        key: history_key,
        status: charge?.status == "succeeded" ? "completed" : "canceled",
        sender: req.userId,
        payment_method: charge?.source?.object || "card",
        amount,
        transaction_id,

        ...transactiondata,
      };
      const create_Transaction_history = await Transactions.create(
        transactiondata
      );
      return res.status(201).json({
        status: true,
        message: "You have successfully subscribed.",
        userSubscriptionInfo,
        user_updated_data: find_user,
        userPromotion_PlanInfo,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};
