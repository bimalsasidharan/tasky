const mongoose = require("mongoose");
const JobBidModel = require("../models/job_bid");
const JobModel = require("../models/job");
const HttpError = require("../http-error");
const EmailTemplate = require("../models/emailTemplate");
const moment = require("moment");
const {
  generateRandomId,
  emailSend,
  decodeEntities,
  emailSendNew,
  addTimeToDate,
} = require("../utils/helper");
const { get_notification_templateByName } = require("./notificationTemplate");
const { create_notification } = require("./notification");
const { MESSAGES } = require("../utils/multilanguageConstant");
const XpPoints = require("../models/xp_points");
const ExpriencePointSetting = require("../models/exprienceProintSetting");
const PointHistory = require("../models/pointsHistory");
const user = require("../models/user");
exports.create_job_bid = async (req, res) => {
  try {
    let {
      job_id,
      job_quote,
      price,
      note,
      language,
      multi_lang_payment_term,
      payment_term,
      milestone,
      duration,
      time,
    } = req.body;
    let media = [],
      media_name = [],
      downloadLinks = [],
      nda_file = {};

    const find_already_bid = await JobBidModel.findOne({
      provider_id: req.userId,
      job_id,
    });

    if (find_already_bid) {
      return res.status(200).send({
        message: MESSAGES[language].YOU_ARE_ALREADY_BID,
        status: false,
      });
    }
    if (req.files["attachment"]?.length) {
      media = req.files["attachment"].map((it) => it.path);
      media_name = req.files["attachment"].map((it) => it.originalname);
      downloadLinks = req.files["attachment"].map(
        (it) => `jobs/bid/download/${it.filename}`
      );
    }

    if (req.files["nda_file"]?.length) {
      req.files["nda_file"].map((it) => {
        nda_file.access_url = it.path;
        nda_file.name = it.originalname;
        nda_file.downloadLink = `jobs/bid/download/${it.filename}`;
      });
    }

    multi_lang_payment_term = JSON.parse(multi_lang_payment_term);
    if (multi_lang_payment_term["en"] != payment_term) {
      return res.status(201).send({
        status: false,
        message: MESSAGES[language].INVALID_PAYMENT_TERMS,
      });
    }

    milestone = milestone ? JSON.parse(milestone) : [];

    if(payment_term === "milestone"){
      const totalAmount = milestone.reduce(
        (sum, milestone) => sum + Number(milestone.amount),
        0
      );
      price = totalAmount
    
    }

    console.log(price,"milestone total value here")

    let create_data = {
      provider_id: req.userId,
      job_id,
      job_quote: JSON.parse(job_quote),
      price,
      note,
      media,
      media_name,
      milestone,
      downloadLinks,
      payment_term,
      multi_lang_payment_term,
      nda_file,
      duration,
    };
    if (time) {
      create_data.time = JSON.parse(time);
    }
    const createbid = await JobBidModel.create(create_data);
    if (createbid) {
      const findJob = await JobModel.aggregate([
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
      if (findJob.length) {
   

        let submitusers;
    
        if (findJob[0]?.bid_submitted_users?.length) {
          if (findJob[0]?.bid_submitted_users?.includes(req.userId)) {
            submitusers = findJob.bid_submitted_users = [
              ...findJob.bid_submitted_users,
            ];
          } else {
            submitusers = findJob[0].bid_submitted_users = [
              ...findJob[0].bid_submitted_users,
              req.userId,
            ];
          }
        } else {
          submitusers = [req.userId];
        }


        let total_bid = findJob[0]?.total_bid_receive + 1;

        await JobModel.updateOne(
          { _id: job_id },
          {
            $set: {
              job_status: "bid_submitted",
              bid_submitted_users: submitusers,
              total_bid_receive: total_bid,
            },
          }
        );

        let link_path =
          process.env.CUSTOMER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";

        const notification_template_customer =
          await get_notification_templateByName(
            "Bid Submitted Mail To Customer",
            findJob[0],
            req.userdata,
            findJob[0]?.user[0]
          );

        create_notification(
          notification_template_customer,
          findJob[0]?.user[0]?._id,
          "link",
          `${link_path}/${job_id}`
        );

        let emailTemplate;
        let job_alert_provider_template;

        try {
          emailTemplate = await EmailTemplate.findOne({
            name: "Bid Submitted Mail To Customer",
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
          findJob[0]?.job_id
        );
        job_alert_message = job_alert_message.replace(
          /\{PROVIDER_EMAIL\}/g,
          req.userdata.email
        );
        job_alert_message = job_alert_message.replace(
          /\{PROVIDER_NAME\}/g,
          req?.userdata?.firstName + " " + req?.userdata?.lastName
        );
        job_alert_message = job_alert_message.replace(
          /\{CUSTOMER_NAME\}/g,
          findJob[0]?.user[0]?.firstName + " " + findJob[0].user[0]?.lastName
        );
        job_alert_message = job_alert_message.replace(
          /\{CUSTOMER_EMAIL\}/g,
          findJob[0]?.user[0]?.email
        );

        job_alert_message = job_alert_message.replace(
          /\{TITLE\}/g,
          findJob[0]?.title
        );
        job_alert_message = job_alert_message.replace(
          /\{STREET_NAME\}/g,
          findJob[0]?.street_name
        );
     
        if (findJob[0]?.subcategorycontent) {
          job_alert_message = job_alert_message.replace(
            /\{SUBCATEGORY\}/g,
            findJob[0]?.subcategorycontent[0]?.name
          );
        }
        job_alert_message = job_alert_message.replace(
          /\{CATEGORY\}/g,
          findJob[0]?.categoryContent
            ? findJob[0]?.categoryContent[0]?.name
            : "Other"
        );
        job_alert_message = job_alert_message.replace(
          /\{JOB_QUOTE\}/g,
          findJob[0]?.job_quote
        );
        job_alert_message = job_alert_message.replace(
          /\{TIME\}/g,
          findJob[0]?.time
            ? findJob[0]?.time?.days + "days"
            : findJob[0]?.time?.minutes
            ? findJob[0]?.time?.minutes + "minutes"
            : findJob[0]?.time?.hours
            ? findJob[0]?.time?.hours + "hours"
            : ""
        );
        job_alert_message = job_alert_message.replace(
          /\{JOB_LOCATION\}/g,
          findJob[0]?.job_location
        );
        job_alert_message = job_alert_message.replace(
          /\{COUNTRY\}/g,
          findJob[0]?.country
        );
        job_alert_message = job_alert_message.replace(
          /\{CITY\}/g,
          findJob[0]?.city
        );
        job_alert_message = job_alert_message.replace(
          /\{POSTAL_CODE\}/g,
          findJob[0]?.postal_code
        );
        job_alert_message = job_alert_message.replace(
          /\{DESCRIPTION\}/g,
          findJob[0]?.description
        );
        job_alert_message = job_alert_message.replace(
          /\{BUDGET\}/g,
          findJob[0]?.budget
        );
        job_alert_message = decodeEntities(job_alert_message);
        let job_alert_subject = emailTemplate.subject;

        if (findJob[0].user[0]?.notificationSettings?.isJobUpdates) {
          emailSendNew(
            findJob[0].user[0]?.email,
            job_alert_subject,
            job_alert_message
          );
        }
        return res.status(201).send({
          status: true,
          message: MESSAGES[language].BID_SUBMITTED_SUCCESSFULLY,
          id: job_id,
          userid: findJob[0]?.user[0]?._id,
        });
      }
    }
  } catch (error) {
    res.status(200).send({
      message: error.message,
      status: false,
    });
  }
};

exports.accept_reject_job_bid = async (req, res) => {
  try {
    const { id, status, language } = req.body;

    const findbib = await JobBidModel.findOne({ _id: id }).populate(
      "provider_id job_id"
    );
    if (findbib) {
      findbib.status = status;

      await findbib.save();
      if (status == "accept") {
        const find_Job_bids = await JobBidModel.find({
          _id: { $ne: id },
          job_id: findbib?.job_id,
        });
        const rejected_provider = find_Job_bids.map((it) => it.provider_id);
        const cuurent_date = moment().format("YYYY-MM-DD");
        let projectEndDate = addTimeToDate(
          findbib?.time?.days || 0,
          findbib?.time?.hours || 0,
          findbib?.time?.minutes || 0
        );

        let last_date = new Date();
        if (findbib.job_quote["en"] == "Hourly") {
          if (findbib?.milestone?.length) {
            for (let milestone of findbib?.milestone || []) {
              last_date.setDate(
                last_date.getDate() + milestone.time?.days || 0
              );
              last_date.setHours(
                last_date.getHours() + milestone.time?.hours || 0
              );
              last_date.setMinutes(
                last_date.getMinutes() + milestone.time?.minutes || 0
              );

              await JobBidModel.findOneAndUpdate(
                { _id: id, "milestone._id": milestone._id },
                { $set: { "milestone.$.endDate": last_date } }
              );
            }
            projectEndDate = last_date;
          }
        } else {
          projectEndDate = addTimeToDate(
            findbib?.job_id?.time?.days,
            findbib?.job_id?.time?.hours,
            findbib?.job_id?.time?.minutes
          );
        }


        await JobModel.updateOne(
          { _id: findbib?.job_id },
          {
            $set: {
              job_status: "in_process",
              job_start_date: cuurent_date,
              award_provider: findbib?.provider_id?._id,
              bid_rejected_users: [
                ...findbib.job_id.bid_rejected_users,
                ...rejected_provider,
              ],
              project_end_date: projectEndDate,
            },
          }
        );

        await JobBidModel.updateMany(
          { _id: { $ne: id }, job_id: findbib?.job_id },
          { $set: { status: "reject" } }
        );

        const findTask_buyingPoints = await XpPoints.findOne({
          action: "buying_task",
          key: "task",
        });

        const findprovider = await user.findOne({
          _id: findbib?.provider_id?._id,
        });

        await PointHistory.create({
          user_id: findbib?.provider_id?._id,
          xp_point_id: findTask_buyingPoints._id,
          point: findTask_buyingPoints.point,
        });

        if (findprovider?.is_subscription) {
          findprovider.afterSubscriptionEarn_exp_point +=
            findTask_buyingPoints.point;
        }
        findprovider.total_exp_points +=
          findprovider.afterSubscriptionEarn_exp_point;

        const find_level = await ExpriencePointSetting.findOne({
          point: { $gte: findprovider.total_exp_points },
        }).sort({ point: 1 });

        findprovider.exprience_level = find_level?.level || 60;
        findprovider.exprience_type = find_level?.account_type;

        await findprovider.save();
      }

      const findJob = await JobModel.aggregate([
        {
          $match: {
            _id: mongoose.Types.ObjectId(findbib.job_id),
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
        status == "reject"
          ? "Bid Rejected Mail To Provider"
          : "Bid Accepted Mail To Provider";

      const notification_template_provider =
        await get_notification_templateByName(
          template_name,
          findJob[0],
          findbib.provider_id,
          findJob[0]?.user[0]
        );

      let link_path =
        process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";
      create_notification(
        notification_template_provider,
        findbib.provider_id._id,
        "link",
        `${link_path}/${findbib?.job_id?._id}`
      );
      try {
        emailTemplate = await EmailTemplate.findOne({
          name: template_name,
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
        findJob[0]?.job_id
      );
      job_alert_message = job_alert_message.replace(
        /\{PROVIDER_EMAIL\}/g,
        findbib.provider_id.email
      );
      job_alert_message = job_alert_message.replace(
        /\{PROVIDER_NAME\}/g,
        findbib.provider_id.firstName + " " + findbib.provider_id.lastName
      );
      job_alert_message = job_alert_message.replace(
        /\{CUSTOMER_NAME\}/g,
        findJob[0]?.user[0]?.firstName + " " + findJob[0].user[0]?.lastName
      );
      job_alert_message = job_alert_message.replace(
        /\{CUSTOMER_EMAIL\}/g,
        findJob[0]?.user[0]?.email
      );

      job_alert_message = job_alert_message.replace(
        /\{TITLE\}/g,
        findJob[0]?.title
      );
      job_alert_message = job_alert_message.replace(
        /\{STREET_NAME\}/g,
        findJob[0]?.street_name
      );
 
      if (findJob?.subcategorycontent) {
        job_alert_message = job_alert_message.replace(
          /\{SUBCATEGORY\}/g,
          findJob[0]?.subcategorycontent[0]?.name
        );
      }
      job_alert_message = job_alert_message.replace(
        /\{CATEGORY\}/g,
        findJob[0]?.categoryContent
          ? findJob[0]?.categoryContent[0]?.name
          : "Other"
      );
      job_alert_message = job_alert_message.replace(
        /\{JOB_QUOTE\}/g,
        findJob[0]?.job_quote
      );
      job_alert_message = job_alert_message.replace(
        /\{TIME\}/g,
        findJob[0]?.time
          ? findJob[0]?.time?.days + "days"
          : findJob[0]?.time?.minutes
          ? findJob[0]?.time?.minutes + "minutes"
          : findJob[0]?.time?.hours
          ? findJob[0]?.time?.hours + "hours"
          : ""
      );
      job_alert_message = job_alert_message.replace(
        /\{JOB_LOCATION\}/g,
        findJob[0]?.job_location
      );
      job_alert_message = job_alert_message.replace(
        /\{COUNTRY\}/g,
        findJob[0]?.country
      );
      job_alert_message = job_alert_message.replace(
        /\{CITY\}/g,
        findJob[0]?.city
      );
      job_alert_message = job_alert_message.replace(
        /\{POSTAL_CODE\}/g,
        findJob[0]?.postal_code
      );
      job_alert_message = job_alert_message.replace(
        /\{DESCRIPTION\}/g,
        findJob[0]?.description
      );
      job_alert_message = job_alert_message.replace(
        /\{BUDGET\}/g,
        findJob[0]?.budget
      );
      job_alert_message = decodeEntities(job_alert_message);
      let job_alert_subject = emailTemplate.subject;
      if (findbib.provider_id?.notificationSettings?.isJobUpdates) {
        emailSendNew(
          findbib.provider_id.email,
          job_alert_subject,
          job_alert_message
        );
      }
      return res.status(200).send({
        status: true,
        message:
          status == "accept"
            ? MESSAGES[language].BID_ACCEPT
            : MESSAGES[language].BID_REJECT,
        userid: findbib?.provider_id?._id,
      });
    }

    return res.status(200).send({
      status: false,
      message: MESSAGES[language].BID_NOT_FOUND,
    });
  } catch (error) {
    res.status(200).send({
      message: error.message,
      status: false,
    });
  }
};

exports.editjob_bid = async (req, res) => {
  try {
    let {
      id,
      job_quote,
      price,
      note,
      removeFiles,
      multi_lang_payment_term,
      payment_term,
      milestone,
      duration,
      time,
    } = req.body;
    const language = req.get("Language");
    const find_bid = await JobBidModel.findOne({ _id: id });
    if (!find_bid) {
      return res.status(201).send({
        status: false,
        type: "edit",
        message: MESSAGES[language].BID_NOT_FOUND,
      });
    }
    if (find_bid.status == "accept") {
      return res.status(201).send({
        status: false,
        type: "edit",
        message: MESSAGES[language].BID_NOT_EDITABLE_ACCEPT,
      });
    }

    let media = [],
      media_name = [],
      downloadLinks = [],
      nda_file = find_bid?.nda_file;
    milestone = milestone ? JSON.parse(milestone) : [];
    multi_lang_payment_term = JSON.parse(multi_lang_payment_term);
    if (multi_lang_payment_term["en"] != payment_term) {
      return res.status(201).send({
        status: false,
        type: "edit",
        message: MESSAGES[language].INVALID_PAYMENT_TERMS,
      });
    }

    if (req.files["attachment"]?.length) {
      media = req.files["attachment"].map((it) => it.path);
      media_name = req.files["attachment"].map((it) => it.originalname);
      downloadLinks = req.files["attachment"].map(
        (it) => `jobs/bid/download/${it.filename}`
      );
    }

    if (req.files["nda_file"]?.length) {
      req.files["nda_file"].map((it) => {
        nda_file.access_url = it.path;
        nda_file.name = it.originalname;
        nda_file.downloadLink = `jobs/bid/download/${it.filename}`;
      });
    }

    let filtmedia_name = find_bid.media_name,
      filtmedia = find_bid.media,
      filtDownload = find_bid.downloadLinks;
    if (removeFiles?.length) {
      filtmedia_name = find_bid.media_name.filter(
        (_, index) => !removeFiles.includes(index)
      );
      filtmedia = find_bid.media.filter(
        (_, index) => !removeFiles.includes(index)
      );
      filtDownload = find_bid.downloadLinks.filter(
        (_, index) => !removeFiles.includes(index)
      );
    }
    if (payment_term == "one_time" && find_bid.payment_term == "milestone") {
      milestone = [];
    }
    let download_link = [...filtDownload, ...downloadLinks],
      media_names = [...filtmedia_name, ...media_name],
      medias = [...filtmedia, ...media];
    if (payment_term == "milestone" && find_bid.payment_term == "one_time") {
      note = "";
      price = "";
      download_link = [];
      media_names = [];
      medias = [];
    }
    let update_data = {
      job_quote: JSON.parse(job_quote),
      price,
      note,
      media: medias,
      media_name: media_names,
      downloadLinks: download_link,
      milestone,
      payment_term,
      multi_lang_payment_term,
      nda_file,
      duration,
    };

    if (time) {
      update_data.time = JSON.parse(time);
    }

    const update_bid = await JobBidModel.updateOne(
      { _id: id },
      {
        $set: update_data,
      }
    );

    if (find_bid.status == "reject") {
      await JobBidModel.updateOne({ _id: id }, { $unset: { status: 1 } });
  
    }
    res.status(200).send({
      status: true,
      type: "edit",
      message: MESSAGES[language].BID_UPDATE_SUCCESSFULLY,
    });
  } catch (error) {
    res.status(500).send({
      message: error.message,
      status: false,
    });
  }
};

// exports.getBidsForAdmin = async (req, res) => {
//   try {
//     const { job_id, page, limit } = req.query;
//     let skip = (page - 1) * limit;
//     let findBid = await JobBidModel.find({ job_id: job_id })
//       .populate("provider_id")
//       .skip(skip)
//       .limit(limit);
//     let totalCount = await JobBidModel.countDocuments({ job_id: job_id });

//     res.status(201).send({
//       data: findBid,
//       totalCount,
//     });
//   } catch (err) {
//     res.status(501).send({
//       status: false,
//       message: err.message,
//     });
//   }
// };

exports.getBidsForAdmin = async (req, res) => {
  try {
    const { job_id, page = 1, limit = 10 } = req.query;
    let skip = (page - 1) * limit;

    let findBid = await JobBidModel.find({ job_id: job_id })
      .populate("provider_id")
      .skip(skip)
      .limit(Number(limit))
      .lean(); // lean() to make plain JS objects (so we can edit them)

    // 🔹 Calculate milestone total if payment_term = milestone
    findBid = findBid.map((bid) => {
      if (bid.payment_term === "milestone" && Array.isArray(bid.milestone) && bid.milestone.length > 0) {
        const totalAmount = bid.milestone.reduce(
          (sum, m) => sum + (m.amount || 0),
          0
        );
        bid.price = totalAmount;
      }
      return bid;
    });

    let totalCount = await JobBidModel.countDocuments({ job_id: job_id });

    res.status(200).send({
      data: findBid,
      totalCount,
    });
  } catch (err) {
    res.status(500).send({
      status: false,
      message: err.message,
    });
  }
};





// exports.getBidsMilestoneForAdmin = async (req, res) => {
//   try {
//     const { job_id, page = 1, limit = 10 } = req.query;
//     const { type } = req.params;
//     if (!job_id) {
//       return res.status(400).json({ status: false, message: "job_id is required" });
//     }

//     const jobObjectId = mongoose.Types.ObjectId.isValid(job_id)
//       ? new mongoose.Types.ObjectId(job_id)
//       : null;

//     if (!jobObjectId) {
//       return res.status(400).json({ status: false, message: "Invalid job_id" });
//     }

//     const skip = (parseInt(page) - 1) * parseInt(limit);

//     const result = await JobModel.aggregate([
//       { $match: { _id : jobObjectId } }, // jobs.job_id is string

//       {
//         $lookup: {
//           from: "job_bids",
//           let: { jobId: "$job_id" },
//           pipeline: [
//             {
//               $match: {
//                 $expr: {
//                   $and: [
//                     { $eq: ["$job_id", jobObjectId] },
//                     { $eq: ["$payment_term", type] }
//                   ]
//                 }
//               }
//             },
//             { $project: { milestone: 1, _id: 0 } }
//           ],
//           as: "bids"
//         }
//       },

//       {
//         $project: {
//           add_more_task: 1,
//           milestones: {
//             $reduce: {
//               input: "$bids.milestone",
//               initialValue: [],
//               in: { $concatArrays: ["$$value", "$$this"] }
//             }
//           }
//         }
//       },

//       {
//         $project: {
//           allItems: { $concatArrays: ["$milestones", "$add_more_task"] }
//         }
//       },

//       { $unwind: "$allItems" },

//       {
//         $facet: {
//           metadata: [{ $count: "total" }],
//           data: [{ $skip: skip }, { $limit: parseInt(limit) }]
//         }
//       },

//       {
//         $project: {
//           data: 1,
//           total: { $arrayElemAt: ["$metadata.total", 0] }
//         }
//       }
//     ]);

//     const response = result[0];

//     if (!result || result.length === 0) {
//       return res.status(404).json({ status: false, message: "No data found" });
//     }

   
//     res.status(200).json({
//       status: true,
//       data: response.data.map((d) => d.allItems), // unwrap allItems
//       totalCount: response.total
//     });
//   } catch (err) {
//     res.status(500).json({ status: false, message: err.message });
//   }
// };


exports.getBidsMilestoneForAdmin = async (req, res) => {
  try {
    const { job_id, page = 1, limit = 10 } = req.query;
    const { type } = req.params;

    if (!job_id) {
      return res.status(400).json({ status: false, message: "job_id is required" });
    }

    const jobObjectId = mongoose.Types.ObjectId.isValid(job_id)
      ? new mongoose.Types.ObjectId(job_id)
      : null;

    if (!jobObjectId) {
      return res.status(400).json({ status: false, message: "Invalid job_id" });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // const result = await JobModel.aggregate([
    //   { $match: { _id: jobObjectId } },

    //   {
    //     $lookup: {
    //       from: "job_bids",
    //       let: { jobId: "$job_id" },
    //       pipeline: [
    //         {
    //           $match: {
    //             $expr: {
    //               $and: [
    //                 { $eq: ["$job_id", jobObjectId] },
    //                 {
    //                   $or: [
    //                     { $eq: ["$payment_term", type] },      // requested type
    //                     { $eq: ["$payment_term", "one_time"] } // always include one_time
    //                   ]
    //                 }
    //               ]
    //             }
    //           }
    //         },
    //         {
    //           $project: {
    //             payment_term: 1,
    //             milestone: {
    //               $cond: [{ $eq: ["$payment_term", "milestone"] }, "$milestone", []]
    //             },
    //             // one_time_bid: {
    //             //   $cond: [{ $eq: ["$payment_term", "one_time"] }, "$$ROOT", null]
    //             // }
    //             one_time_bid: {
    //               $cond: [
    //                 { $eq: ["$payment_term", "one_time"] },
    //                 {
    //                   one_title: "$job_quote.en",   // or another field for title
    //                   task_budget: "$price",
    //                   task_time: "$time",
    //                   task_media: "$media",
    //                   task_media_name: "$media_name",
    //                   task_downloadLinks: "$downloadLinks",
    //                   description: "$note",
    //                   discount_amount: 0,            // or derive if you have it
    //                   task_status: "$status",
    //                   request_for_fund: "$request_for_fund",
    //                   request_for_fund_count: "$request_for_fund_count",
    //                   _id: "$_id"
    //                 },
    //                 null
    //               ]
    //             }
    //           }
    //         }
    //       ],
    //       as: "bids"
    //     }
    //   },

    //   {
    //     $project: {
    //       add_more_task: 1,
    //       milestones: {
    //         $reduce: {
    //           input: "$bids.milestone",
    //           initialValue: [],
    //           in: { $concatArrays: ["$$value", "$$this"] }
    //         }
    //       },
    //       one_time_bids: {
    //         $filter: {
    //           input: "$bids.one_time_bid",
    //           as: "ot",
    //           cond: { $ne: ["$$ot", null] }
    //         }
    //       }
    //     }
    //   },

    //   {
    //     $project: {
    //       allItems: {
    //         $cond: [
    //           { $gt: [{ $size: "$one_time_bids" }, 0] },
    //           { $concatArrays: ["$one_time_bids", "$add_more_task"] }, // one_time + add_more_task
    //           { $concatArrays: ["$milestones", "$add_more_task"] }     // milestone + add_more_task
    //         ]
    //       }
    //     }
    //   },

    //   { $unwind: "$allItems" },

    //   {
    //     $facet: {
    //       metadata: [{ $count: "total" }],
    //       data: [{ $skip: skip }, { $limit: parseInt(limit) }]
    //     }
    //   },

    //   {
    //     $project: {
    //       data: 1,
    //       total: { $arrayElemAt: ["$metadata.total", 0] }
    //     }
    //   }
    // ]);

    const result = await JobModel.aggregate([
      { $match: { _id: jobObjectId } },
    
      {
        $lookup: {
          from: "job_bids",
          let: { jobId: "$job_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$job_id", jobObjectId] },
                    {
                      $or: [
                        { $eq: ["$payment_term", type] },
                        // { $eq: ["$payment_term", "one_time"] }
                        {
                          $and: [
                            { $eq: ["$payment_term", "one_time"] },
                            { $eq: ["$status", "accept"] }
                          ]
                        }
                      ]
                    }
                  ]
                }
              }
            },
            // 🔹 Lookup transactions for one_time bids
            {
              $lookup: {
                from: "transactions",
                let: { jobId: "$job_id" },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $and: [
                          { $eq: ["$job_id", "$$jobId"] },
                          { $eq: ["$job_payment_type", "complete_job"] } // ensure correct match
                        ]
                      }
                    }
                  },
                  { $sort: { createdAt: -1 } }, // latest transaction
                  { $limit: 1 }
                ],
                as: "txn"
              }
            },
            {
              $project: {
                payment_term: 1,
                milestone: {
                  $cond: [{ $eq: ["$payment_term", "milestone"] }, "$milestone", []]
                },
                one_time_bid: {
                  $cond: [
                    { $eq: ["$payment_term", "one_time"] },
                    {
                      one_title: "$job_quote.en",
                      task_budget: "$price",
                      task_time: "$time",
                      task_media: "$media",
                      task_media_name: "$media_name",
                      task_downloadLinks: "$downloadLinks",
                      description: "$note",
                      discount_amount: 0,
                      task_status: "$status",
                      request_for_fund: "$request_for_fund",
                      request_for_fund_count: "$request_for_fund_count",
                      _id: "$_id",
                      payment_release_status: { $arrayElemAt: ["$txn.payment_release_status", 0] },
                      
                    },
                    null
                  ]
                }
              }
            }
          ],
          as: "bids"
        }
      },
    
      {
        $project: {
          add_more_task: 1,
          milestones: {
            $reduce: {
              input: "$bids.milestone",
              initialValue: [],
              in: { $concatArrays: ["$$value", "$$this"] }
            }
          },
          one_time_bids: {
            $filter: {
              input: "$bids.one_time_bid",
              as: "ot",
              cond: { $ne: ["$$ot", null] }
            }
          }
        }
      },
    
      {
        $project: {
          allItems: {
            $cond: [
              { $gt: [{ $size: "$one_time_bids" }, 0] },
              { $concatArrays: ["$one_time_bids", "$add_more_task"] },
              { $concatArrays: ["$milestones", "$add_more_task"] }
            ]
          }
        }
      },
    
      { $unwind: "$allItems" },
    
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: skip }, { $limit: parseInt(limit) }]
        }
      },
    
      {
        $project: {
          data: 1,
          total: { $arrayElemAt: ["$metadata.total", 0] }
        }
      }
    ]);
    
    const response = result[0];

    if (!result || result.length === 0) {
      return res.status(404).json({ status: false, message: "No data found" });
    }

    res.status(200).json({
      status: true,
      data: response.data.map((d) => d.allItems),
      totalCount: response.total
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};


exports.createMileStone = async (req, res) => {
  try {
    const {
      job_id,
      provider_id,
      milestone_name,
      date,
      description,
      multi_lang_status,
      amount,
      payment_term,
      multi_lang_payment_term,
    } = req.body;
    const language = req.get("Language");

    const find_bid = await JobBidModel.findOne({ job_id, provider_id });
    multi_lang_payment_term = JSON.parse(multi_lang_payment_term);
    if (multi_lang_payment_term["en"] != payment_term) {
      return res.status(201).send({
        status: false,
        message: MESSAGES[language].INVALID_PAYMENT_TERMS,
      });
    }
    if (find_bid) {
      if (JSON.parse(multi_lang_status)["en"] != "requested") {
        return res.status(201).send({
          status: false,
          message: MESSAGES[language].INVALID_PAYMENT_TERMS,
        });
      }
      find_bid.milestone.push({
        milestone_name,
        date,
        description,
        multi_lang_status,
        amount,
      });

      await find_bid.save();
      return res.status(201).send({
        status: true,
        message: MESSAGES[language].MILESTONE_CREATE,
      });
    } else {
      const creat_new_bid = await JobBidModel.create({
        milestone: [
          {
            milestone_name,
            date,
            description,
            multi_lang_status,
            amount,
          },
        ],
      });
      return res.status(201).send({
        status: true,
        message: MESSAGES[language].MILESTONE_CREATE,
      });
    }
  } catch (err) {
    res.status(501).send({
      status: false,
      message: err.message,
    });
  }
};

exports.createMileStone = async (req, res) => {
  try {
    let {
      job_id,

      milestone_name,
      date,
      description,
      multi_lang_status,
      amount,
      payment_term,
      multi_lang_payment_term,
    } = req.body;
    const language = req.get("Language");
    const find_bid = await JobBidModel.findOne({
      job_id,
      provider_id: req.userId,
    });
    multi_lang_payment_term = JSON.parse(multi_lang_payment_term);
    if (multi_lang_payment_term["en"] != payment_term) {
      return res.status(201).send({
        status: false,
        message: MESSAGES[language].INVALID_PAYMENT_TERMS,
      });
    }
    if (find_bid) {
      if (JSON.parse(multi_lang_status)["en"] != "requested") {
        return res.status(201).send({
          status: false,
          message: MESSAGES[language].INVALID_PAYMENT_TERMS,
        });
      }
      find_bid.milestone.push({
        milestone_name,
        date,
        description,
        multi_lang_status,
        amount,
      });

      await find_bid.save();
      return res.status(201).send({
        status: true,
        message: MESSAGES[language].MILESTONE_CREATE,
        data: find_bid,
      });
    } else {
      const creat_new_bid = await JobBidModel.create({
        job_id,
        provider_id: req.userId,
        milestone: [
          {
            milestone_name,
            date,
            description,
            multi_lang_status,
            amount,
          },
        ],
      });
      return res.status(201).send({
        status: true,
        message: MESSAGES[language].MILESTONE_CREATE,
        data: creat_new_bid,
      });
    }
  } catch (err) {
    res.status(501).send({
      status: false,
      message: err.message,
    });
  }
};

exports.update_milestone_status = async (req, res) => {
  try {
    const { status, milestone_index, bid_id, language } = req.body;
    const find_bid = await JobBidModel.findOne({ _id: bid_id }).populate(
      "provider_id"
    );
    if (find_bid) {
      find_bid.milestone[milestone_index].status = status;
      find_bid.save();

      let template_name =
        status == "funded"
          ? "MileStone Funded Mail To Provider"
          : status == "realesed"
          ? "MileStone Release Mail To Provider"
          : status == "cancelled"
          ? "MileStone Cancelled Mail To Provide"
          : "";

      const find_Job = await JobModel.aggregate([
        {
          $match: {
            _id: mongoose.Types.ObjectId(find_bid.job_id),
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

      try {
        emailTemplate = await EmailTemplate.findOne({
          name: template_name,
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
        find_bid.provider_id.email
      );
      job_alert_message = job_alert_message.replace(
        /\{PROVIDER_NAME\}/g,
        find_bid.provider_id?.firstName + " " + find_bid.provider_id?.lastName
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
      job_alert_message = job_alert_message.replace(
        /\{MILESTONE_NAME\}/g,
        find_bid.milestone[milestone_index]?.milestone_name
      );
      job_alert_message = decodeEntities(job_alert_message);
      let job_alert_subject = emailTemplate.subject;

      if (find_bid.provider_id?.notificationSettings?.isJobUpdates) {
        emailSendNew(
          find_Job[0].user[0]?.email,
          job_alert_subject,
          job_alert_message
        );
      }
      let link_path =
        process.env.PROVIDER_JOB_DETAILS_PATH ?? "/jobpost/jobdetails";
      const notification_template_provider =
        await get_notification_templateByName(
          template_name,
          find_Job[0],
          find_bid.provider_id,
          find_Job[0].user[0],
          find_bid.milestone[milestone_index]
        );

      create_notification(
        notification_template_provider,
        find_bid.provider_id._id,
        "link",
        `${link_path}/${find_bid.job_id}`
      );
      return res.status(201).send({
        status: true,
        message: MESSAGES[language].STATUS_CHANGE_SUCCESSFULLY,
      });
    }
    return res.status(201).send({
      status: false,
      message: MESSAGES[language].BID_NOT_FOUND,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.update_all_job_bids = async (req, res) => {
  try {
    const { milestone, milestone_index, bid_id } = req.body;
    const find_bid = await JobBidModel.updateMany(
      { payment_term: { $exits: false } },
      { $set: { payment_term: "one_time" } }
    );

    return res.status(201).send({
      status: false,
      message: "update successfully",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
