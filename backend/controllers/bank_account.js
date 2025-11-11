const Bank_account = require("../models/bank_account");
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const moment = require("moment");
const { create_notification } = require("./notification");
const {
  get_notification_templateByName,
  get_notification_templateByNameForBankApproval,
} = require("./notificationTemplate");
const {
  emailSendNew,
  decodeEntities,
  createBankAccountToken,
  createStripeAccount,
  stripAccountRetrive,
} = require("../utils/helper");
const HttpError = require("../http-error");
const EmailTemplate = require("../models/emailTemplate");
const user = require("../models/user");
exports.create_bank_account = async (req, res) => {
  try {
    const {
      account_type,
      bank_name,
      routing_number,
      account_number,
      bank_account_type,
      address,
      receipt_name,
      bank_country,
      city,
      zip_code,
      SWIFT_BIC,
      paypal_email,
      bitcoin_id,
      name,
      country_code,
    } = req.body;

    let qr_image;
    if (req.file) {
      qr_image = req.file.path;
    }
    let obj = {
      account_type,
      bank_name,
      routing_number,
      account_number,

      address,
      receipt_name,
      bank_country,
      city,
      zip_code,
      SWIFT_BIC,
      paypal_email,
      bitcoin_id,
      qr_image,
      name,
      user_id: req.userId,
    };
    if (bank_account_type) {
      obj.bank_account_type = bank_account_type;
    }

   
    let create_account;

    create_account = await Bank_account.create(obj);
  
    res.status(201).send({
      status: true,
      message: "Account Add Successfully",
      data: create_account,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.getAll_bank_account = async (req, res) => {
  try {
    const {
      account_type,
      receipt_name,
      routing_number,
      account_number,
      bank_account_type,
      account_holder_name,
      status,
      dateFrom,
      dateTo,
      limit = 10,
      page = 1,
      sortBy = "createdAt",
      order = "asc",
    } = req.query;

    let filter = {};
    let skip = (page - 1) * limit;

    if (account_type) filter.account_type = account_type;
    if (receipt_name)
      filter.receipt_name = { $regex: receipt_name, $options: "i" };
    if (routing_number) filter.routing_number = parseInt(routing_number);
    if (account_number) filter.account_number = parseInt(account_number);
    if (bank_account_type) filter.bank_account_type = bank_account_type;
    if (status) filter.status = status;
    if (account_holder_name) {
      filter.holder_name = { $regex: account_holder_name, $options: "i" };
    }

    if (dateFrom && dateTo) {
      const fromDate = moment(dateFrom).startOf("day");
      const toDate = moment(dateTo).endOf("day");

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

    const find_bank_account = await Bank_account.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $addFields: {
          holder_name: { $arrayElemAt: ["$user.fullName", 0] },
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
        $limit: parseInt(limit),
      },
    ]);

    const totalCount = await Bank_account.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $addFields: {
          holder_name: { $arrayElemAt: ["$user.fullName", 0] },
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
      message: "Account fetch Successfully",
      data: find_bank_account,
      totalCount: totalCount.length ? totalCount[0].totalCount : 0,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.ExportBankDetails = async (req, res) => {
  try {
    const {
      account_type,
      receipt_name,
      routing_number,
      account_number,
      bank_account_type,
      account_holder_name,
      status,
      dateFrom,
      dateTo,
      per_page = 10,
      page = 1,
      sortBy = "createdAt",
      order = "asc",
    } = req.query;

    let filter = {};
    let skip = (page - 1) * per_page;

    if (account_type) filter.account_type = account_type;
    if (receipt_name)
      filter.receipt_name = { $regex: receipt_name, $options: "i" };
    if (routing_number) filter.routing_number = parseInt(routing_number);
    if (account_number) filter.account_number = parseInt(account_number);
    if (bank_account_type) filter.bank_account_type = bank_account_type;
    if (status) filter.status = status;
    if (account_holder_name) {
      filter.holder_name = { $regex: account_holder_name, $options: "i" };
    }

    if (dateFrom && dateTo) {
      const fromDate = moment(dateFrom).startOf("day");
      const toDate = moment(dateTo).endOf("day");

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

    const find_bank_account = await Bank_account.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $addFields: {
          holder_name: { $arrayElemAt: ["$user.fullName", 0] },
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

    const data = find_bank_account.map((it) => ({
      holder_name: it.holder_name,
      Type: it.account_type,
      name: it.name ?? it.bank_name,

      "Routing Number": it?.routing_number,
      "Account Number": it?.account_number,
      "Account Type": it.bank_account_type,
      "Added On": it.createdAt,
      Primary: it.is_primary,
      Status: it.status,
    }));
    let filePath = "./uploads/images/export/BankAccounts_Export.xlsx";
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, "BankAccount");

    XLSX.writeFile(workbook, filePath);
    res.download(filePath);

   
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.setPrimary_or_not_account = async (req, res) => {
  try {
    const { is_primary, id } = req.body;

    const find_bank_account = await Bank_account.findOne({ _id: id });

    if (find_bank_account) {
      await Bank_account.updateMany(
        { user_id: find_bank_account?.user_id },
        {
          $set: {
            is_primary: false,
          },
        }
      );
      find_bank_account.is_primary = is_primary;
      await find_bank_account.save();
      await Bank_account.updateMany(
        { user_id: req.userId, _id: { $ne: id } },
        { $set: { is_primary: false } }
      );
    } else {
      res.status(201).send({
        status: true,
        message: "account not found",
        data: find_bank_account,
      });
    }

    res.status(201).send({
      status: true,
      message: "Update Successfully",
      data: find_bank_account,
      is_primary,
      id,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.update_account = async (req, res) => {
  try {
    const {
      id,
      account_type,
      bank_name,
      routing_name,
      account_number,
      bank_account_type,
      address,
      receipt_name,
      bank_country,
      city,
      zip_code,
      SWIFT_BIC,
      paypal_email,
      bitcoin_id,
      name,
    } = req.body;

    const find_bank_account = await Bank_account.findOne({ _id: id });

    let qr_image;
    if (req.file) {
      qr_image = req.file.path;
    }

    if (find_bank_account) {
      find_bank_account.account_type = account_type;
      find_bank_account.bank_name = bank_name;
      find_bank_account.routing_name = routing_name;
      find_bank_account.account_number = account_number;
      find_bank_account.address = address;
      find_bank_account.receipt_name = receipt_name;
      find_bank_account.bank_country = bank_country;
      find_bank_account.city = city;
      find_bank_account.zip_code = zip_code;
      find_bank_account.SWIFT_BIC = SWIFT_BIC;
      find_bank_account.paypal_email = paypal_email;
      find_bank_account.bitcoin_id = bitcoin_id;
      find_bank_account.name = name;

      if (qr_image) {
        find_bank_account.qr_image = qr_image;
      }
      if (bank_account_type) {
        find_bank_account.bank_account_type = bank_account_type;
      }

      await find_bank_account.save();
      res.status(201).send({
        status: true,
        message: "Update Successfully",
        data: find_bank_account,
      });
    } else {
      res.status(201).send({
        status: true,
        message: "account not found",
        data: null,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.find_single_account = async (req, res) => {
  try {
    const { id } = req.params;

    const find_bank_account = await Bank_account.aggregate([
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
        $addFields: {
          holder_name: { $arrayElemAt: ["$user.fullName", 0] },
        },
      },
    ]);


    if (find_bank_account.length) {
      res.status(201).send({
        status: true,
        message: "fetch Successfully",
        data: find_bank_account[0],
      });
    } else {
      res.status(201).send({
        status: true,
        message: "account not found",
        data: null,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.remove_account = async (req, res) => {
  try {
    const { id } = req.body;

    const find_bank_account = await Bank_account.findOne({ _id: id });

    if (find_bank_account) {
      await Bank_account.deleteOne({ _id: id });
    } else {
      return res.status(201).send({
        status: true,
        message: "account not found",
        data: null,
      });
    }

    return res.status(201).send({
      status: true,
      message: "delete Successfully",
      data: find_bank_account,
      id,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.getAll_accountForUser = async (req, res) => {
  try {
    const find_bank_account = await Bank_account.find({
      user_id: req.userId,
    });

    res.status(201).send({
      status: true,
      message: "fetch Successfully",
      data: find_bank_account,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.change_status_account = async (req, res) => {
  try {
    const { id, status } = req.body;

    const find_bank_account = await Bank_account.findOne({ _id: id }).populate(
      "user_id"
    );

    if (find_bank_account) {
      find_bank_account.status = status;
      await find_bank_account.save();
      const notification_template_provider =
        await get_notification_templateByNameForBankApproval(
          "Update on Bank Account Approval Status Mail To Provider",
          find_bank_account,
          find_bank_account?.user_id?.fullName
        );

      create_notification(
        notification_template_provider,
        find_bank_account?.user_id._id,
        "none",
        ``
      );
      let emailTemplate;
      try {
        emailTemplate = await EmailTemplate.findOne({
          name: "Update on Bank Account Approval Status Mail To Provider",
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

      let bank_message = emailTemplate.body;

      bank_message = bank_message.replace(
        /\{ZIP_CODE\}/g,
        find_bank_account?.zip_code
      );
      bank_message = bank_message.replace(
        /\{SWIFT_BIC\}/g,
        find_bank_account?.SWIFT_BIC
      );
      bank_message = bank_message.replace(
        /\{PAYPAL_EMAIL\}/g,
        find_bank_account?.paypal_email
      );
      bank_message = bank_message.replace(
        /\{BIT_COIN_ID\}/g,
        find_bank_account?.bitcoin_id
      );
      bank_message = bank_message.replace(
        /\{STATUS\}/g,
        find_bank_account?.status
      );

      bank_message = bank_message.replace(
        /\{PROVIDER_NAME\}/g,
        find_bank_account?.user_id?.fullName
      );
      bank_message = bank_message.replace(
        /\{BANK_NAME\}/g,
        find_bank_account?.bank_name
      );

      bank_message = bank_message.replace(
        /\{ACCOUNT_TYPE\}/g,
        find_bank_account?.account_type
      );
      bank_message = bank_message.replace(/\{NAME\}/g, find_bank_account?.name);
      bank_message = bank_message.replace(
        /\{ROUTING_NUMBER\}/g,
        find_bank_account?.routing_number
      );
      bank_message = bank_message.replace(
        /\{ACCOUNT_NUMBER\}/g,
        find_bank_account?.account_number
      );
      bank_message = bank_message.replace(
        /\{BANK_ACCOUNT_TYPE\}/g,
        find_bank_account?.bank_account_type
      );
      bank_message = bank_message.replace(
        /\{RECEIPT_NAME\}/g,
        find_bank_account?.receipt_name
      );
      bank_message = bank_message.replace(/\{CITY\}/g, find_bank_account?.city);
      bank_message = bank_message.replace(
        /\{BANK_COUNTORY\}/g,
        find_bank_account?.bank_country
      );
      bank_message = bank_message.replace(
        /\{ADDRESS\}/g,
        find_bank_account?.address
      );

      bank_message = bank_message.replace(/\{CITY\}/g, find_bank_account?.city);
      bank_message = decodeEntities(bank_message);
      let job_alert_subject = emailTemplate.subject;

      if (find_bank_account?.user_id?.notificationSettings?.isJobUpdates) {
        emailSendNew(
          find_bank_account?.user_id?.email,
          job_alert_subject,
          bank_message
        );
      }
      res.status(201).send({
        status: true,
        message: "update Successfully",
        id,
        status,
      });
    } else {
      res.status(201).send({
        status: true,
        message: "account not found",
        data: null,
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

exports.stripeAccountCreate = async (req, res) => {
  try {
    const { email, id } = req.body;
    let userDetails = await user.findOne({ _id: id });
    const data = await createStripeAccount(email, userDetails);
    res.status(200).send({
      status: true,
      data: data,
    });
  } catch (error) {
    res.status(501).send({
      status: true,
      message: error.message,
    });
  }
};

exports.createAccount_success = async (req, res) => {
  const { accountId, id } = req.query;

  try {
    const account = await stripAccountRetrive(accountId, id);

    if (account.details_submitted) {
      await user.updateOne(
        { _id: id },
        { $set: { stripe_account_id: accountId } }
      );
      res.json({ message: "Onboarding complete!", account });
    } else {
      res
        .status(400)
        .json({ error: "Onboarding incomplete. Please try again.", account });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
