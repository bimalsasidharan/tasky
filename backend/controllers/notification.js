const { text } = require("express");
const Notification = require("../models/notification");
const ObjectId = require("mongoose").Types.ObjectId;
const HttpError = require("../http-error");
const User = require("../models/user");

exports.get_all_notificationSpesificUser = async (req, res) => {
  try {
    let { language, page, limit } = req.query;
    limit = parseInt(limit);
    let skip = (parseInt(page) - 1) * limit;

    const find_notification = await Notification.aggregate([
      {
        $match: { userId: new ObjectId(req.userId) },
      },

      { $sort: { createdAt: -1 } },
      {
        $skip: skip,
      },
      { $limit: limit },
      {
        $project: {
          userId: 1,
          ctaType: 1,
          actionFor: 1,
          actionId: 1,
          purpose: 1,
          extras: 1,
          isRead: 1,
          isAdmin: 1,
          action_url: 1,
          createdAt: 1,
          body: `$text.${language}`,
        },
      },
    ]);
    await Notification.updateMany(
      { userId: req.userId },
      { $set: { isRead: true } }
    );
    let count = await Notification.countDocuments({
      userId: req.userId,
    });
    res.status(201).send({
      status: true,
      data: find_notification,
      totalCount: count,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.create_notification = async (body, userId, ctaType, action_url) => {
  try {
    const find_notification = await Notification.create({
      userId,
      text: body,
      default_text: body["en"]?.description,
      default_title: body["en"]?.title,
      ctaType,
      action_url,
    });
    return true;
  } catch (error) {
    console.log(error)
    return false;
  }
};

exports.getAllNotification_forAdmin = async (req, res, next) => {
  let {
    page = 1,
    isActive = "",
    dateFrom = new Date(0),
    dateTo = new Date(),
    perPage = 10,
    sortBy = "createdAt",
    order = "desc",
    username,
    title,
    description,
  } = req.query;

  page = parseInt(page, 10);
  perPage = parseInt(perPage, 10);

  if (isNaN(page) || isNaN(perPage) || page < 1 || perPage < 1) {
    return next(
      new HttpError(
        req,
        "Invalid page or perPage value",
        "Page and perPage must be positive integers",
        422
      )
    );
  }

  const MATCH = {
    $match: {
      createdAt: {
        $gte: new Date(dateFrom),
        $lt: new Date(dateTo),
      },
    },
  };
  if (username) {
    let customer_ids = await User.find({
      $or: [
        { firstName: { $regex: username, $options: "i" } },
        { lastName: { $regex: username, $options: "i" } },
        { fullName: { $regex: username, $options: "i" } },
      ],
    }).select({ _id: 1 });
    let ids = customer_ids.map((it) => it._id);
    MATCH.$match.userId = { $in: [...ids] };
  }
  if (description) {
    MATCH.$match.$text = {
      $search: description,
    };
  }
  if (title) {
    MATCH.$match.default_title = {
      $regex: title,
      $options: "i",
    };
  }


  const PROJECT = {
    $project: {
      userId: 1,

      ctaType: 1,
      actionFor: 1,
      actionId: 1,
      purpose: 1,
      extras: 1,
      isRead: 1,
      isAdmin: 1,
      action_url: 1,
      createdAt: 1,
      body: {
        en: "$text.en",
      },
      user: 1,
    },
  };

  const SORT = (field, order) => ({
    $sort: {
      [field || "createdAt"]: order === "desc" ? -1 : 1,
    },
  });

  const LIMIT = (perPage) => ({
    $limit: perPage,
  });

  const SKIP = (page, perPage) => ({
    $skip: (page - 1) * perPage,
  });

  let Notification_data, totalDocuments;
  try {
    const countResult = await Notification.aggregate([
      MATCH,
      { $count: "totalDocuments" },
    ]);

    totalDocuments = countResult.length > 0 ? countResult[0].totalDocuments : 0;

    Notification_data = await Notification.aggregate([
      MATCH,
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
          pipeline: [
            {
              $project: {
                firstName: 1,
                lastName: 1,
                fullName: 1,
              },
            },
          ],
        },
      },
      SORT(sortBy, order),

      SKIP(page, perPage),
      LIMIT(perPage),
      PROJECT,
    ]);
  } catch (err) {
    console.error(err);
    return next(
      new HttpError(
        req,
        "Could not fetch notifications",
        "An error occurred while fetching notifications",
        500
      )
    );
  }

  res.status(200).json({
    status: true,
    message: "Notifications fetched successfully.",
    Notification: Notification_data,
    totalDocuments,
  });
};
