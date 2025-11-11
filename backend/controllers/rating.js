const Review = require("../models/rating");
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");
const moment = require("moment");
const User = require("../models/user");
const JobModel = require("../models/job");
const EmailTemplate = require("../models/emailTemplate");
const { get_notification_templateByName } = require("./notificationTemplate");
const { create_notification } = require("./notification");
const mongoose = require("mongoose");
const {
  decodeEntities,
  emailSendNew,
  createPointHistory,
} = require("../utils/helper");
const { MESSAGES } = require("../utils/multilanguageConstant");
const XpPoints = require("../models/xp_points");
const ExpriencePointSetting = require("../models/exprienceProintSetting");

exports.createRating = async (req, res) => {
  try {
    const { job_id, rating, review, language } = req.body;

    const findJob = await JobModel.findOne({ _id: job_id }).populate(
      "award_provider assign_sub_provider"
    );
    let count_points = 0;
    const findprovider = await User.findOne({
      _id: findJob?.award_provider?._id,
    });
    const findStarPoints = await XpPoints.findOne({
      action: rating.toString(),
      key: "receiving_stars",
    });
    count_points += findStarPoints.point;
    createPointHistory(
      findprovider?._id,
      findStarPoints._id,
      findStarPoints.point
    );

    if (review) {
      const findReviewPoints = await XpPoints.findOne({
        action: "writing_review",
      });
      count_points += findReviewPoints.point;
      createPointHistory(
        findprovider?._id,
        findReviewPoints._id,
        findReviewPoints.point
      );
    }

    if (findprovider?.is_subscription) {
      findprovider.afterSubscriptionEarn_exp_point += count_points;
    }
    findprovider.total_exp_points +=
      findprovider.afterSubscriptionEarn_exp_point;

    const find_level = await ExpriencePointSetting.findOne({
      point: { $gte: findprovider.total_exp_points },
    }).sort({ point: 1 });
    findprovider.exprience_level = find_level?.level || 60;
    findprovider.exprience_type = find_level?.account_type;

    await findprovider.save();

    if (findJob) {
      const create_rating = await Review.create({
        customer_id: req.userId,
        provider_id: findJob.award_provider._id,
        rating,
        reviews: review,
        job_id,
      });
      findJob.is_rating = true;
      await findJob.save();
      const find_Job = await JobModel.aggregate([
        {
          $match: {
            _id: mongoose.Types.ObjectId(job_id),
          },
        },
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            as: "categoryContent",
          },
        },
        {
          $addFields: {
            categoryContent: {
              $filter: {
                input: { $arrayElemAt: ["$categoryContent.content", 0] },
                as: "contentItem",
                cond: { $eq: ["$$contentItem.language_Id", language] },
              },
            },
          },
        },
        {
          $lookup: {
            from: "subcategories",
            localField: "subcategory",
            foreignField: "_id",
            as: "subcategoryContent",
          },
        },
        {
          $addFields: {
            subcategorycontent: {
              $filter: {
                input: { $arrayElemAt: ["$subcategoryContent.content", 0] },
                as: "contentItem",
                cond: { $eq: ["$$contentItem.language_Id", language] },
              },
            },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "user_id",
            foreignField: "_id",

         
            as: "user",
          },
        },
        {
          $project: {
            subcategoryContent: 0,
          },
        },
      ]);
      if (create_rating) {
        let emailTemplate;
        let job_alert_provider_template;

        const notification_template_provider =
          await get_notification_templateByName(
            "Rating Mail To Provider",
            find_Job[0],
            findJob.award_provider,
            find_Job[0]?.user[0]
          );

        let link_path =
          process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";

        create_notification(
          notification_template_provider,
          findJob.award_provider._id,
          "link",
          `${link_path}/${findJob._id}`
        );
        const notification_templatesub_provider =
          await get_notification_templateByName(
            "Rating Mail To Provider",
            find_Job[0],
            findJob?.assign_sub_provider,
            find_Job[0]?.user[0]
          );
        if (findJob?.assign_sub_provider) {
          create_notification(
            notification_templatesub_provider,
            findJob?.assign_sub_provider?._id,
            "link",
            `${link_path}/${findJob._id}`
          );
        }

        try {
          emailTemplate = await EmailTemplate.findOne({
            name: "Rating Mail To Provider",
          });
        } catch (err) {
          const error = new HttpError(
            req,
            new Error().stack.split("at ")[1].trim(),
            "Something went wrong #b",
            500
          );
          return next(error);
        }

        let job_alert_message = emailTemplate.body;

        job_alert_message = job_alert_message.replace(
          /\{JOB_Number\}/g,
          find_Job[0]?.job_id
        );
        job_alert_message = job_alert_message.replace(
          /\{PROVIDER_EMAIL\}/g,
          findJob?.award_provider.email
        );
        job_alert_message = job_alert_message.replace(
          /\{PROVIDER_NAME\}/g,
          findJob?.award_provider?.firstName +
            " " +
            findJob?.award_provider?.lastName
        );
        job_alert_message = job_alert_message.replace(
          /\{CUSTOMER_NAME\}/g,
          find_Job[0]?.user[0]?.firstName + " " + find_Job[0].user[0]?.lastName
        );
        job_alert_message = job_alert_message.replace(
          /\{CUSTOMER_EMAIL\}/g,
          find_Job[0]?.user[0]?.email
        );

        job_alert_message = job_alert_message.replace(
          /\{TITLE\}/g,
          find_Job[0]?.title
        );
        job_alert_message = job_alert_message.replace(
          /\{STREET_NAME\}/g,
          find_Job[0]?.street_name
        );
     
        if (find_Job[0]?.subcategorycontent) {
          job_alert_message = job_alert_message.replace(
            /\{SUBCATEGORY\}/g,
            find_Job[0]?.subcategorycontent[0]?.name
          );
        }

        job_alert_message = job_alert_message.replace(
          /\{CATEGORY\}/g,
          find_Job[0]?.categoryContent
            ? find_Job[0]?.categoryContent[0]?.name
            : "Other"
        );
        job_alert_message = job_alert_message.replace(
          /\{JOB_QUOTE\}/g,
          find_Job[0]?.job_quote
        );
        job_alert_message = job_alert_message.replace(
          /\{TIME\}/g,
          find_Job[0]?.time
            ? find_Job[0]?.time?.days + "days"
            : find_Job[0]?.time?.minutes
            ? find_Job[0]?.time?.minutes + "minutes"
            : find_Job[0]?.time?.hours
            ? find_Job[0]?.time?.hours + "hours"
            : ""
        );
        job_alert_message = job_alert_message.replace(
          /\{JOB_LOCATION\}/g,
          find_Job[0]?.job_location
        );
        job_alert_message = job_alert_message.replace(
          /\{COUNTRY\}/g,
          find_Job[0]?.country
        );
        job_alert_message = job_alert_message.replace(
          /\{CITY\}/g,
          find_Job[0]?.city
        );
        job_alert_message = job_alert_message.replace(
          /\{POSTAL_CODE\}/g,
          find_Job[0]?.postal_code
        );
        job_alert_message = job_alert_message.replace(
          /\{DESCRIPTION\}/g,
          find_Job[0]?.description
        );
        job_alert_message = job_alert_message.replace(
          /\{BUDGET\}/g,
          find_Job[0]?.budget
        );
        job_alert_message = decodeEntities(job_alert_message);
        let job_alert_subject = emailTemplate.subject;

        if (findJob?.award_provider?.notificationSettings?.isJobUpdates) {
          emailSendNew(
            findJob?.award_provider?.email,
            job_alert_subject,
            job_alert_message
          );
        }
        res.status(201).send({
          status: true,
          userid: findJob.award_provider._id,
          message: MESSAGES[language].RATING_SUCCESSFULLY,
        });
      }
    } else {
      res.status(201).send({
        status: false,
        message: MESSAGES[language].JOB_NOT_FOUND,
      });
    }
  } catch (error) {
    res.status(501).send({
      status: false,
      msg: error.message,
    });
  }
};

exports.exportReviewsToExcel = async (req, res) => {
  try {
    const {
      customer,
      service_provider,
      job_no,
      dateFrom,
      dateTo,
      rating,
      review,
      sortBy,
      order,
      page,
      size,
    } = req.query;
    let filter = {};
    const skip = (page - 1) * size;
    if (customer) {
      let customer_ids = await User.find({
        role: "customer",
        $or: [
          { firstName: { $regex: customer, $options: "i" } },
          { lastName: { $regex: customer, $options: "i" } },
          { fullName: { $regex: customer, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = customer_ids.map((it) => it._id);
      filter.customer_id = { $in: [...ids] };
    }
    if (service_provider) {
      let provider_ids = await User.find({
        role: "provider",
        $or: [
          { firstName: { $regex: service_provider, $options: "i" } },
          { lastName: { $regex: service_provider, $options: "i" } },
          { fullName: { $regex: service_provider, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = provider_ids.map((it) => it._id);
      filter.provider_id = { $in: [...ids] };
    }
    if (dateFrom && dateTo) {
      filter.createdAt = {
        $gte: moment(dateFrom).startOf("day").toDate(),
        $lte: moment(dateTo).endOf("day").toDate(),
      };
    }
    if (rating) {
      filter.rating = rating;
    }
    if (review) {
      filter.reviews = review;
    }


    const hasFilter = Object.keys(filter).length > 0;

    const reviews = await Review.aggregate([
    
      ...(hasFilter
        ? [
            {
              $match: filter, 
            },
          ]
        : []),

      {
        $lookup: {
          from: "jobs", 
          localField: "job_id",
          foreignField: "_id",
          as: "job_id", 
        },
      },
      {
        $lookup: {
          from: "users", 
          localField: "provider_id",
          foreignField: "_id",
          as: "provider_id", 
        },
      },
      {
        $lookup: {
          from: "users", 
          localField: "customer_id",
          foreignField: "_id",
          as: "customer_id", 
        },
      },
      {
        $unwind: {
          path: "$job_id",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$provider_id",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$customer_id",

          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {
          [sortBy]: order === "asc" ? 1 : -1, 
        },
      },
    ]);

    const data = reviews.map((val) => ({
      ID: val._id.toString(),
      "Customer ID": val.customer_id?.fullName,
      "Provider ID": val.provider_id?.fullName,
      "Job ID": val.job_id?.job_id,
      Rating: val.rating,
      Reviews: val.reviews,
      "Created On": val.createdAt.toString(),
    }));
    let filePath = "./uploads/images/export/Reviews_Export.xlsx";
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reviews");

    XLSX.writeFile(workbook, filePath);
    res.download(filePath);
  } catch (error) {
    console.error("Error exporting to Excel:", error);
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_allReviews = async (req, res) => {
  try {
    const {
      customer,
      service_provider,
      job_no,
      dateFrom,
      dateTo,
      rating,
      review,
      sortBy,
      order,
      page,
      limit,
    } = req.query;
    let filter = {};
    const skip = (page - 1) * limit;
    if (customer) {
      let customer_ids = await User.find({
        role: "customer",
        $or: [
          { firstName: { $regex: customer, $options: "i" } },
          { lastName: { $regex: customer, $options: "i" } },
          { fullName: { $regex: customer, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = customer_ids.map((it) => it._id);
      filter.customer_id = { $in: [...ids] };
    }
    if (service_provider) {
      let provider_ids = await User.find({
        role: "provider",
        $or: [
          { firstName: { $regex: service_provider, $options: "i" } },
          { lastName: { $regex: service_provider, $options: "i" } },
          { fullName: { $regex: service_provider, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = provider_ids.map((it) => it._id);
      filter.provider_id = { $in: [...ids] };
    }
    if (dateFrom && dateTo) {
      filter.createdAt = {
        $gte: moment(dateFrom).startOf("day").toDate(),
        $lte: moment(dateTo).endOf("day").toDate(),
      };
    }

    if (job_no) {
      const findjobs = await JobModel.find({ job_id: job_no });
      filter.job_id = findjobs.map((it) => it._id);
    }
    if (rating) {
      filter.rating = rating;
    }
    if (review) {
      filter.$text = { $search: review };
    }

    const hasFilter = Object.keys(filter).length > 0;

    const reviews = await Review.aggregate([
      ...(hasFilter
        ? [
            {
              $match: filter, 
            },
          ]
        : []),

      {
        $lookup: {
          from: "jobs", 
          localField: "job_id",
          foreignField: "_id",
          as: "job_id", 
        },
      },
      {
        $lookup: {
          from: "users", 
          localField: "provider_id",
          foreignField: "_id",
          as: "provider_id", 
        },
      },
      {
        $lookup: {
          from: "users", 
          localField: "customer_id",
          foreignField: "_id",
          as: "customer_id", 
        },
      },
      {
        $unwind: {
          path: "$job_id",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$provider_id",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$customer_id",

          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {
          [sortBy]: order === "asc" ? 1 : -1, 
        },
      },
      {
        $skip: parseInt(skip), 
      },
      {
        $limit: parseInt(limit), 
      },
    ]);

    const count = await Review.countDocuments(filter);

    res.status(201).send({
      status: true,
      message: "review fetch succesfully",
      data: reviews,
      totalDocuments: count,
    });
  } catch (error) {
    console.error("Error exporting to Excel:", error);
    res.status(501).send({
      status: false,
      msg: error.message,
    });
  }
};

exports.deleterating = async (req, res) => {
  try {
    const { id } = req.body;
    const find_review = await Review.findOne({ _id: id });
    if (find_review) {
      await Review.deleteOne({ _id: id });
      return res.status(201).send({
        status: true,
        message: "Review delete successfully",
        id,
      });
    }
    return res.status(201).send({
      status: false,
      message: "Review not found",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getratingByRatingNumber = async (req, res) => {
  try {
    const { rating, user_id } = req.query;
    let find_review;
    if (rating) {
      find_review = await Review.find({
        provider_id: user_id,
        rating: { $gte: parseInt(rating), $lt: parseInt(rating) + 1 },
      }).populate("customer_id");
    } else {
      find_review = await Review.find({
        provider_id: user_id,
      }).populate("customer_id");
    }

    return res.status(200).send({
      status: true,
      data: find_review,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
