const axios = require("axios");
const Transactions = require("../models/transaction");
const mongoose = require("mongoose");
const moment = require("moment");
const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");
exports.addCard = async (req, res) => {
  const { cardNumber, cardExpiry, cardCvv, amount } = req.body;
  const API_KEY =
    "ZWI2ODlmMTMtZTM0YS00MWYwLWE2MWMtM2JkMmVmOWRlZmRjOmI2OTlmNjdmLWI4MDEtNDJhMC05NzdiLTNiYTFkNTI0Mzc5MQ==";

  const API_URL = "https://sandbox.ngenius.com/v1/transactions";
 

  try {
    const response = await axios.post(
      API_URL,
      {
        cardNumber,
        cardExpiry,
        cardCvv,
        amount,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).json(response.data);
  } catch (error) {
    res.status(error.response ? error.response.status : 500).json({
      message: error.message,
      details: error.response ? error.response.data : null,
    });
  }
};

exports.get_all_transactionOfuser = async (req, res) => {
  try {
    const { limit, page, job_no, category, subcategory } = req.query;
    let skip = (parseInt(page) - 1) * parseInt(limit);
    const user_id = req.userId;
    const language = req.get("Language");

    let filter = {};
    let date_filter = {};

    if (category) {
      filter.category = new mongoose.Types.ObjectId(category);
    }
    if (subcategory) {
      filter.subcategory = new mongoose.Types.ObjectId(subcategory);
    }
    if (job_no) {
      filter.job_no = job_no;
    }

    let start_date = req.query.start_date;
    let end_date = req.query.end_date;

    if (start_date && end_date) {
      let startdate = moment(start_date, "DD-MM-YYYY")
        .startOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      let enddate = moment(end_date, "DD-MM-YYYY")
        .endOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      date_filter.sortedDate = {
        $gte: new Date(startdate),
        $lte: new Date(enddate),
      };
    }

    let pipeline = [
      {
        $match: {
          $or: [
            { sender: new mongoose.Types.ObjectId(user_id) },
            { receiver: new mongoose.Types.ObjectId(user_id) },
          ],
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory",
                foreignField: "_id",
                pipeline: [
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  { $project: { Name: "$content.name" } },
                ],
                as: "subcategory",
              },
            },
            {
              $unwind: {
                path: "$subcategory",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                pipeline: [
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  { $project: { Name: "$content.name" } },
                ],
                as: "category",
              },
            },
            {
              $unwind: {
                path: "$category",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                category: 1,
                subcategory: 1,
                job_id: 1,
                title: 1,
              },
            },
          ],
          as: "jobs",
        },
      },
      {
        $addFields: {
          job_no: { $arrayElemAt: ["$jobs.job_id", 0] },
          subcategory: { $arrayElemAt: ["$jobs.subcategory._id", 0] },
          category: { $arrayElemAt: ["$jobs.category._id", 0] },
          sortedDate: {
            $cond: {
              if: { $ne: [{ $type: "$job_id" }, "missing"] },
              then: "$release_date",
              else: "$createdAt",
            },
          },
        },
      },
      {
        $match: {
          ...date_filter,
        },
      },
    ];

    if (Object.keys(filter).length) {
      pipeline.push({ $match: filter });
    }


    const findTransaction = await Transactions.aggregate([
      ...pipeline,
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "receiverDetails",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "senderDetails",
        },
      },
      {
        $lookup: {
          from: "promotion_plans",
          localField: "promotion_plan_id",
          foreignField: "_id",
          pipeline: [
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
              $project: {
                category: { $arrayElemAt: ["$category", 0] },
                subcategory: { $arrayElemAt: ["$subcategory", 0] },

                plan_info: 1,
              },
            },
          ],
          as: "promotion_plan",
        },
      },
      {
        $lookup: {
          from: "subscriptinoplans",
          localField: "subscription_plan_id",
          foreignField: "_id",
          pipeline: [
            {
              $addFields: {
                subscription_info: `$multi_lang_data.${language}`,
              },
            },

            {
              $project: {
                subscription_info: 1,
              },
            },
          ],
          as: "SubscriptinoPlan",
        },
      },

      {
        $sort: {
          sortedDate: -1,
        },
      },
      {
        $skip: parseInt(skip),
      },
      {
        $limit: parseInt(limit),
      },
      {
        $project: {
          _id: 1,
          amount: {
            $cond: {
              if: {
                $and: [
                  { $gt: [{ $size: "$jobs" }, 0] },
                  { $eq: [req.userdata.role, "provider"] },
                ],
              },
              then: "$total_earning_amount_to_provider",
              else: "$amount",
            },
          },
          total_earning_amount_to_provider: 1,
          payment_method: 1,
          status: 1,
          description: `$description.${language}`,
          release_date: 1,
          updatedAt: 1,
          jobs: { $arrayElemAt: ["$jobs", 0] },
          SubscriptinoPlan: { $arrayElemAt: ["$SubscriptinoPlan", 0] },
          promotion_plan: { $arrayElemAt: ["$promotion_plan", 0] },
          paidTo: {
            $cond: {
              if: {
                $eq: ["$sender", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$receiverDetails",
              else: null,
            },
          },
          sortedDate: 1,
          receiveFrom: {
            $cond: {
              if: {
                $eq: ["$receiver", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$senderDetails",
              else: null,
            },
          },
          tasks_id: 1,
          milestone_id: 1,
          milestone_name: 1,
        },
      },
    ]);
    const transaction_count = await Transactions.aggregate([
      ...pipeline,
      { $count: "totalCount" },
    ]);
    res.status(201).send({
      status: true,
      data: findTransaction,
      totalCount: transaction_count.length
        ? transaction_count[0].totalCount
        : 0,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_transactionOfuserExport = async (req, res) => {
  try {
    const { job_no, category, subcategory, user_id, language } = req.query;

    let filter = {};
    let date_filter = {};

    if (category) {
      filter.category = new mongoose.Types.ObjectId(category);
    }
    if (subcategory) {
      filter.subcategory = new mongoose.Types.ObjectId(subcategory);
    }
    if (job_no) {
      filter.job_no = job_no;
    }

    let start_date = req.query.start_date;
    let end_date = req.query.end_date;

    if (start_date && end_date) {
      let startdate = moment(start_date, "DD-MM-YYYY")
        .startOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      let enddate = moment(end_date, "DD-MM-YYYY")
        .endOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      date_filter.sortedDate = {
        $gte: new Date(startdate),
        $lte: new Date(enddate),
      };
    }
    let pipeline = [
      {
        $match: {
          $or: [
            { sender: new mongoose.Types.ObjectId(user_id) },
            { receiver: new mongoose.Types.ObjectId(user_id) },
          ],
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory",
                foreignField: "_id",
                pipeline: [
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  { $project: { Name: "$content.name" } },
                ],
                as: "subcategory",
              },
            },
            {
              $unwind: "$subcategory",
            },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                pipeline: [
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  { $project: { Name: "$content.name" } },
                ],
                as: "category",
              },
            },
            {
              $unwind: "$category",
            },
            {
              $project: {
                category: 1,
                subcategory: 1,
                job_id: 1,
                title: 1,
              },
            },
          ],
          as: "jobs",
        },
      },
      {
        $addFields: {
          job_no: { $arrayElemAt: ["$jobs.job_id", 0] },
          subcategory: { $arrayElemAt: ["$jobs.subcategory._id", 0] },
          category: { $arrayElemAt: ["$jobs.category._id", 0] },
          sortedDate: {
            $cond: {
              if: { $ne: [{ $type: "$job_id" }, "missing"] },
              then: "$release_date",
              else: "$createdAt",
            },
          },
        },
      },
      {
        $match: {
          ...date_filter,
        },
      },
    ];

    if (Object.keys(filter).length) {
      pipeline.push({ $match: filter });
    }


    const findTransaction = await Transactions.aggregate([
      ...pipeline,
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "receiverDetails",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "senderDetails",
        },
      },
      {
        $lookup: {
          from: "promotion_plans",
          localField: "promotion_plan_id",
          foreignField: "_id",
          pipeline: [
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
              $project: {
                category: { $arrayElemAt: ["$category", 0] },
                subcategory: { $arrayElemAt: ["$subcategory", 0] },

                plan_info: 1,
              },
            },
          ],
          as: "promotion_plan",
        },
      },
      {
        $lookup: {
          from: "subscriptinoplans",
          localField: "subscription_plan_id",
          foreignField: "_id",
          pipeline: [
            {
              $addFields: {
                subscription_info: `$multi_lang_data.${language}`,
              },
            },

            {
              $project: {
                subscription_info: 1,
              },
            },
          ],
          as: "SubscriptinoPlan",
        },
      },
      {
        $sort: {
          sortedDate: -1,
        },
      },

      {
        $project: {
          _id: 1,
          amount: {
            $cond: {
              if: { $gt: [{ $size: "$jobs" }, 0] },
              then: "$total_earning_amount_to_provider",
              else: "$amount",
            },
          },
          total_earning_amount_to_provider: 1,
          payment_method: 1,
          status: 1,
          description: `$description.${language}`,
          release_date: 1,
          updatedAt: 1,
          jobs: { $arrayElemAt: ["$jobs", 0] },
          SubscriptinoPlan: { $arrayElemAt: ["$SubscriptinoPlan", 0] },
          promotion_plan: { $arrayElemAt: ["$promotion_plan", 0] },
          paidTo: {
            $cond: {
              if: {
                $eq: ["$sender", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$receiverDetails",
              else: null,
            },
          },
          receiveFrom: {
            $cond: {
              if: {
                $eq: ["$receiver", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$senderDetails",
              else: null,
            },
          },
          sortedDate: 1,
          tasks_id: 1,
          milestone_id: 1,
          milestone_name: 1,
        },
      },
    ]);

    const data = findTransaction.map((val, i) => ({
      Title: val?.jobs?.title ?? val?.SubscriptinoPlan?.subscription_info?.name,
      Service: val?.jobs?.category?.Name
        ? val?.jobs?.category?.Name + "/" + val?.jobs?.subcategory?.Name
        : "",
      "Job No.": val?.jobs?.job_id ?? "",
      "Source From": val.val?.task_id
        ? "Additional Tasks"
        : val?.milestone_id
        ? val?.milestone_name
        : val?.jobs
        ? "Job"
        : "",
      "Payment Method": val?.payment_method,
      "Project Start Date": val?.jobs?.job_start_date ?? "",
      "Project Complete Date": val?.jobs?.job_complete_date ?? "",
      Amount: val?.amount,
    }));


    let filePath = path.join(
      __dirname,
      "../uploads/images/export/Transaction_Export.xlsx"
    );

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data); 
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transaction");


    XLSX.writeFile(workbook, filePath);


    res.download(filePath);
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_EarningOfuser = async (req, res) => {
  try {
    const { limit, page, job_no, category, subcategory } = req.query;
    let skip = (parseInt(page) - 1) * parseInt(limit);
    const user_id = req.userId;
    const language = req.get("Language");

    let filter = {};
    let date_filter = { release_date: { $exists: true } };

    if (category) {
      filter.category = new mongoose.Types.ObjectId(category);
    }
    if (subcategory) {
      filter.subcategory = new mongoose.Types.ObjectId(subcategory);
    }
    if (job_no) {
      filter.job_no = job_no;
    }

    let start_date = req.query.start_date;
    let end_date = req.query.end_date;

    if (start_date && end_date) {
      let startdate = moment(start_date, "DD-MM-YYYY")
        .startOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      let enddate = moment(end_date, "DD-MM-YYYY")
        .endOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      date_filter.release_date = {
        $gte: new Date(startdate),
        $lte: new Date(enddate),
      };
    }

    let pipeline = [
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(user_id),
          ...date_filter,
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "subcategory",
              },
            },
            {
              $unwind: {
                path: "$subcategory",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "category",
              },
            },
            {
              $unwind: {
                path: "$category",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      Name: "$fullName",
                      profilePic: 1,
                    },
                  },
                ],
                as: "user",
              },
            },
            {
              $project: {
                category: 1,
                subcategory: 1,
                job_id: 1,
                user: 1,
                title: 1,
                job_complete_date: 1,
                job_start_date: 1,
              },
            },
          ],
          as: "jobs",
        },
      },
      {
        $addFields: {
          job_no: { $arrayElemAt: ["$jobs.job_id", 0] },
          subcategory: { $arrayElemAt: ["$jobs.subcategory._id", 0] },
          category: { $arrayElemAt: ["$jobs.category._id", 0] },
        },
      },
    ];

    if (filter) {
      pipeline.push({
        $match: filter,
      });
    }

    const findTransaction = await Transactions.aggregate([
      ...pipeline,
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "receiverDetails",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "senderDetails",
        },
      },
      {
        $sort: {
          release_date: -1,
        },
      },
      {
        $skip: parseInt(skip),
      },
      {
        $limit: parseInt(limit),
      },

      {
        $project: {
          _id: 1,
          task_id: 1,
          milestone_id: 1,
          milestone_name: 1,
          amount: "$total_earning_amount_to_provider",
          total_earning_amount_to_provider: 1,
          platformFee: "$total_earning_amount_to_admin",
          totalAmount: "$amount",
          payment_method: 1,
          subcategory: 1,
          category: 1,
          status: 1,
          release_date: 1,
          updatedAt: 1,
          jobs: { $arrayElemAt: ["$jobs", 0] },
          job_no: 1,

          paidTo: {
            $cond: {
              if: {
                $eq: ["$sender", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$receiverDetails",
              else: null,
            },
          },
          receiveFrom: {
            $cond: {
              if: {
                $eq: ["$receiver", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$senderDetails",
              else: null,
            },
          },
        },
      },
    ]);

    const transaction_count = await Transactions.aggregate([
      ...pipeline,
      { $count: "totalCount" },
    ]);
    res.status(201).send({
      status: true,
      data: findTransaction,
      totalCount: transaction_count.length
        ? transaction_count[0].totalCount
        : 0,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_EarningOfuserExport = async (req, res) => {
  try {
    const { job_no, category, subcategory, user_id, language } = req.query;


    let filter = {};
    let date_filter = { release_date: { $exists: true } };

    if (category) {
      filter.category = new mongoose.Types.ObjectId(category);
    }
    if (subcategory) {
      filter.subcategory = new mongoose.Types.ObjectId(subcategory);
    }
    if (job_no) {
      filter.job_no = job_no;
    }

    let start_date = req.query.start_date;
    let end_date = req.query.end_date;

    if (start_date && end_date) {
      let startdate = moment(start_date, "DD-MM-YYYY")
        .startOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      let enddate = moment(end_date, "DD-MM-YYYY")
        .endOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      date_filter.release_date = {
        $gte: new Date(startdate),
        $lte: new Date(enddate),
      };
    }

    let pipeline = [
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(user_id),
          ...date_filter,
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "subcategory",
              },
            },
            {
              $unwind: "$subcategory",
            },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "category",
              },
            },
            {
              $unwind: "$category",
            },
            {
              $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      Name: "$fullName",
                      profilePic: 1,
                    },
                  },
                ],
                as: "user",
              },
            },
            {
              $project: {
                category: 1,
                subcategory: 1,
                job_id: 1,
                user: 1,
                title: 1,
                job_complete_date: 1,
                job_start_date: 1,
              },
            },
          ],
          as: "jobs",
        },
      },
      {
        $addFields: {
          job_no: { $arrayElemAt: ["$jobs.job_id", 0] },
          subcategory: { $arrayElemAt: ["$jobs.subcategory._id", 0] },
          category: { $arrayElemAt: ["$jobs.category._id", 0] },
        },
      },
    ];

    if (filter) {
      pipeline.push({
        $match: filter,
      });
    }

    const findTransaction = await Transactions.aggregate([
      ...pipeline,
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "receiverDetails",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "senderDetails",
        },
      },
      {
        $sort: {
          release_date: -1,
        },
      },

      {
        $project: {
          _id: 1,
          task_id: 1,
          milestone_id: 1,
          milestone_name: 1,
          amount: "$total_earning_amount_to_provider",
          total_earning_amount_to_provider: 1,
          payment_method: 1,
          subcategory: 1,
          category: 1,
          status: 1,
          release_date: 1,
          updatedAt: 1,
          jobs: { $arrayElemAt: ["$jobs", 0] },
          job_no: 1,

          paidTo: {
            $cond: {
              if: {
                $eq: ["$sender", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$receiverDetails",
              else: null,
            },
          },
          receiveFrom: {
            $cond: {
              if: {
                $eq: ["$receiver", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$senderDetails",
              else: null,
            },
          },
        },
      },
    ]);

    const data = findTransaction.map((val, i) => ({
      Title: val?.jobs?.title,
      Service: val?.jobs?.category?.Name + "/" + val?.jobs?.subcategory?.Name,
      "Job No.": val?.jobs?.job_id,
      "Source From": val.val?.task_id
        ? "Additional Tasks"
        : val?.milestone_id
        ? val?.milestone_name
        : "Job",
      "Payment Method": val?.payment_method,
      "Project Start Date": val?.jobs?.job_start_date,
      "Project Complete Date": val?.jobs?.job_complete_date ?? "",
      Amount: val?.total_earning_amount_to_provider,
    }));
    let filePath = path.join(
      __dirname,
      "../uploads/images/export/Transaction_Export.xlsx"
    );


    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data); 
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transaction");

    XLSX.writeFile(workbook, filePath);


    res.download(filePath);
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_upcommingPayouts = async (req, res) => {
  try {
    const { limit, page, job_no, category, subcategory } = req.query;
    let skip = (parseInt(page) - 1) * parseInt(limit);
    const user_id = req.userId;
    const language = req.get("Language");
    let filter = {};
    let date_filter = {
      release_date: { $exists: false },
      payment_release_status: "funded",
    };

    if (category) {
      filter.category = new mongoose.Types.ObjectId(category);
    }
    if (subcategory) {
      filter.subcategory = new mongoose.Types.ObjectId(subcategory);
    }
    if (job_no) {
      filter.job_no = job_no;
    }

    let start_date = req.query.start_date;
    let end_date = req.query.end_date;

    if (start_date && end_date) {
      let startdate = moment(start_date, "DD-MM-YYYY")
        .startOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      let enddate = moment(end_date, "DD-MM-YYYY")
        .endOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      date_filter.createdAt = {
        $gte: new Date(startdate),
        $lte: new Date(enddate),
      };
    }

    let pipeline = [
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(user_id),
          ...date_filter,
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "subcategory",
              },
            },
            {
              $unwind: {
                path: "$subcategory",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "category",
              },
            },
            {
              $unwind: {
                path: "$category",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      Name: "$fullName",
                      profilePic: 1,
                    },
                  },
                ],
                as: "user",
              },
            },
            {
              $project: {
                category: 1,
                subcategory: 1,
                job_id: 1,
                user: 1,
                title: 1,
                job_complete_date: 1,
                job_start_date: 1,
              },
            },
          ],
          as: "jobs",
        },
      },
      {
        $addFields: {
          job_no: { $arrayElemAt: ["$jobs.job_id", 0] },
          subcategory: { $arrayElemAt: ["$jobs.subcategory._id", 0] },
          category: { $arrayElemAt: ["$jobs.category._id", 0] },
        },
      },
    ];

    if (filter) {
      pipeline.push({
        $match: filter,
      });
    }

    const findTransaction = await Transactions.aggregate([
      ...pipeline,
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "receiverDetails",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "senderDetails",
        },
      },
      {
        $sort: {
          release_date: -1,
        },
      },

      {
        $skip: parseInt(skip),
      },
      {
        $limit: parseInt(limit),
      },
      {
        $project: {
          _id: 1,
          task_id: 1,
          milestone_id: 1,
          milestone_name: 1,
          amount: 1,
          payment_method: 1,
          subcategory: 1,
          category: 1,
          status: 1,
          release_date: 1,
          updatedAt: 1,
          createdAt: 1,
          jobs: { $arrayElemAt: ["$jobs", 0] },
          job_no: 1,
          total_earning_amount_to_provider: 1,

          paidTo: {
            $cond: {
              if: {
                $eq: ["$sender", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$receiverDetails",
              else: null,
            },
          },
          receiveFrom: {
            $cond: {
              if: {
                $eq: ["$receiver", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$senderDetails",
              else: null,
            },
          },
        },
      },
    ]);

    const transaction_count = await Transactions.aggregate([
      ...pipeline,
      { $count: "totalCount" },
    ]);

    const amount_sum = await Transactions.aggregate([
      ...pipeline,
      {
        $group: {
          _id: null,
          totalAmountSum: { $sum: "$total_earning_amount_to_provider" },
        },
      },
    ]);
    res.status(201).send({
      status: true,
      data: findTransaction,
      amount_sum: amount_sum.length ? amount_sum[0].totalAmountSum : 0,
      totalCount: transaction_count.length
        ? transaction_count[0].totalCount
        : 0,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.getAll_transactionForAdminByTransactionId = async (req, res) => {
  try {
    let {
      page = 1,
      per_page = 10,
      sortBy = "createdAt",
      order = "asc",
      customer,
      provider,
      status,
      job_id,
      transaction_id,
      dateFrom,
      dateTo,
      ids,
    } = req.query;

    page = parseInt(page);
    per_page = parseInt(per_page);

    if (isNaN(page) || page < 1) {
      return res.status(400).send({
        status: false,
        message: "Invalid page number",
      });
    }
    if (isNaN(per_page) || per_page < 1) {
      return res.status(400).send({
        status: false,
        message: "Invalid per_page number",
      });
    }

    let skip = (page - 1) * per_page;
    if (ids && JSON.parse(ids)?.length) {
      ids = JSON.parse(ids)?.map((it) => {
        return new mongoose.Types.ObjectId(it);
      });
    }
    let uperfilter = {
        _id: { $in: ids },
      },
      lowerfilter = {};

    if (customer) {
      lowerfilter.customerName = { $regex: customer, $options: "i" };
    }
    if (provider) {
      lowerfilter.provider = { $regex: provider, $options: "i" };
    }
    if (status && status.trim()) {
      uperfilter.status = status;
    }
    if (job_id) {
      lowerfilter.job_id = job_id;
    }
    if (transaction_id) {
      uperfilter.transaction_id = transaction_id;
    }

    if (dateFrom && dateTo) {
      const fromDate = new Date(dateFrom);
      const toDate = new Date(dateTo);

      if (!isNaN(fromDate.getTime()) && !isNaN(toDate.getTime())) {
        uperfilter.createdAt = {
          $gte: fromDate,
          $lte: toDate,
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }

    const findTransaction = await Transactions.aggregate([
      {
        $match: uperfilter,
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          as: "jobsdata",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          as: "senderData",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          as: "receiverData",
        },
      },
      {
        $addFields: {
          customerName: { $arrayElemAt: ["$senderData.fullName", 0] },
          Customer: { $arrayElemAt: ["$senderData.fullName", 0] },
          provider: { $arrayElemAt: ["$receiverData.fullName", 0] },
          job_id: { $arrayElemAt: ["$jobsdata.job_id", 0] },
        },
      },
      {
        $match: lowerfilter,
      },
      {
        $sort: {
          [sortBy]: order.trim() == "desc" ? -1 : 1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: per_page,
      },
    ]);

    const totalDocuments = await Transactions.aggregate([
      {
        $match: uperfilter,
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          as: "jobsdata",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          as: "senderData",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          as: "receiverData",
        },
      },
      {
        $addFields: {
          customerName: { $arrayElemAt: ["$senderData.fullName", 0] },
          provider: { $arrayElemAt: ["$receiverData.fullName", 0] },
          job_id: { $arrayElemAt: ["$jobsdata.job_id", 0] },
        },
      },
      {
        $match: lowerfilter,
      },
      {
        $count: "totalDocuments",
      },
    ]);

    const totalCount =
      totalDocuments.length > 0 ? totalDocuments[0].totalDocuments : 0;

    res.status(200).send({
      status: true,
      message: "Fetched successfully",
      data: findTransaction,
      totalDocuments: totalCount,
      totalPages: Math.ceil(totalCount / per_page),
      currentPage: page,
      order,
    });
  } catch (error) {
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_upcommingPayoutsExport = async (req, res) => {
  try {
    const { job_no, user_id, category, subcategory, language } = req.query;


    let filter = {};
    let date_filter = {
      release_date: { $exists: false },
      payment_release_status: "funded",
    };

    if (category) {
      filter.category = new mongoose.Types.ObjectId(category);
    }
    if (subcategory) {
      filter.subcategory = new mongoose.Types.ObjectId(subcategory);
    }
    if (job_no) {
      filter.job_no = job_no;
    }

    let start_date = req.query.start_date;
    let end_date = req.query.end_date;

    if (start_date && end_date) {
      let startdate = moment(start_date, "DD-MM-YYYY")
        .startOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      let enddate = moment(end_date, "DD-MM-YYYY")
        .endOf("day")
        .format("YYYY-MM-DDTHH:mm:ss");
      date_filter.createdAt = {
        $gte: new Date(startdate),
        $lte: new Date(enddate),
      };
    }

    let pipeline = [
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(user_id),
          ...date_filter,
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "subcategory",
              },
            },
            {
              $unwind: "$subcategory",
            },
            {
              $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                pipeline: [
                  {
                    $unwind: "$content",
                  },
                  {
                    $match: {
                      "content.language_Id": language,
                    },
                  },
                  {
                    $project: {
                      Name: "$content.name",
                    },
                  },
                ],
                as: "category",
              },
            },
            {
              $unwind: "$category",
            },
            {
              $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                pipeline: [
                  {
                    $project: {
                      Name: "$fullName",
                      profilePic: 1,
                    },
                  },
                ],
                as: "user",
              },
            },
            {
              $project: {
                category: 1,
                subcategory: 1,
                job_id: 1,
                user: 1,
                title: 1,
                job_complete_date: 1,
                job_start_date: 1,
              },
            },
          ],
          as: "jobs",
        },
      },
      {
        $addFields: {
          job_no: { $arrayElemAt: ["$jobs.job_id", 0] },
          subcategory: { $arrayElemAt: ["$jobs.subcategory._id", 0] },
          category: { $arrayElemAt: ["$jobs.category._id", 0] },
        },
      },
    ];

    if (filter) {
      pipeline.push({
        $match: filter,
      });
    }

    const findTransaction = await Transactions.aggregate([
      ...pipeline,
      {
        $lookup: {
          from: "users",
          localField: "receiver",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "receiverDetails",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
              },
            },
          ],
          as: "senderDetails",
        },
      },
      {
        $sort: {
          release_date: -1,
        },
      },

      {
        $project: {
          _id: 1,
          task_id: 1,
          milestone_id: 1,
          milestone_name: 1,
          amount: 1,
          payment_method: 1,
          subcategory: 1,
          category: 1,
          status: 1,
          release_date: 1,
          updatedAt: 1,
          createdAt: 1,
          jobs: { $arrayElemAt: ["$jobs", 0] },
          job_no: 1,
          total_earning_amount_to_provider: 1,

          paidTo: {
            $cond: {
              if: {
                $eq: ["$sender", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$receiverDetails",
              else: null,
            },
          },
          receiveFrom: {
            $cond: {
              if: {
                $eq: ["$receiver", new mongoose.Types.ObjectId(user_id)],
              },
              then: "$senderDetails",
              else: null,
            },
          },
        },
      },
    ]);


    const data = findTransaction.map((val, i) => ({
      Title: val?.jobs?.title,
      Service: val?.jobs?.category?.Name + "/" + val?.jobs?.subcategory?.Name,
      "Job No.": val?.jobs?.job_id,
      "Source From": val.val?.task_id
        ? "Additional Tasks"
        : val?.milestone_id
        ? val?.milestone_name
        : "Job",
      "Payment Method": val?.payment_method,
      "Project Start Date": val?.jobs?.job_start_date,
      "Project Complete Date": val?.jobs?.job_complete_date ?? "",
      Amount: val?.total_earning_amount_to_provider,
    }));

    let filePath = path.join(
      __dirname,
      "../uploads/images/export/Transactions_Export.xlsx"
    );
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Payouts");

    XLSX.writeFile(workbook, filePath);
    res.download(filePath);
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};
