const Payout = require("../models/payout");
const mongoose = require("mongoose");
const moment = require("moment");
const Transactions = require("../models/transaction");
const user = require("../models/user");
const Bank_account = require("../models/bank_account");
const { generateCustomInvoiceId, stripePayout } = require("../utils/helper");
const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");

exports.get_all_Payouts = async (req, res) => {
  try {
    const {
      in_voice_id,
      total_orders,
      total_amount,
      payout_to,
      payout_from,
      payout_date,
      status,
      host_name,
      per_page = 10,
      page = 1,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    let filter = {};
    let skip = (page - 1) * per_page;

    if (in_voice_id) filter.in_voice_id = in_voice_id;
    if (total_orders) filter.total_orders = parseInttotal_orders(total_orders);
    if (total_amount) filter.total_amount = parseInt(total_amount);

    if (status) filter.status = status;
    if (host_name) {
      filter.host_name = { $regex: host_name, $options: "i" };
    }

    if (payout_from) {
      const fromDate = moment(payout_from).startOf("day");
      const toDate = moment(payout_from).endOf("day");
      if (fromDate.isValid() && toDate.isValid()) {
        filter.payout_from = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }
    if (payout_to) {
      const fromDate = moment(payout_to).startOf("day");
      const toDate = moment(payout_to).endOf("day");
      if (fromDate.isValid() && toDate.isValid()) {
        filter.payout_to = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }

    if (payout_date) {
      const fromDate = moment(payout_date).startOf("day");
      const toDate = moment(payout_date).endOf("day");
      if (fromDate.isValid() && toDate.isValid()) {
        filter.createdAt = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }

    const payouts = await Payout.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "provider_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $addFields: {
          host_name: { $arrayElemAt: ["$user.fullName", 0] },
        },
      },
      {
        $match: filter,
      },
      {
        $sort: {
          [sortBy]: order === "desc" ? -1 : 1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: parseInt(per_page),
      },
    ]);

    const totalCount = await Payout.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "provider_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $addFields: {
          host_name: { $arrayElemAt: ["$user.fullName", 0] },
        },
      },
      {
        $match: filter,
      },
      {
        $sort: {
          [sortBy]: order === "desc" ? -1 : 1,
        },
      },
      {
        $count: "totalCount",
      },
    ]);
    res.status(201).send({
      status: true,
      data: payouts,
      totalCount: totalCount.length ? totalCount[0].totalCount : 0,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.payoutApproval = async (req, res) => {
  try {
    const { id, status } = req.body;
    const find_payout = await Payout.findOne({ _id: id });

    if (find_payout) {
      find_payout.status = status;
      await find_payout.save();
      res.status(201).send({
        status: true,
        message: "update Successfully",
        id,
        status,
      });
    } else {
      res.status(201).send({
        status: true,
        message: "Payout not found",
        data: null,
      });
    }
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_PayoutsForUser = async (req, res) => {
  try {
    const {
      in_voice_id,
      total_orders,
      total_amount,
      enddate,
      startdate,
      status,

      limit = 10,
      page = 1,
    } = req.query;

    let filter = { provider_id: new mongoose.Types.ObjectId(req.userId) };
    let skip = (page - 1) * limit;

    if (in_voice_id) filter.in_voice_id = in_voice_id;
    if (total_orders) filter.total_orders = parseInt(total_orders);
    if (total_amount) filter.total_amount = parseInt(total_amount);

    if (status) filter.status = status;

    if (startdate && enddate) {
      const fromDate = moment(startdate).startOf("day");
      const toDate = moment(enddate).endOf("day");

      if (fromDate.isValid() && toDate.isValid()) {
        filter.createdAt = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }

    const payouts = await Payout.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);


    const totalCount = await Payout.countDocuments(filter);
    const amount_sum = await Payout.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalAmountSum: { $sum: "$total_amount" },
        },
      },
    ]);
    res.status(201).send({
      status: true,
      data: payouts,
      totalCount: totalCount,
      amount_sum: amount_sum.length ? amount_sum[0]?.totalAmountSum : 0,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.genratePayout = async (req, res) => {
  try {
    const find_user = await user.find({
      role: "provider",
      isActive: true,
      isDeleted: false,
    });
    const yesterdayEvening = moment();

    if (find_user.length) {
      const payload = await Promise.all(
        find_user.map(async (it) => {
          const find_bank_account = await Bank_account.findOne({
            user_id: it?._id,
            status: "approved",
            is_primary: true,
          });
          if (find_bank_account) {
            const find_transaction = await Transactions.find({
              status: "completed",
              key: "other_transaction",
              release_date: { $exists: true },
              receiver: it._id,
              receiver_payout: false,
            });
            if (find_transaction.length) {
              const order_ids = find_transaction.map((val) => val._id);
              const total_amount = find_transaction.reduce((acum, val) => {
                return acum + val.total_earning_amount_to_provider;
              }, 0);

              const payout_to = yesterdayEvening.format("YYYY-MM-DD");
              const payout_from = find_transaction[0].release_date;

              await Transactions.updateMany(
                {
                  status: "completed",
                  key: "other_transaction",
                  release_date: { $exists: true },
                  receiver: it._id,
                  receiver_payout: false,
                },
                { $set: { receiver_payout: true } }
              );

              return {
                in_voice_id: generateCustomInvoiceId(),
                provider_id: it._id,
                total_orders: find_transaction.length,
                order_ids,
                total_amount,
                payout_to,
                payout_from,
                bank_id: find_bank_account?._id,
              };
            }
          }
        })
      );

      const validPayload = payload.filter(Boolean);

      if (validPayload.length) {
        await Payout.insertMany(validPayload);
      }
    }

    return res.status(200).send({
      status: false,
      message: "payout genrated.",
    });
  } catch (error) {
    console.error("Error creating payouts:", error);
    return res.status(500).send({
      status: false,
      message: "An error occurred while generating payouts.",
    });
  }
};

exports.get_single_Payouts = async (req, res) => {
  try {
    const { id } = req.params;

    const payouts = await Payout.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(id) },
      },
      {
        $lookup: {
          from: "users",
          localField: "provider_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $lookup: {
          from: "bank_accounts",
          localField: "bank_id",
          foreignField: "_id",
          as: "bank_details",
        },
      },
      {
        $addFields: {
          host_name: { $arrayElemAt: ["$user.fullName", 0] },
        },
      },
    ]);

    res.status(201).send({
      status: true,
      data: payouts.length ? payouts[0] : null,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_PayoutsExport = async (req, res) => {
  try {
    const {
      in_voice_id,
      total_orders,
      total_amount,
      payout_to,
      payout_from,
      payout_date,
      status,
      host_name,

      sortBy = "createdAt",
      order = "asc",
    } = req.query;

    let filter = {};

    if (in_voice_id) filter.in_voice_id = in_voice_id;
    if (total_orders) filter.total_orders = parseInttotal_orders(total_orders);
    if (total_amount) filter.total_amount = parseInt(total_amount);

    if (status) filter.status = status;
    if (host_name) {
      filter.host_name = { $regex: host_name, $options: "i" };
    }

    if (payout_from) {
      const fromDate = moment(payout_from).startOf("day");
      const toDate = moment(payout_from).endOf("day");
      if (fromDate.isValid() && toDate.isValid()) {
        filter.payout_from = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }
    if (payout_to) {
      const fromDate = moment(payout_to).startOf("day");
      const toDate = moment(payout_to).endOf("day");
      if (fromDate.isValid() && toDate.isValid()) {
        filter.payout_to = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }

    if (payout_date) {
      const fromDate = moment(payout_date).startOf("day");
      const toDate = moment(payout_date).endOf("day");
      if (fromDate.isValid() && toDate.isValid()) {
        filter.createdAt = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }

    const payouts = await Payout.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "provider_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $addFields: {
          host_name: { $arrayElemAt: ["$user.fullName", 0] },
        },
      },
      {
        $match: filter,
      },
      {
        $sort: {
          [sortBy]: order === "desc" ? -1 : 1,
        },
      },
    ]);

    const data = payouts.map((val) => ({
      HostName: val?.host_name,
      InvoiceNumber: val.in_voice_id,
      "Number of total Orders": val.total_orders,
      "Amount of total orders": val.total_amount,
      "Payout date": moment(val.createdAt).format("DD/MM/YYYY"),
      "Payout Form Date": moment(val.payout_from).format("DD/MM/YYYY"),
      "Payout End Date": moment(val.payout_to).format("DD/MM/YYYY"),
      Status: val.status,
    }));

    let filePath = "./uploads/images/export/Payout_Export.xlsx";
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

exports.get_all_PayoutsForUserExpots = async (req, res) => {
  try {
    const {
      in_voice_id,
      total_orders,
      total_amount,
      enddate,
      startdate,
      status,
      userId,
    } = req.query;

    let filter = { provider_id: new mongoose.Types.ObjectId(userId) };

    if (in_voice_id) filter.in_voice_id = in_voice_id;
    if (total_orders) filter.total_orders = parseInt(total_orders);
    if (total_amount) filter.total_amount = parseInt(total_amount);

    if (status) filter.status = status;

    if (startdate && enddate) {
      const fromDate = moment(startdate).startOf("day");
      const toDate = moment(enddate).endOf("day");

      if (fromDate.isValid() && toDate.isValid()) {
        filter.createdAt = {
          $gte: fromDate.toDate(),
          $lte: toDate.toDate(),
        };
      } else {
        return res.status(400).send({
          status: false,
          message: "Invalid date format",
        });
      }
    }

    const payouts = await Payout.find(filter).sort({ createdAt: -1 });


    const data = payouts.map((val, i) => ({
      "#": i + 1,
      InvoiceNumber: val.in_voice_id,
      "Number of total Orders": val.total_orders,
      "Total Amount": val.total_amount,
      "Payout Date": val.createdAt,
      "Payout Form Date": val.payout_from,
      "Payout To Date": val.payout_to,
      Status: val.status,
    }));

    let filePath = "../Payout_Export.xlsx";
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

exports.deletePayout = async (req, res) => {
  const { id } = req.body;

  try {
    await Payout.deleteOne({ _id: id });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not delete Payout",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Payout Deleted Successfully.",
    id,
  }); 
};

exports.stripePayoutApi = async (req, res) => {
  const { id, amount } = req.body;

  try {
    const result = await stripePayout(id, amount);
    res.status(200).json({
      status: true,
      message: "Payout Successfully.",
      data: result,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not delete Payout",
      500
    );
    return next(error);
  }
};
