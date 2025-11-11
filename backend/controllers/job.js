const JobModel = require("../models/job");
const Subcategory = require("../models/home/subcategory");
const mongoose = require("mongoose");
const Category = require("../models/home/category");
const JobBidModel = require("../models/job_bid");
const User = require("../models/user");
const SubscriptionHistory = require("../models/SubscriptionHistory");

const {
  generateRandomId,
  emailSend,
  decodeEntities,
  emailSendNew,
  getJobEmailTemplate,
  createPointHistory,
  createStripCharge,
} = require("../utils/helper");
const HttpError = require("../http-error");
const EmailTemplate = require("../models/emailTemplate");
const moment = require("moment");
const user = require("../models/user");
const { get_notification_templateByName } = require("./notificationTemplate");
const { create_notification } = require("./notification");
const { MESSAGES } = require("../utils/multilanguageConstant");
const XpPoints = require("../models/xp_points");
const ExpriencePointSetting = require("../models/exprienceProintSetting");
const referalEarning = require("../models/referalEarning");
const PointHistory = require("../models/pointsHistory");
const { commanSettingFetch } = require("./setting");
const Transactions = require("../models/transaction");
const friendConversation = require("../models/friendConversation");
const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");
exports.createJobPost = async (req, res, next) => {
  try {
    const {
      title,
      category,
      subcategory,
      job_quote,
      time,
      job_location,
      street_name,
      country,
      city,
      postal_code,
      description,
      budget,
      language,
      state,
      provider,
      longitude,
      latitude,
      service_location,
      other_type = false,
      nda_check,
      book_Provider_id,
    } = req.body;

    let media = [],
      media_name = [],
      downloadLinks = [];

    if (req.files.length) {
      media = req.files.map((it) => it.path);
      media_name = req.filename.map((it) => it.originalname);
      downloadLinks = req.files.map((it) => `jobs/download/${it.filename}`);
    }

    let create_data = {
      user_id: req.userId,
      job_id: generateRandomId(),
      title,
      category,
      subcategory,
      job_quote: JSON.parse(job_quote),
      time: JSON.parse(time),
      job_location,
      street_name,

      budget,

      description,
      job_status: "submitted",
      media,
      media_name,
      downloadLinks,
      other_type,
      service_location,
      nda: nda_check,
    };
    if (service_location == "Local") {
      create_data = {
        ...create_data,
        location: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        city,
        country: country,
        state,
        postal_code,
        book_Provider_id: book_Provider_id,
      };
    }

    const createjobpost = await JobModel.create(create_data);

    const findjob = await JobModel.aggregate([
      {
        $match: {
          _id: mongoose.Types.ObjectId(createjobpost._id),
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

    let emailTemplate;
    let job_alert_provider_template;

    try {
      emailTemplate = await EmailTemplate.findOne({
        name: "Job Submitted Mail To Customer",
      });
      job_alert_provider_template = await EmailTemplate.findOne({
        name: "New Job Received Mail To Provider",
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

    if (createjobpost) {
      const findCustomer = await User.findOne({ _id: req.userId });
      if (findCustomer) {
        let count_points = 0;
        const findServicePoints = await XpPoints.findOne({
          action: "posting_service",
          key: "post",
        });
        createPointHistory(
          findCustomer._id,
          findServicePoints._id,
          findServicePoints.point
        );
        count_points += findServicePoints?.point;
      const findprice_rangePoints = await getPriceRange_point(
          parseInt(budget)
        );
        createPointHistory(
          findCustomer._id,
          findprice_rangePoints?._id,
          findprice_rangePoints?.point
        );


        if (findprice_rangePoints) {
          count_points += findprice_rangePoints?.point;
        }
        let total_level_points = 0;
        if (findCustomer?.is_subscription) {
          findCustomer.afterSubscriptionEarn_exp_point += count_points;
        }
        findCustomer.total_exp_points +=
          findCustomer.afterSubscriptionEarn_exp_point;
        const find_level = await ExpriencePointSetting.findOne({
          point: { $gte: findCustomer?.total_exp_points },
        }).sort({ point: 1 });
        findCustomer.exprience_level = find_level?.level || 60;
        findCustomer.exprience_type = find_level?.account_type;
        await findCustomer.save();
      }

      let find_Provider;
      if (provider != "" && provider != undefined) {
        find_Provider = await user.findOne({ _id: provider });
      }

      let message = emailTemplate.body;
      let job_alert_message = job_alert_provider_template.body;
     

      message = message.replace(/\{JOB_Number\}/g, findjob[0]?.job_id);
      message = message.replace(/\{PROVIDER_EMAIL\}/g, req.userdata.email);
      message = message.replace(
        /\{PROVIDER_NAME\}/g,
        find_Provider?.firstName + " " + find_Provider?.lastName
      );
      message = message.replace(
        /\{CUSTOMER_NAME\}/g,
        findjob[0]?.user[0]?.firstName + " " + findjob[0].user[0]?.lastName
      );
      message = message.replace(
        /\{CUSTOMER_EMAIL\}/g,
        findjob[0]?.user[0]?.email
      );

      message = message.replace(/\{TITLE\}/g, findjob[0]?.title);
      message = message.replace(/\{STREET_NAME\}/g, findjob[0]?.street_name);
   
      if (findjob[0]?.subcategorycontent && findjob[0]?.categoryContent) {
        message = message.replace(
          /\{SUBCATEGORY\}/g,
          findjob[0]?.subcategorycontent[0]?.name
        );
      }
      message = message.replace(
        /\{CATEGORY\}/g,
        findjob[0]?.categoryContent ? findjob[0]?.categoryContent[0]?.name : ""
      );
      message = message.replace(/\{JOB_QUOTE\}/g, findjob[0]?.job_quote);
      message = message.replace(
        /\{TIME\}/g,
        findjob[0]?.time
          ? findjob[0]?.time?.days + "days"
          : findjob[0]?.time?.minutes
          ? findjob[0]?.time?.minutes + "minutes"
          : findjob[0]?.time?.hours
          ? findjob[0]?.time?.hours + "hours"
          : ""
      );
      message = message.replace(/\{JOB_LOCATION\}/g, findjob[0]?.job_location);
      message = message.replace(/\{COUNTRY\}/g, findjob[0]?.country);
      message = message.replace(/\{CITY\}/g, findjob[0]?.city);
      message = message.replace(/\{POSTAL_CODE\}/g, findjob[0]?.postal_code);
      message = message.replace(/\{DESCRIPTION\}/g, findjob[0]?.description);
      message = message.replace(/\{BUDGET\}/g, findjob[0]?.budget);
      if (find_Provider) {
        let link_path =
          process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";
        const notification_template_provider =
          await get_notification_templateByName(
            "New Job Received Mail To Provider",
            findjob[0],
            find_Provider,
            findjob[0].user[0]
          );

        if (notification_template_provider) {
          create_notification(
            notification_template_provider,
            find_Provider._id,
            "link",
            `${link_path}/${findjob[0]._id}`
          );
        }

        job_alert_message = job_alert_message.replace(/\{TITLE\}/g, title);
        job_alert_message = job_alert_message.replace(
          /\{STREET_NAME\}/g,
          street_name
        );

        job_alert_message = job_alert_message.replace(
          /\{PROVIDER_NAME\}/g,
          find_Provider?.firstName + " " + find_Provider?.lastName
        );
        job_alert_message = job_alert_message.replace(
          /\{CUSTOMER_NAME\}/g,
          findjob[0]?.user[0]?.firstName + " " + findjob[0].user[0]?.lastName
        );
        job_alert_message = job_alert_message.replace(
          /\{NAME\}/g,
          find_Provider?.firstName + " " + find_Provider?.lastName
        );
        if (findjob[0]?.subcategorycontent) {
          job_alert_message = job_alert_message.replace(
            /\{SUBCATEGORY\}/g,
            findjob[0]?.subcategorycontent[0]?.name
          );
        }
        job_alert_message = job_alert_message.replace(
          /\{CATEGORY\}/g,
          findjob[0]?.categoryContent
            ? findjob[0]?.categoryContent[0]?.name
            : "Other"
        );
        job_alert_message = job_alert_message.replace(
          /\{JOB_QUOTE\}/g,
          job_quote
        );
        job_alert_message = job_alert_message.replace(
          /\{TIME\}/g,
          JSON.parse(time).days
            ? JSON.parse(time).days + "days"
            : JSON.parse(time).minutes
            ? JSON.parse(time).minutes + "minutes"
            : JSON.parse(time).hours
            ? JSON.parse(time).hours + "hours"
            : ""
        );
        job_alert_message = job_alert_message.replace(
          /\{JOB_LOCATION\}/g,
          job_location
        );
        job_alert_message = job_alert_message.replace(/\{COUNTRY\}/g, country);
        job_alert_message = job_alert_message.replace(/\{CITY\}/g, city);
        job_alert_message = job_alert_message.replace(
          /\{POSTAL_CODE\}/g,
          postal_code
        );
        job_alert_message = job_alert_message.replace(
          /\{DESCRIPTION\}/g,
          description
        );
        job_alert_message = job_alert_message.replace(/\{BUDGET\}/g, budget);

        job_alert_message = decodeEntities(job_alert_message);
      }

      message = decodeEntities(message);

      const subject = emailTemplate.subject;
      let job_alert_subject = job_alert_provider_template.subject;

    

      const notification_template_customer =
        await get_notification_templateByName(
          "Job Submitted Mail To Customer",
          findjob[0],
          find_Provider,
          findjob[0].user[0]
        );
      let link_path =
        process.env.CUSTOMER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";
      if (notification_template_customer) {
        create_notification(
          notification_template_customer,
          req.userId,
          "link",
          `${link_path}/${createjobpost._id}`
        );
      }
      if (req?.userdata?.notificationSettings?.isJobUpdates) {
        emailSendNew(req?.userdata?.email, subject, message);
      }

      if (find_Provider) {
        if (find_Provider?.notificationSettings?.isJobUpdates) {
          emailSendNew(
            find_Provider?.email,
            job_alert_subject,
            job_alert_message
          );
        }
      }
      return res.status(201).send({
        status: true,
        data: findjob,
        message: MESSAGES[language].JOB_POST_SUCCESSFULLY,
      });
    }
    return res.status(201).send({
      status: false,
      message: MESSAGES[language].SOMETHING_WENT_WRONG,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.editJobPost = async (req, res) => {
  try {
    let {
      title,
      category,
      subcategory,
      job_quote,
      time,
      job_location,
      street_name,
      country,
      city,
      postal_code,
      budget,
      description,
      id,
      is_file_remove,
      removeFiles,
      service_location,
      latitude,
      longitude,
      state,
      nda_check,
    } = req.body;
    const language = req.get("Language");
    removeFiles = JSON.parse(removeFiles);
    const findjob = await JobModel.findOne({ _id: id });

    if (!findjob) {
      return res.status(201).send({
        status: false,
        message: "job not found",
      });
    }

    if (findjob?.total_bid_receive > 0) {
      return res.status(201).send({
        status: false,
        message:
          "you are not edit this job because user submitted bid on this job",
      });
    }

    let media = [],
      media_name = [],
      downloadLinks = [];

    if (req.files.length) {
      media = req.files.map((it) => it.path);
      media_name = req?.filename?.map((it) => it?.originalname);
      downloadLinks = req.files.map((it) => `jobs/download/${it.filename}`);
    }
    let filtmedia_name = findjob.media_name,
      filtmedia = findjob.media,
      filtDownload = findjob.downloadLinks;
    if (removeFiles.length) {
      filtmedia_name = findjob.media_name.filter(
        (_, index) => !removeFiles.includes(index)
      );
      filtmedia = findjob.media.filter(
        (_, index) => !removeFiles.includes(index)
      );
      filtDownload = findjob.downloadLinks.filter(
        (_, index) => !removeFiles.includes(index)
      );
   
    }


    let update_data = {
      title,
      category,
      subcategory,
      job_quote: JSON.parse(job_quote),
      time: JSON.parse(time),

      budget,

      description,
      media: [...filtmedia, ...media],
      media_name: [...filtmedia_name, ...media_name],
      downloadLinks: [...filtDownload, ...downloadLinks],
      service_location,
      state: state.trim(),
      city: city.trim(),
      postal_code: postal_code.trim(),
      country: country.trim(),
      job_location: job_location.trim(),
      street_name: street_name.trim(),
      nda: nda_check,
    };
    if (service_location == "Local") {
      update_data = {
        ...update_data,
        location: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
      };
    }

    const editjobpost = await JobModel.findByIdAndUpdate(
      { _id: id },
      {
        $set: update_data,
      },
      { new: true }
    );
    return res.status(201).send({
      status: true,
      data: editjobpost,
      message: MESSAGES[language].JOB_POST_UPDATE_SUCCESSFULLY,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getJobPost = async (req, res) => {
  try {
    const { job_status, page = 1, limit = 8, language } = req.query;
    let skip = (parseInt(page) - 1) * parseInt(limit);
    let filter = { user_id: mongoose.Types.ObjectId(req.userId) };

    let fetch_aword_provider = {};

    let pipeline = [
      { $match: filter },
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
          content: {
            $filter: {
              input: { $arrayElemAt: ["$subcategoryContent.content", 0] },
              as: "contentItem",
              cond: { $eq: ["$$contentItem.language_Id", language] },
            },
          },
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $project: {
          subcategoryContent: 0,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: parseInt(limit),
      },
    ];

    if (job_status === "in_process") {
      pipeline.push({
        $lookup: {
          from: "users",
          localField: "award_provider",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "reviews",
                localField: "_id",
                foreignField: "provider_id",
                as: "rating",
              },
            },
            {
              $unwind: {
                path: "$rating",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $group: {
                _id: null,
                firstName: { $first: "$firstName" },
                lastName: { $first: "$lastName" },
                fullName: { $first: "$fullName" },
                role: { $first: "$role" },
                contact: { $first: "$contact" },
                email: { $first: "$email" },
                exprience_level: { $first: "$exprience_level" },
                exprience_type: { $first: "$exprience_type" },
                services: { $first: "$services" },
                profilePic: { $first: "$profilePic" },
                count: {
                  $sum: { $cond: [{ $ifNull: ["$rating", false] }, 1, 0] },
                },
                ratingSum: {
                  $sum: {
                    $cond: [
                      { $ifNull: ["$rating.rating", false] },
                      "$rating.rating",
                      0,
                    ],
                  },
                },
              },
            },
            {
              $addFields: {
                averageRating: {
                  $cond: {
                    if: { $gt: ["$count", 0] },
                    then: { $divide: ["$ratingSum", "$count"] },
                    else: null,
                  },
                },
              },
            },
          ],
          as: "provider",
        },
      });
      filter.job_status = "in_process";
    } else if (job_status === "submitted") {
      filter.job_status = { $in: ["submitted", "bid_submitted"] };
    } else if (job_status === "completed") {
      pipeline.push({
        $lookup: {
          from: "users",
          localField: "award_provider",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "reviews",
                localField: "_id",
                foreignField: "provider_id",
                as: "rating",
              },
            },
            {
              $unwind: {
                path: "$rating",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $group: {
                _id: null,
                firstName: { $first: "$firstName" },
                lastName: { $first: "$lastName" },
                fullName: { $first: "$fullName" },
                role: { $first: "$role" },
                contact: { $first: "$contact" },
                email: { $first: "$email" },
                exprience_level: { $first: "$exprience_level" },
                exprience_type: { $first: "$exprience_type" },
                services: { $first: "$services" },
                profilePic: { $first: "$profilePic" },
                count: {
                  $sum: { $cond: [{ $ifNull: ["$rating", false] }, 1, 0] },
                },
                ratingSum: {
                  $sum: {
                    $cond: [
                      { $ifNull: ["$rating.rating", false] },
                      "$rating.rating",
                      0,
                    ],
                  },
                },
              },
            },
            {
              $addFields: {
                averageRating: {
                  $cond: {
                    if: { $gt: ["$count", 0] },
                    then: { $divide: ["$ratingSum", "$count"] },
                    else: null,
                  },
                },
              },
            },
          ],
          as: "provider",
        },
      });
      filter.job_status = "completed";
    } else if (job_status === "cancelled") {
      filter.job_status = "cancelled";
    }

    if (Object.keys(filter).length > 1) {
      pipeline[0] = { $match: filter };
    }

    const findjob = await JobModel.aggregate(pipeline);
  
    const totalCountQuery = await JobModel.aggregate([
      {
        $match: filter,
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
          content: {
            $filter: {
              input: { $arrayElemAt: ["$subcategoryContent.content", 0] },
              as: "contentItem",
              cond: { $eq: ["$$contentItem.language_Id", language] },
            },
          },
        },
      },
      {
        $count: "totalCount",
      },
    ]);

    const totalCount =
      totalCountQuery.length > 0 ? totalCountQuery[0].totalCount : 0;

    return res.status(200).send({
      status: true,
      data: findjob,
      totalCount: totalCount,
      message: "Job fetch successfully",
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getdetailsJobPost = async (req, res) => {
  try {
    const { language } = req.query;
    const { id } = req.params;
    let filter = {
      _id: mongoose.Types.ObjectId(id),
    };
    if (req.userdata.role == "customer") {
      filter.user_id = mongoose.Types.ObjectId(req.userId);
    }
    if (req.userdata.role == "provider") {
      filter.award_provider = mongoose.Types.ObjectId(req.userId);
    }

    const findjob = await JobModel.aggregate([
      {
    
        $match: filter,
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

    if (findjob?.length) {
      let find_job_bid = [],
        awarded_bid;
      if (!findjob[0]?.award_provider) {
        
        let pipeline = [];
       

        find_job_bid = await JobBidModel.aggregate([
          {
            $match: {
              job_id: new mongoose.Types.ObjectId(id),
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "provider_id",
              foreignField: "_id",
              pipeline: [
                {
                  $lookup: {
                    from: "reviews",
                    localField: "_id",
                    foreignField: "provider_id",
                    as: "rating",
                  },
                },
                {
                  $unwind: {
                    path: "$rating",
                    preserveNullAndEmptyArrays: true,
                  },
                },
                {
                  $group: {
                    _id: null,
                    firstName: { $first: "$firstName" },
                    lastName: { $first: "$lastName" },
                    fullName: { $first: "$fullName" },
                    role: { $first: "$role" },
                    contact: { $first: "$contact" },
                    email: { $first: "$email" },
                    exprience_level: { $first: "$exprience_level" },
                    exprience_type: { $first: "$exprience_type" },
                    services: { $first: "$services" },
                    profilePic: { $first: "$profilePic" },
                    count: {
                      $sum: { $cond: [{ $ifNull: ["$rating", false] }, 1, 0] },
                    },
                    u_id: { $first: "$_id" },
                    ratingSum: {
                      $sum: {
                        $cond: [
                          { $ifNull: ["$rating.rating", false] },
                          "$rating.rating",
                          0,
                        ],
                      },
                    },
                  },
                },
                {
                  $addFields: {
                    averageRating: {
                      $cond: {
                        if: { $gt: ["$count", 0] },
                        then: { $divide: ["$ratingSum", "$count"] },
                        else: null,
                      },
                    },
                  },
                },
              ],
              as: "provider_id",
            },
          },
          {
            $unwind: {
              path: "$provider_id",
              preserveNullAndEmptyArrays: true,
            },
          },
        ]);

      } else {
      
        awarded_bid = await JobBidModel.aggregate([
          {
            $match: {
              job_id: new mongoose.Types.ObjectId(id),
              provider_id: new mongoose.Types.ObjectId(
                findjob[0].award_provider
              ),
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "provider_id",
              foreignField: "_id",
              pipeline: [
                {
                  $lookup: {
                    from: "reviews",
                    localField: "_id",
                    foreignField: "provider_id",
                    pipeline: [
                      {
                        $group: {
                          _id: null,
                          totalRating: { $sum: "$rating" },
                          count: { $sum: 1 },
                        },
                      },
                      {
                        $addFields: {
                          averageRating: {
                            $cond: {
                              if: { $gt: ["$count", 0] },
                              then: { $divide: ["$totalRating", "$count"] },
                              else: 0,
                            },
                          },
                        },
                      },
                      {
                        $addFields: {
                          averageReview: {
                            $cond: {
                              if: { $ne: ["$reviews", ""] },
                              then: 1,
                              else: 0,
                            },
                          },
                        },
                      },
                    ],
                    as: "reviews",
                  },
                },
            
                {
                  $project: {
                    firstName: 1,
                    lastName: 1,
                    fullName: 1,
                    role: 1,
                    contact: 1,
                    email: 1,
                    services: 1,
                    averageRating: 1,
                    exprience_level: 1,
                    exprience_type: 1,
                    profilePic: 1,
                    reviews: { $arrayElemAt: ["$reviews", 0] },
                    averageReview: 1,
                  },
                },
              ],
              as: "provider",
            },
          },
          {
            $unwind: {
              path: "$provider",
              preserveNullAndEmptyArrays: true, 
            },
          },
        ]);
      }

      return res.status(200).send({
        status: true,
        data: findjob?.length ? findjob[0] : null,
        job_bid: find_job_bid,
        awarded_bid: awarded_bid?.length && awarded_bid[0],
        message: "Job fetch successfully",
      });
    } else {
      return res.status(200).send({
        status: false,
        data: findjob?.length ? findjob[0] : [],
        job_bid: [],
        message: "Job not found",
      });
    }
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getSingleJobPost = async (req, res) => {
  try {
    const { language, id } = req.query;

    if (!mongoose.Types.ObjectId(id)) {
      return res.status(200).send({
        status: false,

        message: "invalid Id",
      });
    }

    const findjob = await JobModel.findOne({ _id: id, user_id: req.userId });
    if (findjob) {
      return res.status(200).send({
        status: true,
        data: findjob,
        message: "Job fetch successfully",
      });
    }
    return res.status(200).send({
      status: false,
      data: null,
      message: "Job not found",
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getSingleJobPostForChat = async (req, res) => {
  try {
    const { id, provider_id, sender_id } = req.query;
    let language = req.get("language");

    if (!mongoose.Types.ObjectId(id)) {
      return res.status(200).send({
        status: false,
        message: "invalid Id",
      });
    }

    const find_sender = await user.findOne({ _id: sender_id });
    let receiver_id;

    const findjob = await JobModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(id),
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
        $lookup: {
          from: "users",
          localField: "bid_submitted_users",
          foreignField: "_id",
          pipeline: [
            {
              $match: {
                _id: new mongoose.Types.ObjectId(provider_id),
              },
            },
          ],
          as: "bid_submitted_users",
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "category",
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
          ],
          as: "category",
        },
      },
      {
        $lookup: {
          from: "subcategories",
          localField: "subcategory",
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
          ],
          as: "subcategory",
        },
      },
      {
        $project: {
          category: { $arrayElemAt: ["$category", 0] },
          subcategory: { $arrayElemAt: ["$subcategory", 0] },
          user: { $arrayElemAt: ["$user", 0] },
          bid_submitted_users: { $arrayElemAt: ["$bid_submitted_users", 0] },
          job_id: 1,
        },
      },
    ]);
   
    if (findjob) {
      if (find_sender.role == "provider") {
        receiver_id = findjob[0]?.user?._id;
      } else {
        receiver_id = findjob[0].bid_submitted_users._id;
      }
      return res.status(200).send({
        status: true,
        data: findjob[0],
        receiver_id,
        message: "Job fetch successfully",
      });
    }
    return res.status(200).send({
      status: false,
      data: null,
      message: "Job not found",
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};
exports.deleteJopPost = async (req, res) => {
  try {
    const { id } = req.body;
    const language = req.get("Language");

    const findjob = await JobModel.findOne({ _id: id });

    if (!findjob) {
      return res.status(200).send({
        status: false,

        message: MESSAGES[language].JOB_NOT_FOUND,
      });
    }

    if (findjob?.total_bid_receive > 0) {
      return res.status(201).send({
        status: false,

        message: MESSAGES[language].JOB_NOT_DELETE,
      });
    }

    await JobModel.deleteOne({ _id: id });
    findjob?.media?.map((it) => {
      fs.unlink(it, (err) => {
      });
    });

    return res.status(200).send({
      status: true,
      message: MESSAGES[language].JOB_DELETE_SUCCESSFULLY,
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getJobPostForProvider = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 8,
      language,
      category_id,
      subcategory_id,
      date,
      start_price,
      end_price,
      price_type,
      sort_type,
      job_type,
      search,
      expierence_type,
    } = req.query;

    let skip = (parseInt(page) - 1) * parseInt(limit);

    let pro_id = req.userId;
    if (req?.userdata?.sub_role == "sub-provider") {
      pro_id = req?.userdata.sub_service_provider_parent_id;
    }
    const find_provider = await User.findOne({ _id: pro_id });

    const categoryids =
      find_provider?.services?.map((it) => it?.category) || [];

    const subcategoryids =
      find_provider?.services?.map((it) => it?.subCategory[0]) || [];

    let u1 = mongoose.Types.ObjectId(req.userId);
    let filter = {};

    if (req?.userdata?.role != "provider") {
      return res.status(200).send({
        status: false,
        data: [],
        totalCount: 0,
        message: MESSAGES[language].JOB_ONLY_PROVIDERS,
      });
    }

    if (category_id) {
      filter.category = mongoose.Types.ObjectId(category_id);
      filter.subcategory = { $in: subcategoryids };
    }
    if (subcategory_id) {
      filter.subcategory = mongoose.Types.ObjectId(subcategory_id);
    }
    if (!category_id && !subcategory_id) {
      filter.category = { $in: categoryids };
      filter.subcategory = { $in: subcategoryids };
  
    }
    let exprience_filter = {};
    if (expierence_type) {
      exprience_filter = {
        "user.exprience_type": expierence_type,
      };
    }
    if (date != "null" && date != "") {
      let startDate;
      switch (date) {
        case "last24hours":
          startDate = moment().subtract(24, "hours").toDate();
          break;
        case "last3days":
          startDate = moment().subtract(3, "days").toDate();
          break;
        case "last7days":
          startDate = moment().subtract(7, "days").toDate();
          break;
        default:
          startDate = null;
      }

      filter.createdAt = { $gte: startDate };
    }
    if (
      start_price != "null" &&
      end_price != "null" &&
      start_price != "" &&
      end_price != ""
    ) {
      filter.budget = {
        $gte: parseInt(start_price),
        $lte: parseInt(end_price),
      };
    }
    if (price_type) {

      filter["job_quote.en"] = price_type;
    }

    let fetch_bid = {};
    if (job_type == "bid_submitted") {
      filter.bid_submitted_users = { $in: [u1] };
      filter.job_status = {
        $in: ["bid_submitted"],
      };
    }
    if (job_type == "in_process") {
      filter.award_provider = u1;
      filter.job_status = {
        $in: ["in_process"],
      };
    }
    if (job_type == "completed") {
      filter.award_provider = u1;
      filter.job_status = {
        $in: ["completed"],
      };
    }
    if (job_type == "cancelled") {
      filter.bid_rejected_users = { $in: [u1] };
    }
    let sortDirection = {};
    if (sort_type == "low" || sort_type == "high") {
      sortDirection = {
        budget: sort_type == "low" ? 1 : sort_type == "high" ? -1 : "",
      };
    }
    if (sort_type == "newest" || sort_type == "oldest") {
      sortDirection = {
        createdAt: sort_type == "newest" ? -1 : sort_type == "oldest" ? 1 : "",
      };
    }

    if (search != "null" && search != "undefined") {
      filter.title = { $regex: search, $options: "i" };
    }

    if (req?.userdata?.sub_role == "sub-provider") {
      filter.award_provider = new mongoose.Types.ObjectId(
        req?.userdata?.sub_service_provider_parent_id
      );
      filter.assign_sub_provider = new mongoose.Types.ObjectId(req.userId);
    }

    const latitude = req?.userdata?.location?.coordinates[1] || 0;
    const longitude = req?.userdata?.location?.coordinates[0] || 0;
    let geofilter = [
      {
        $match: filter,
      },
    ];
    if (job_type == "new_job") {
      filter.bid_submitted_users = { $nin: [u1] };
      filter.bid_rejected_users = { $nin: [u1] };
      filter.job_status = {
        $in: ["bid_submitted", "submitted"],
      };

      geofilter = [
        {
          $geoNear: {
            near: {
              type: "Point",
              coordinates: [longitude, latitude],
            },
            distanceField: "dist.calculated",
            maxDistance: 20000,
            spherical: true,
            query: {
              service_location: "Local",
              ...filter,
              book_Provider_id: { $exists: false, $eq: null },
            
            },
          },
        },
        {
          $unionWith: {
            coll: "jobs",
            pipeline: [
              {
                $match: {
                  service_location: "Offshore",
                  ...filter,
                 
                },
              },
            ],
          },
        },

        {
          $unionWith: {
            coll: "jobs",
            pipeline: [
              {
                $match: {
                  ...filter,
                  book_Provider_id: { $exists: true, $ne: null },
                  book_Provider_id: { $eq: req.userId },
                },
              },
            ],
          },
        },
      ];
    }

    const findjob = await JobModel.aggregate([
   
      ...geofilter,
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
          content: {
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
        $match: exprience_filter,
      },

      {
        $lookup: {
          from: "job_bids",
          localField: "_id",
          foreignField: "job_id",
          as: "bids",
          pipeline: [
            {
              $match: {
                provider_id: new mongoose.Types.ObjectId(pro_id),
              },
            },
          ],
        },
      },
      {
        $sort: sortDirection,
      },

      {
        $project: {
          subcategoryContent: 0,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: parseInt(limit),
      },
    ]);

    const totalCountQuery = await JobModel.aggregate([
    
      ...geofilter,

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
          content: {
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
        $match: exprience_filter,
      },

      {
        $lookup: {
          from: "job_bids",
          localField: "_id",
          foreignField: "job_id",
          as: "bids",
          pipeline: [
            {
              $match: {
                provider_id: new mongoose.Types.ObjectId(pro_id),
              },
            },
          ],
        },
      },
      {
        $sort: sortDirection,
      },
      {
        $count: "totalCount",
      },
    ]);

    const totalCount =
      totalCountQuery.length > 0 ? totalCountQuery[0].totalCount : 0;

    return res.status(200).send({
      status: true,
      data: findjob,
      totalCount: totalCount,
      message: "Job fetch successfully",
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getSingleJobPostFor_Provider = async (req, res) => {
  try {
    const { language, id } = req.query;

    const findjob = await JobModel.aggregate([
      {
        $match: {
          _id: mongoose.Types.ObjectId(id),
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
        $lookup: {
          from: "reviews",
          localField: "_id",
          foreignField: "job_id",
          as: "ratings",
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
          pipeline: [
            {
              $project: {
                firstName: 1,
                lastName: 1,
                profilePic: 1,
                exprience_level: 1,
                exprience_type: 1,
                fullName: 1,
              },
            },
          ],
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "assign_sub_provider",
          foreignField: "_id",
          as: "assign_sub_provider",
          pipeline: [
            {
              $project: {
                firstName: 1,
                lastName: 1,
                profilePic: 1,

                fullName: 1,
              },
            },
          ],
        },
      },
      {
        $project: {
          subcategoryContent: 0,
        },
      },
    ]);

    let user_id = req.userId;

    if (req.userdata.sub_role == "sub-provider") {
      user_id = req?.userdata?.sub_service_provider_parent_id;
    }

    const bid_details = await JobBidModel.findOne({
      provider_id: user_id,
      job_id: id,
    }).populate("provider_id");

    return res.status(200).send({
      status: true,
      data: findjob[0],
      bid_details,

      message: "Job fetch successfully",
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getJobCategory = async (req, res) => {
  try {
    const { language } = req.query;

    const findCategory = await Category.aggregate([
      {
        $match: {
          isDeleted: false,
          isActive: true,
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
          _id: 1,
        },
      },
    ]);

    res.status(200).send({
      status: true,
      message: "Category fetch Successfull",
      data: findCategory,
    });
  } catch (err) {
    return res.status(501).send({
      status: false,
      message: err.message,
    });
  }
};

exports.getJobsubCategory = async (req, res) => {
  try {
    const { language, filter, category_id } = req.query;

    let matchfilter = {
      category_id: mongoose.Types.ObjectId(category_id),
      isActive: true,
      isDeleted: false,
    };

    if (filter == "true") {
      delete matchfilter["category_id"];
    }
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

exports.getJobCategoryForfilter = async (req, res) => {
  try {
    const { language } = req.query;
    const find_provider = await User.findOne({ _id: req.userId });

    const ids = find_provider?.services?.map((it) => it?.category) || [];


    const findCategory = await Category.aggregate([
      {
        $match: {
          isDeleted: false,
          isActive: true,
          _id: { $in: ids },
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
          _id: 1,
        },
      },
    ]);

    res.status(200).send({
      status: true,
      message: "Category fetch Successfull",
      data: findCategory,
    });
  } catch (err) {
    return res.status(501).send({
      status: false,
      message: err.message,
    });
  }
};

exports.getJobsubCategoryForfilter = async (req, res) => {
  try {
    const { language, filter, category_id } = req.query;
    const find_provider = await User.findOne({ _id: req.userId });

    const ids = find_provider?.services?.map((it) => it?.subCategory[0]) || [];
    let matchfilter = {
      category_id: mongoose.Types.ObjectId(category_id),
      isActive: true,
      isDeleted: false,
      _id: { $in: ids },
    };
    if (filter == "true") {
      delete matchfilter["category_id"];
    }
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

exports.reject_job = async (req, res) => {
  try {
    const { id, status } = req.body;
    const language = req.get("Language");
    const findJob = await JobModel.findOne({ _id: id });
    if (findJob) {
      if (findJob?.bid_rejected_users?.length) {
        if (findJob?.bid_rejected_users?.includes(req.userId)) {
          findJob.bid_rejected_users = [...findJob.bid_rejected_users];
        } else {
          findJob.bid_rejected_users = [
            ...findJob.bid_rejected_users,
            req.userId,
          ];
        }
      } else {
        findJob.bid_rejected_users = [req.userId];
      }

      await findJob.save();
      return res.status(200).send({
        status: true,
        message: MESSAGES[language].JOB_REJECT,
        id: id,
      });
    }
    return res.status(200).send({
      status: false,
      message: MESSAGES[language].JOB_NOT_FOUND,
    });
  } catch (error) {
    res.status(200).send({
      message: error.message,
      status: false,
    });
  }
};

exports.get_jobs_for_admin = async (req, res) => {
  try {
    const {
      customer,
      service_provider,
      page = 1,
      limit = 8,
      language,
      category_id,
      subcategory_id,
      date,
      start_price,
      end_price,
      price_type,
      sort_type,
      job_no,
      job_type,
      dateFrom,
      dateTo,
      sortBy = "createdAt",
      order,
    } = req.query;
    let skip = (parseInt(page) - 1) * parseInt(limit);
    let userfilter = {};

    const find_provider = await User.findOne({ _id: req.userId });

    const categoryids =
      find_provider?.services?.map((it) => it?.category) || [];


    let u1 = mongoose.Types.ObjectId(req.userId);
    let filter = {};
    let customer_ids, provider_ids;
    if (customer) {
      customer_ids = await User.find({
        role: "customer",
        $or: [
          { firstName: { $regex: customer, $options: "i" } },
          { lastName: { $regex: customer, $options: "i" } },
          { fullName: { $regex: customer, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = customer_ids.map((it) => it._id);
      filter.user_id = { $in: [...ids] };
    }
    if (service_provider) {
      provider_ids = await User.find({
        role: "provider",
        $or: [
          { firstName: { $regex: service_provider, $options: "i" } },
          { lastName: { $regex: service_provider, $options: "i" } },
          { fullName: { $regex: service_provider, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = provider_ids.map((it) => it._id);
      filter.award_provider = { $in: [...ids] };
    }
    if (category_id) {
      filter.category = mongoose.Types.ObjectId(category_id);
    }
    if (subcategory_id) {
      filter.subcategory = mongoose.Types.ObjectId(subcategory_id);
    }

    if (dateFrom && dateTo) {
      filter.createdAt = {
        $gte: moment(dateFrom).startOf("day").toDate(),
        $lte: moment(dateTo).endOf("day").toDate(),
      };
    }
    if (date != "null" && date != "" && !dateFrom && !dateTo) {
      let startDate;
      switch (date) {
        case "last24hours":
          startDate = moment().subtract(24, "hours").toDate();
          break;
        case "last3days":
          startDate = moment().subtract(3, "days").toDate();
          break;
        case "last7days":
          startDate = moment().subtract(7, "days").toDate();
          break;
        default:
          startDate = null;
      }

      filter.createdAt = { $gte: startDate };
    }
    if (
      start_price != "null" &&
      end_price != "null" &&
      start_price != "" &&
      end_price != ""
    ) {
      filter.budget = {
        $gte: parseInt(start_price),
        $lte: parseInt(end_price),
      };
    }
    if (price_type) {

      filter["job_quote.en"] = price_type;
    }

    if (job_no) {
      filter.job_id = job_no;
    }
    if (job_type == "new_job") {
      (filter.bid_submitted_users = { $nin: [u1] }),
        (filter.bid_rejected_users = { $nin: [u1] }),
        (filter.job_status = {
          $in: ["bid_submitted", "submitted"],
        });
    }
    let fetch_bid = {};
    if (job_type == "bid_submitted") {
      filter.bid_submitted_users = { $in: [u1] };
      filter.job_status = {
        $in: ["bid_submitted"],
      };
    }
    if (job_type == "in_process") {
      filter.award_provider = { $in: [u1] };
      filter.job_status = {
        $in: ["in_process"],
      };
    }

    if (job_type == "cancelled") {
      filter.bid_submitted_users = { $in: [u1] };
      filter.job_status = {
        $in: ["cancelled"],
      };
    }
    if (job_type == "completed") {
      filter.bid_submitted_users = { $in: [u1] };
      filter.job_status = {
        $in: ["completed"],
      };
    }
    let sortDirection = {};

    if (sort_type == "low" || sort_type == "high") {
      sortDirection = {
        budget: sort_type == "low" ? 1 : sort_type == "high" ? -1 : "",
      };
    }

    if (sort_type == "newest" || sort_type == "oldest") {
      sortDirection = {
        createdAt: sort_type == "newest" ? -1 : sort_type == "oldest" ? 1 : "",
      };
    }
    if (sortBy != "createdAt") {
      sortDirection = { [sortBy]: order == "asc" ? 1 : -1 };
    }

    const findjob = await JobModel.aggregate([
      {
        $match: filter,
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
          content: {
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
        $lookup: {
          from: "users",
          localField: "award_provider",
          foreignField: "_id",

          as: "provider",
        },
      },
      {
        $lookup: {
          from: "job_bids",
          localField: "_id",
          foreignField: "job_id",
          as: "bids",
          pipeline: [
            {
              $match: {
                provider_id: new mongoose.Types.ObjectId(req.userId),
              },
            },
          ],
        },
      },
      {
        $addFields: {
          customer: { $arrayElemAt: ["$user.fullName", 0] },
          service_provider: { $arrayElemAt: ["$provider.fullName", 0] },
          sub_category: { $arrayElemAt: ["$content.name", 0] },
          category_name: { $arrayElemAt: ["$categoryContent.name", 0] },
        },
      },
      {
        $sort: sortDirection,
      },

      {
        $project: {
          subcategoryContent: 0,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: parseInt(limit),
      },
    ]);

    const totalCountQuery = await JobModel.aggregate([
      {
        $match: filter,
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
          content: {
            $filter: {
              input: { $arrayElemAt: ["$subcategoryContent.content", 0] },
              as: "contentItem",
              cond: { $eq: ["$$contentItem.language_Id", language] },
            },
          },
        },
      },
      {
        $count: "totalCount",
      },
    ]);

    const totalCount =
      totalCountQuery.length > 0 ? totalCountQuery[0].totalCount : 0;

    return res.status(200).send({
      status: true,
      data: findjob,
      totalCount: totalCount,
      message: "Job fetch successfully",
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_Onejobs_for_admin = async (req, res) => {
  try {
    const { id } = req.query;

    const findjob = await JobModel.aggregate([
      {
        $match: {
          _id: mongoose.Types.ObjectId(id),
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
              cond: { $eq: ["$$contentItem.language_Id", "en"] },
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
              cond: { $eq: ["$$contentItem.language_Id", "en"] },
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
          pipeline: [
            {
              $project: {
                firstName: 1,
                lastName: 1,
                profilePic: 1,
              },
            },
          ],
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "award_provider",
          foreignField: "_id",
          as: "award_provider",
        
        },
      },
      // {
      //   $lookup: {
      //     from: "job_bids",
      //     let: {jobId: "$_id"},
      //     pipeline: [
      //       {
      //         $match: {
      //           $expr: {
      //             $and: [
      //               { $eq: ["$job_id", "$$jobId"] }, // match job_id
      //               { $eq: ["$status", "accept"] }  
      //             ]
      //           }
      //         }
      //       },
      //       {
      //         $project: {
      //           price: 1
      //         }
      //       }
      //     ],
      //     as: "latest_bid"
      //   }
      // },
      {
        $lookup: {
          from: "job_bids",
          let: { jobId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$job_id", "$$jobId"] }, // match job_id
                    { $eq: ["$status", "accept"] }
                  ]
                }
              }
            },
            {
              $addFields: {
                latest_bid_price: {
                  $cond: [
                    { 
                      $and: [
                        { $eq: ["$payment_term", "milestone"] },
                        { $gt: [{ $size: "$milestone" }, 0] }
                      ]
                    },
                    { $sum: "$milestone.amount" }, // sum of milestone amounts
                    "$price" // fallback to price
                  ]
                }
              }
            },
            {
              $project: {
                latest_bid_price: 1
              }
            }
          ],
          as: "latest_bid"
        }
      },
      {
        $unwind: {
          path: "$latest_bid",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
          latest_bid_price: "$latest_bid.latest_bid_price"
        }
      },
      {
        $project: {
          latest_bid: 0,
          subcategoryContent: 0,
        },
      },
    ]);

    return res.status(200).send({
      status: true,
      data: findjob[0],

      message: "Job fetch successfully",
    });
  } catch (error) {
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.job_mark_completed = async (req, res) => {
  try {
    const { status, id, language } = req.body;
    const find_job = await JobModel.findOne({ _id: id }).populate(
      "award_provider assign_sub_provider"
    );
    let currentDate = moment().format("YYYY-MM-DD");

    if (find_job) {
      if (find_job?.add_more_task?.length) {
        const check = find_job?.add_more_task?.find(
          (it) => it.payment_paid != "complete"
        );
        if (check) {
          return res.status(501).send({
            status: false,
            message: "please release all payment.",
          });
        }
      }
      const award_bids = await JobBidModel.findOne({
        job_id: find_job?._id,
        provider_id: find_job?.award_provider?._id,
      });
      if (award_bids) {
        if (award_bids?.milestone?.length) {
          const check = award_bids?.milestone?.find(
            (it) => it.status != "realesed" && it.status != "cancelled"
          );
          if (check) {
            return res.status(501).send({
              status: false,
              message: "please release all payment.",
            });
          }
        }
      }

      if (award_bids.payment_term == "one_time") {
        if (find_job.payment_status != "complete") {
          return res.status(501).send({
            status: false,
            message: "please release all payment.",
          });
        }
      }

      if (award_bids.payment_term == "milestone") {
        find_job.payment_status = "complete";
      }
      if (status == "mark_as_completed") {
        let count_points = 0;
        const findTask_completePoints = await XpPoints.findOne({
          action: "completed_task",
          key: "task",
        });

        const findprovider = await User.findOne({
          _id: find_job?.award_provider?._id,
        });
        const findcustmor = await User.findOne({
          _id: find_job?.user_id,
        });

        const findProviderRfered = await User.findOne({
          unique_code: findprovider?.referal_code,
        });

       const findCustomerRfered = await User.findOne({
          unique_code: findcustmor?.referal_code,
        });

        const findReferedPoints = await XpPoints.findOne({
          action: "referral_and_referred_registration_and_service",
          key: "referal",
        });


        if (findProviderRfered) {
          const findProviderRferedOne_deposite = await PointHistory.findOne({
            user_id: findProviderRfered._id,
            xp_point_id: findReferedPoints._id,
            referred_user: findprovider?._id,
          });

          if (!findProviderRferedOne_deposite) {
            createPointHistory(
              findProviderRfered._id,
              findReferedPoints._id,
              findReferedPoints.point,
              findprovider?._id
            );

            await referalEarning.create({
              refered_user: findprovider?._id,
              referal_user: findProviderRfered._id,
              points: findReferedPoints.point
            })

            await User.findByIdAndUpdate(
              { _id: findprovider?._id },
              { $inc: { afterSubscriptionEarn_exp_point: findReferedPoints.point, total_exp_points: findReferedPoints.point },
              $set: {
                referal_code: "",
              }, },
             
              { new: true }
            );
            
            findProviderRfered.afterSubscriptionEarn_exp_point +=
                Number(findReferedPoints.point);
         
            findProviderRfered.total_exp_points +=
            Number(findReferedPoints.point);


            const find_levelFor_ProviderReefered =
              await ExpriencePointSetting.findOne({
                point: { $gte: findProviderRfered.total_exp_points },
              }).sort({ point: 1 });

            findProviderRfered.exprience_level =
              find_levelFor_ProviderReefered?.level;
            findProviderRfered.exprience_type =
              find_levelFor_ProviderReefered?.account_type;

            await findProviderRfered.save();
          }
        }

        if (findCustomerRfered) {
          const findCustomerRferedOne_deposite = await PointHistory.findOne({
            user_id: findCustomerRfered._id,
            xp_point_id: findReferedPoints._id,
            referred_user: findcustmor?._id,
          });

          if (!findCustomerRferedOne_deposite) {
            createPointHistory(
              findCustomerRfered._id,
              findReferedPoints._id,
              findReferedPoints.point,
              findcustmor?._id
            );

            await referalEarning.create({
              referal_user: findCustomerRfered._id,
              refered_user: findcustmor?._id,
              points: findReferedPoints.point
            })
            
            await User.findByIdAndUpdate(
              { _id: findcustmor?._id },
              { $inc: { afterSubscriptionEarn_exp_point: findReferedPoints.point, total_exp_points: findReferedPoints.point },
              $set: {
                referal_code: "",
              }, },
             
              { new: true }
            );

            if (findCustomerRfered?.is_subscription) {
              findCustomerRfered.afterSubscriptionEarn_exp_point +=
                findReferedPoints.point;
            }else{
              findCustomerRfered.total_exp_points += findReferedPoints.point;
            }

            
            const find_levelFor_customerReefered =
              await ExpriencePointSetting.findOne({
                point: { $gte: findCustomerRfered.total_exp_points },
              }).sort({ point: 1 });
            findCustomerRfered.exprience_level =
              find_levelFor_customerReefered?.level;
            findCustomerRfered.exprience_type =
              find_levelFor_customerReefered?.account_type;

            await findCustomerRfered.save();
          }
        }

        if (findprovider?.is_subscription) {
          findprovider.afterSubscriptionEarn_exp_point +=
            findTask_completePoints.point;
        }
        findprovider.total_exp_points +=
          findprovider.afterSubscriptionEarn_exp_point;
        const find_level = await ExpriencePointSetting.findOne({
          point: { $gte: findprovider.total_exp_points },
        }).sort({ point: 1 });

        findprovider.exprience_level = find_level?.level || 60;
        findprovider.exprience_type = find_level?.account_type;
      
        await findprovider.save();

        find_job.job_status = "completed";
        find_job.job_complete_date = currentDate;
      } else {
        find_job.job_status = "cancelled";
      }
      await find_job.save();

      const findJob = await JobModel.aggregate([
        {
          $match: {
            _id: mongoose.Types.ObjectId(find_job._id),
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

      let emailTemplate;
      let job_alert_provider_template;
      let template_name =
        status == "mark_as_completed"
          ? "Job Completed Mail To Provider"
          : "Bid Accepted Mail To Provider";

   
      const notification_template_provider =
        await get_notification_templateByName(
          "Job Completed Mail To Provider",
          findJob[0],
          find_job.award_provider,
          findJob[0]?.user[0]
        );
      let link_path =
        process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";
      if (notification_template_provider) {
        create_notification(
          notification_template_provider,
          find_job.award_provider._id,
          "link",
          `${link_path}/${findJob[0]._id}`
        );
        if (find_job?.assign_sub_provider) {
          const notification_template_sub_provider =
            await get_notification_templateByName(
              "Job Completed Mail To Provider",
              findJob[0],
              find_job?.assign_sub_provider,
              findJob[0]?.user[0]
            );
          create_notification(
            notification_template_sub_provider,
            find_job.assign_sub_provider._id,
            "link",
            `${link_path}/${findJob[0]._id}`
          );
        }
      }

      const notification_template_customer =
        await get_notification_templateByName(
          "Job Completed Mail To Customer",
          findJob[0],
          find_job.award_provider,
          findJob[0]?.user[0]
        );
      let link_path_customer =
        process.env.CUSTOMER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";

      if (notification_template_customer) {
        create_notification(
          notification_template_customer,
          req.userId,
          "link",
          `${link_path_customer}/${findJob[0]._id}`
        );
      }

      const notification_template_customer1 =
        await get_notification_templateByName(
          "Rating Mail To Customer",
          findJob[0],
          find_job.award_provider,
          findJob[0]?.user[0]
        );

      if (notification_template_customer1) {
        create_notification(
          notification_template_customer1,
          req.userId,
          "link",
          `${link_path_customer}/${findJob[0]._id}`
        );
      }
      const provider_Template = getJobEmailTemplate(
        "Job Completed Mail To Provider",
        findJob,
        find_job
      );
      if (find_job.award_provider?.notificationSettings?.isJobUpdates) {
        emailSendNew(
          find_job.award_provider.email,
          provider_Template.subject,
          provider_Template.message
        );
      }
      if (find_job?.assign_sub_provider?.notificationSettings?.isJobUpdates) {
        emailSendNew(
          find_job.assign_sub_provider.email,
          provider_Template.subject,
          provider_Template.message
        );
      }

      if (req?.userdata?.notificationSettings?.isJobUpdates) {
        const customer_Template = getJobEmailTemplate(
          "Job Completed Mail To Customer",
          findJob,
          find_job
        );
        emailSendNew(
          find_job.award_provider.email,
          customer_Template.subject,
          customer_Template.message
        );

        const customer_Template1 = getJobEmailTemplate(
          "Rating Mail To Customer",
          findJob,
          find_job
        );
        emailSendNew(
          find_job.award_provider.email,
          customer_Template1.subject,
          customer_Template1.message
        );
      }

      return res.status(200).send({
        status: true,
        message: `${
          status == "mark_as_completed"
            ? MESSAGES[language].JOB_COMPLETED_SUCCESSFULLY
            : MESSAGES[language].JOB_CANCELED_SUCCESSFULLY
        }`,
      });
    }

    return res.status(200).send({
      status: true,
      message: MESSAGES[language].JOB_NOT_FOUND,
    });
  } catch (error) {
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.create_add_more_Task = async (req, res) => {
  try {
    const { job_id, task_title, task_budget, task_time, description } =
      req.body;
    const language = req.get("Language");

    let task_media = [],
      task_media_name = [],
      task_downloadLinks = [];
    if (req.files.length) {
      task_media = req.files.map((it) => it.path);
      task_media_name = req.filename.map((it) => it.originalname);
      task_downloadLinks = req.files.map(
        (it) => `jobs/download/${it.filename}`
      );
    }

    const fetch_commission_percentage = await commanSettingFetch(
      "Additional_Task"
    );
    const discount_price = (
      parseFloat(task_budget) *
      (fetch_commission_percentage?.value / 100)
    ).toFixed(2);

    const findJob = await JobModel.findOne({ _id: job_id });
    if (findJob) {
      findJob.add_more_task.push({
        task_title,
        task_budget: task_budget - discount_price,
        task_time: JSON.parse(task_time),
        description,
        task_media,
        task_media_name,
        task_downloadLinks,
        discount_amount: discount_price,
      });
      await findJob.save();

      const findbid = await JobBidModel.aggregate([
        {
          $match: {
            job_id: new mongoose.Types.ObjectId(job_id)
          }
        },
        {
          $lookup: {
            from: "users",
            localField: "provider_id",
            foreignField: "_id",
            as: "provider"
          }
        }
      ])

      const findjob_user = await User.findOne({ _id: findJob?.user_id})

      

      const template_name = "Add New Task To Provider"
      let link_path =
      process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";

     const notification_template_provider = await get_notification_templateByName(
        template_name,
        findJob,
        findbid[0]?.provider[0],
        findjob_user
      );

      create_notification(
        notification_template_provider,
        findbid[0]?.provider[0]?._id,
        "link",
        `${link_path}/${job_id}`
      );

      return res.status(201).send({
        status: true,
        message: MESSAGES[language].TASK_ADD_SUCCESSFULLY,
        userid: findbid[0]?.provider[0]?._id,
      });
    }
    return res.status(201).send({
      status: false,
      message: MESSAGES[language].JOB_NOT_FOUND,
    });
  } catch (error) {
    console.log(error)
    res.status(201).send({
      status: false,
      message: error.message,
    });
  }
};

exports.update_add_more_Task = async (req, res) => {
  try {
    const {
      job_id,
      task_id,
      task_title,
      task_budget,
      task_time,
      description,
      removeFiles,
    } = req.body;
    const language = req.get("Language");
    const findJob = await JobModel.findOne({ _id: job_id });

    let media = [],
      media_name = [],
      downloadLinks = [];

    if (req.files.length) {
      media = req.files.map((it) => it.path);
      media_name = req?.filename?.map((it) => it?.originalname);
      downloadLinks = req.files.map((it) => `jobs/download/${it.filename}`);
    }

    if (findJob) {
      const taskfind = findJob?.add_more_task.find(
        (task) => task._id.toString() === task_id
      );
      if (taskfind?.task_status == "accept") {
        return res.status(501).send({
          status: false,
          message: MESSAGES[language]?.TASK_DELETE_MESSAGE,
        });
      }

      const taskIndex = findJob.add_more_task.findIndex(
        (task) => task._id.toString() === task_id
      );

      if (taskIndex === -1) {
        return res.status(404).json({ message: "Task not found" });
      }

      let find_task = findJob.add_more_task[taskIndex];
      let filtmedia_name = find_task.task_media_name,
        filtmedia = find_task.task_media,
        filtDownload = find_task.task_downloadLinks;
      if (removeFiles.length) {
        filtmedia_name = find_task.task_media_name.filter(
          (_, index) => !removeFiles.includes(index)
        );
        filtmedia = find_task.task_media.filter(
          (_, index) => !removeFiles.includes(index)
        );
        filtDownload = find_task.task_downloadLinks.filter(
          (_, index) => !removeFiles.includes(index)
        );
      }

      let updatedTaskData = {
        task_title,
        task_budget,
        task_time: JSON.parse(task_time),
        description,
        task_media: [...filtmedia, ...media],
        task_media_name: [...filtmedia_name, ...media_name],
        task_downloadLinks: [...filtDownload, ...downloadLinks],
      };

      findJob.add_more_task[taskIndex] = {
        ...updatedTaskData,
      };

      await findJob.save();

      return res.status(201).send({
        status: true,
        message: MESSAGES[language].TASK_EDIT_SUCCESSFULLY,
      });
    }
    return res.status(201).send({
      status: false,
      message: MESSAGES[language].JOB_NOT_FOUND,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.deleteTaskFromJob = async (req, res) => {
  const { id, task_id } = req.body;
  const language = req.get("Language");
  try {
    const job = await JobModel.findById(id);

    if (!job) {
      return res
        .status(501)
        .send({ status: false, message: MESSAGES[language].JOB_NOT_FOUND });
    }

    const taskfind = job.add_more_task.find(
      (task) => task._id.toString() === task_id
    );
    if (taskfind?.task_status == "accept") {
      return res.status(501).send({
        status: false,
        message: MESSAGES[language].TASK_DELETE_MESSAGE,
      });
    }

    const taskIndex = job.add_more_task.findIndex(
      (task) => task._id.toString() === task_id
    );

    if (taskIndex === -1) {
      return res
        .status(501)
        .json({ status: false, message: MESSAGES[language].TASK_NOT_FOUND });
    }

    job.add_more_task[taskIndex]?.media?.map((it) => {
      fs.unlink(it, (err) => {
      });
    });
    job.add_more_task.splice(taskIndex, 1);

    await job.save();

    res.status(200).json({
      status: true,
      message: MESSAGES[language].TASK_DELETE_SUCCESSFULLY,
      job,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  let { id, task_id, status } = req.body;
  status = status == "reject-task" ? "reject" : "accept";
  const language = req.get("Language");
  try {
    const job = await JobModel.findById(id);

    if (!job) {
      return res
        .status(404)
        .send({ status: false, message: MESSAGES[language].JOB_NOT_FOUND });
    }

    const taskIndex = job.add_more_task.findIndex(
      (task) => task._id.toString() === task_id
    );

    if (taskIndex === -1) {
      return res
        .status(404)
        .json({ status: false, message: MESSAGES[language].TASK_NOT_FOUND });
    }

    job.add_more_task[taskIndex] = {
      ...job.add_more_task[taskIndex]._doc,
      task_status: status,
    };

    await job.save();

    // notification


    const findbid = await JobBidModel.aggregate([
      {
        $match: {
          job_id: new mongoose.Types.ObjectId(job?._id)
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "provider_id",
          foreignField: "_id",
          as: "provider"
        }
      }
    ])

    const findjob_user = await User.findOne({ _id: job?.user_id})

    const template_name = status !== "reject" ? "New Task Accepted To Customer"  : "New Task Rejected To Customer"
      let link_path =
      process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";

     const notification_template_provider = await get_notification_templateByName(
        template_name,
        job,
        findbid[0]?.provider[0],
        findjob_user,
      );


      create_notification(
        notification_template_provider,
        findjob_user?._id,
        "link",
        `${link_path}/${id}`
      );


    res.status(200).json({
      status: true,
      message:
        status == "accept"
          ? MESSAGES[language].TASK_ACCEPT_SUCCESSFULLY
          : MESSAGES[language].TASK_REJECT_SUCCESSFULLY,
      job,
      userId: findjob_user?._id
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message });
  }
};

exports.payment_funded = async (req, res) => {
  const {
    job_id,
    job_payment_type,
    payment_method,
    task_id,
    milestone_id,
    bid_id,
    card_id,
  } = req.body;

  const language = req.get("Language");
  try {
    const job = await JobModel.findById(job_id);
    let createdata = {};
    if (!job) {
      return res.status(404).send({
        status: false,
        message: MESSAGES[language].JOB_NOT_FOUND,
      });
    }

    if (job_payment_type == "addtitional_task") {
      const taskIndex = job.add_more_task.findIndex(
        (task) => task._id.toString() === task_id
      );

      if (taskIndex > -1) {
        job.add_more_task[taskIndex] = {
          ...job.add_more_task[taskIndex]._doc,
          payment_paid: "funded",
          request_for_fund: false,
        };
      }
      createdata.amount = job.add_more_task[taskIndex]?.task_budget;
      createdata.task_id = task_id;
    }

    if (job_payment_type == "milestone") {
      const find_job_bid = await JobBidModel.findOne({
        _id: bid_id,
      });
      let milestoneIndex;
      if (find_job_bid) {
        find_job_bid;
        milestoneIndex = find_job_bid?.milestone?.findIndex(
          (milestone) => milestone._id.toString() === milestone_id
        );

        if (milestoneIndex > -1) {
          find_job_bid.milestone[milestoneIndex] = {
            ...find_job_bid.milestone[milestoneIndex]?._doc,
            payment_paid: "funded",
            status: "funded",
            request_for_fund: false,
          };
        }
      }

      await find_job_bid?.save();
      createdata.milestone_id = milestone_id;
      createdata.milestone_name =
        find_job_bid?.milestone[milestoneIndex]?.milestone_name;
      createdata.amount = find_job_bid.milestone[milestoneIndex]?.amount;
    }
    if (job_payment_type == "complete_job") {
      const find_job_bid = await JobBidModel.findOne({
        _id: bid_id,
      });
      job.payment_status = "funded";
      if (job?.request_for_fund) {
        job.request_for_fund = false;
      }
      createdata.amount = find_job_bid?.duration
        ? find_job_bid?.price * find_job_bid?.duration
        : find_job_bid?.price;
    }

    let transaction_id = "mock_transaction_id";
    const fetch_commission_percentage = await commanSettingFetch("Commission");
    let total_earning_amount_to_provider, total_earning_amount_to_admin;
    if (fetch_commission_percentage) {
      total_earning_amount_to_provider =
        createdata?.amount * ((100 - fetch_commission_percentage?.value) / 100);
      total_earning_amount_to_admin =
        createdata?.amount * (fetch_commission_percentage?.value / 100);
    }

    const charge = await createStripCharge(
      createdata.amount,
      req?.userdata?.stripe_customer_id,
      card_id
    );

    if (!charge) {
      return res.status(501).send({
        message: MESSAGES[language]["SOMETHING_WENT_WRONG"],
        status: false,
      });
    }

    transaction_id = charge?.id;

    createdata = {
      job_id,
      job_payment_type,
      transaction_id,
      total_earning_amount_to_provider,
      total_earning_amount_to_admin,
      receiver: job.award_provider,
      sender: job.user_id,
      payment_method: charge?.source?.object || "card",
      status: "completed",
      payment_release_status: "funded",
      key: "other_transaction",
      ...createdata,
    };

    const create_Transaction_history = await Transactions.create(createdata);

    await job.save(); 

    res.status(200).json({
      status: true,
      message: MESSAGES[language]?.PAYMENT_SUCCESSFUL,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

const getPriceRange_point = async (budget) => {
  const findprice_rangePoints = await XpPoints.aggregate([
    {
      $match: {
        key: "price_range",
      },
    },
    {
      $addFields: {
        actions: {
          $toInt: "$action",
        },
      },
    },
    {
      $sort: {
        actions: 1,
      },
    },
  ]);
  let returndata = 0;

  findprice_rangePoints.forEach((it, i) => {
    if (returndata == 0 && i == findprice_rangePoints.length - 1) {
      returndata = it;
    }
    if (it.action >= budget && returndata == 0) {
      returndata = it;
    }
  });

  return returndata;
};

exports.request_for_payment_fund = async (req, res) => {
  const { job_id, milestone_name, type, task_id, milestone_id, bid_id } =
    req.body;

  const language = req.get("Language");
  try {
    let milestone = "";
    if (type == "one_time") {
      await JobModel.updateOne(
        { _id: job_id },
        { $set: { request_for_fund: true },
        $inc: { request_for_fund_count: 1 },
       }
      );
      milestone = { milestone_name: "Job" };
    }
    if (type == "milestone") {
      await JobBidModel.updateOne(
        { _id: bid_id, "milestone._id": milestone_id },
        { $set: { "milestone.$.request_for_fund": true },
        $inc: { "milestone.$.request_for_fund_count": 1 },
      }
      );
      milestone = { milestone_name };
    }
    if (type == "addtional_task") {
      await JobModel.updateOne(
        { _id: job_id, "add_more_task._id": task_id }, 
        {
          $set: {
         
            "add_more_task.$.request_for_fund": true,
          },
          $inc: { "add_more_task.$.request_for_fund_count": 1 },
        },
        {
          arrayFilters: [
            { "task.task_id": task_id }, 
          ],
        }
      );
      milestone = { milestone_name: "Additional Task" };
    }

    const findjob = await JobModel.aggregate([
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
        $lookup: {
          from: "users",
          localField: "award_provider",
          foreignField: "_id",
          as: "provider",
        },
      },
      {
        $project: {
          subcategoryContent: 0,
        },
      },
    ]);

    if (findjob.length) {
      const notification_template_request_payment_funded =
        await get_notification_templateByName(
          "Request For Payment Fund Mail To Customer",
          findjob[0],
          findjob[0]?.provider[0],
          findjob[0].user[0],
          milestone
        );
     

      let link_path =
        process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";

      if (notification_template_request_payment_funded) {
        create_notification(
          notification_template_request_payment_funded,
          findjob[0].user[0],
          "link",
          `${link_path}/${findjob[0]._id}`
        );
      }

      return res.status(200).json({
        status: true,
        user_id: findjob[0]?.user[0]?._id,
        type: "request_fund",
        message: "Request Send Successfully",
      });
    }
    return res.status(200).json({
      status: false,
      message: MESSAGES[language]?.JOB_NOT_FOUND,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
exports.release_payment = async (req, res) => {
  const {
    job_id,
    job_payment_type,
    status,
    task_id,
    milestone_id,
    bid_id,
  } = req.body;

  const language = req.get("Language");
  try {
    const job = await JobModel.findById(job_id);
    let milestone_name = "";

    if (!job) {
      return res.status(501).send({
        status: false,
        message: MESSAGES[language].JOB_NOT_FOUND,
      });
    }

    if (job_payment_type == "addtitional_task") {
      const find_trasaction = await Transactions.findOne({ job_id, task_id });
      if (find_trasaction) {
        find_trasaction.release_date = new Date(Date.now());
        await find_trasaction.save();
      }
      const taskIndex = job.add_more_task.findIndex(
        (task) => task._id.toString() === task_id
      );

      if (taskIndex > -1) {
        let task_name = job.add_more_task[taskIndex]?.task_title;
        milestone_name = {
          milestone_name: `Additional Task (${task_name})`,
        };
        job.add_more_task[taskIndex] = {
          ...job.add_more_task[taskIndex]._doc,
          payment_paid: "complete",
        };
      }
    }

    if (job_payment_type == "milestone") {
      const find_job_bid = await JobBidModel.findOne({
        _id: bid_id,
      });
      let milestoneIndex;

      if (find_job_bid) {
        find_job_bid;
        milestoneIndex = find_job_bid?.milestone?.findIndex(
          (milestone) => milestone._id.toString() == milestone_id
        );

        if (milestoneIndex > -1) {
          find_job_bid.milestone[milestoneIndex] = {
            ...find_job_bid.milestone[milestoneIndex]?._doc,
            payment_paid: "complete",
            status: "realesed",
          };
          milestone_name = {
            milestone_name:
              find_job_bid.milestone[milestoneIndex]?.milestone_name,
          };
        }
      }

      await find_job_bid?.save();
      const find_trasaction = await Transactions.findOne({
        job_id,
        milestone_id,
      });
      find_trasaction.release_date = new Date(Date.now());
      await find_trasaction.save();
    }
    if (job_payment_type == "complete_job") {
      milestone_name = {
        milestone_name: `(${job.title})`,
      };
      const find_trasaction = await Transactions.findOne({
        job_id,
        task_id: { $exists: false },
        milestone_id: { $exists: false },
      });
      if (find_trasaction) {
        if(status === "payment_realeased"){
          find_trasaction.payment_release_status = "release"
        }
        find_trasaction.release_date = new Date(Date.now());
        await find_trasaction.save();
      }
      job.payment_status = "complete";
    }
    await job.save();

    const findjob = await JobModel.aggregate([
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
        $lookup: {
          from: "users",
          localField: "award_provider",
          foreignField: "_id",
          as: "provider",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "assign_sub_provider",
          foreignField: "_id",
          as: "assign_sub_provider",
        },
      },
      {
        $project: {
          subcategoryContent: 0,
        },
      },
    ]);


    if (findjob.length) {
      const notification_template_provider =
        await get_notification_templateByName(
          "Payment Release Mail To Provider",
          findjob[0],
          findjob[0].provider[0],
          findjob[0]?.user[0],
          milestone_name
         
        );
      let link_path =
        process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";

      if (notification_template_provider) {
        if (findjob[0].provider.length) {
          create_notification(
            notification_template_provider,
            findjob[0].provider[0]._id,
            "link",
            `${link_path}/${findjob[0]._id}`
          );
        }
        if (findjob[0]?.assign_sub_provider.length) {
          const notification_template_sub_provider =
            await get_notification_templateByName(
              "Payment Release Mail To Provider",
              findjob[0],
              findjob[0]?.assign_sub_provider[0],
              findjob[0]?.user[0],
              
              milestone_name
            );
          create_notification(
            notification_template_sub_provider,
            findjob[0]?.assign_sub_provider[0]._id,
            "link",
            `${link_path}/${findjob[0]._id}`
          );
        }
      }

      return res.status(200).json({
        status: true,
        user_id: findjob[0]?.user[0]?._id,
        type: "request_fund",
        message: "Request Send Successfully",
      });
    }

    return res.status(200).json({
      status: true,
      message: MESSAGES[language]?.AMOUNT_RELEASE,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

exports.get_all_sub_service_providerForJob = async (req, res) => {
  try {
    const language = req.get("Language");

    const find_sub_provider = await User.find({
      sub_service_provider_parent_id: req.userId,
      isActive: true,
      isDeleted: false,
    });

    return res.status(200).send({
      status: true,
      data: find_sub_provider,

      message: "fetch successfully",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.assign_job = async (req, res) => {
  try {
    const { sub_provider_id, job_id } = req.body;

    const find_sub_provider = await User.findOne({ _id: sub_provider_id });

    if (find_sub_provider) {
      const find_and_update = await JobModel.findOneAndUpdate(
        {
          _id: job_id,
          award_provider: req.userId,
        },
        { $set: { assign_sub_provider: sub_provider_id } },
        { new: true }
      );

      const find_chat = await friendConversation.findOne({
        customer_id: find_and_update.user_id,
        provider_id: req.userId,
        job_id,
      });

      if (find_chat) {
        find_chat.sub_provider_id = sub_provider_id;
        await find_chat.save();
      }

      return res.status(200).send({
        status: true,
        find_sub_provider,
        message: "assign successfully",
      });
    }

    return res.status(501).send({
      status: false,
      message: "sub provider not found",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.Export_jobs_for_admin = async (req, res) => {
  try {
    const {
      customer,
      service_provider,

      language,
      category_id,
      subcategory_id,
      date,
      start_price,
      end_price,
      price_type,
      sort_type,
      job_no,
      job_type,
      dateFrom,
      dateTo,
      sortBy,
      order,
    } = req.query;
    let userfilter = {};

    const find_provider = await User.findOne({ _id: req.userId });

    const categoryids =
      find_provider?.services?.map((it) => it?.category) || [];

    let u1 = mongoose.Types.ObjectId(req.userId);
    let filter = {};
    let customer_ids, provider_ids;
    if (customer) {
      customer_ids = await User.find({
        role: "customer",
        $or: [
          { firstName: { $regex: customer, $options: "i" } },
          { lastName: { $regex: customer, $options: "i" } },
          { fullName: { $regex: customer, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = customer_ids.map((it) => it._id);
      filter.user_id = { $in: [...ids] };
    }
    if (service_provider) {
      provider_ids = await User.find({
        role: "provider",
        $or: [
          { firstName: { $regex: service_provider, $options: "i" } },
          { lastName: { $regex: service_provider, $options: "i" } },
          { fullName: { $regex: service_provider, $options: "i" } },
        ],
      }).select({ _id: 1 });
      let ids = provider_ids.map((it) => it._id);
      filter.award_provider = { $in: [...ids] };
    }
    if (category_id) {
      filter.category = mongoose.Types.ObjectId(category_id);
    }
    if (subcategory_id) {
      filter.subcategory = mongoose.Types.ObjectId(subcategory_id);
    }

    if (dateFrom && dateTo) {
      filter.createdAt = {
        $gte: moment(dateFrom).startOf("day").toDate(),
        $lte: moment(dateTo).endOf("day").toDate(),
      };
    }
    if (date != "null" && date != "" && !dateFrom && !dateTo) {
      let startDate;
      switch (date) {
        case "last24hours":
          startDate = moment().subtract(24, "hours").toDate();
          break;
        case "last3days":
          startDate = moment().subtract(3, "days").toDate();
          break;
        case "last7days":
          startDate = moment().subtract(7, "days").toDate();
          break;
        default:
          startDate = null;
      }

      filter.createdAt = { $gte: startDate };
    }
    if (
      start_price != "null" &&
      end_price != "null" &&
      start_price != "" &&
      end_price != ""
    ) {
      filter.budget = {
        $gte: parseInt(start_price),
        $lte: parseInt(end_price),
      };
    }
    if (price_type) {

      filter["job_quote.en"] = price_type;
    }

    if (job_no) {
      filter.job_id = job_no;
    }
    if (job_type == "new_job") {
      (filter.bid_submitted_users = { $nin: [u1] }),
        (filter.bid_rejected_users = { $nin: [u1] }),
        (filter.job_status = {
          $in: ["bid_submitted", "submitted"],
        });
    }
    let fetch_bid = {};
    if (job_type == "bid_submitted") {
      filter.bid_submitted_users = { $in: [u1] };
      filter.job_status = {
        $in: ["bid_submitted"],
      };
    }
    if (job_type == "in_process") {
      filter.award_provider = { $in: [u1] };
      filter.job_status = {
        $in: ["in_process"],
      };
    }

    if (job_type == "cancelled") {
      filter.bid_submitted_users = { $in: [u1] };
      filter.job_status = {
        $in: ["cancelled"],
      };
    }
    if (job_type == "completed") {
      filter.bid_submitted_users = { $in: [u1] };
      filter.job_status = {
        $in: ["completed"],
      };
    }
    let sortDirection = {};
    if (sort_type == "low" || sort_type == "high") {
      sortDirection = {
        budget: sort_type == "low" ? 1 : sort_type == "high" ? -1 : "",
      };
    }
    if (sort_type == "newest" || sort_type == "oldest") {
      sortDirection = {
        createdAt: sort_type == "newest" ? -1 : sort_type == "oldest" ? 1 : "",
      };
    }

    if (sortBy != "createdAt") {
      sortDirection = { [sortBy]: order == "asc" ? 1 : -1 };
    }

    const findjob = await JobModel.aggregate([
      {
        $match: filter,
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
          content: {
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
        $lookup: {
          from: "users",
          localField: "award_provider",
          foreignField: "_id",

          as: "provider",
        },
      },
      {
        $lookup: {
          from: "job_bids",
          localField: "_id",
          foreignField: "job_id",
          as: "bids",
          pipeline: [
            {
              $match: {
                provider_id: new mongoose.Types.ObjectId(req.userId),
              },
            },
          ],
        },
      },
      {
        $addFields: {
          customer: { $arrayElemAt: ["$user.fullName", 0] },
          service_provider: { $arrayElemAt: ["$provider.fullName", 0] },
          sub_category: { $arrayElemAt: ["$content.name", 0] },
          category_name: { $arrayElemAt: ["$categoryContent.name", 0] },
        },
      },
      {
        $sort: sortDirection,
      },

      {
        $project: {
          subcategoryContent: 0,
        },
      },
    ]);

    const data = findjob?.map((it) => {
      let obj = {
        Customer: it?.user[0].fullName,
        "Service Provider": it?.provider[0]?.fullName,
        Category: it?.categoryContent ? it?.categoryContent[0].name : "Other",
        "Sub Category": (it?.content?.length && it?.content[0].name) || "",
        "Job Number": it?.job_id,
        "Job Name": it?.title,
        "Posted On": it.createdAt.toString(),
        "Total Bid": it?.total_bid_receive,
        Price: it?.budget,

        Status: it?.job_status,
      };

      return obj;
    });

    const filePath = "./uploads/images/export/Jobs_Export.xlsx";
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
    console.error("Error in getJobPost:", error);
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};
