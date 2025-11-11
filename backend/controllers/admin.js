const { validationResult } = require("express-validator");
const ObjectId = require("mongoose").Types.ObjectId;
const jwt = require("jsonwebtoken");
const path = require("path");
const Admin = require("../models/admin");
const Setting = require("../models/setting");
const HttpError = require("../http-error");
const generateToken = require("../utils/generateToken");
const mongoose = require("mongoose");
const XLSX = require("xlsx");
const fs = require("fs");
const EmailTemplate = require("../models/emailTemplate");

const speakeasy = require("speakeasy");
const qrcode = require("qrcode");
const {
  decodeEntities,
  emailSend,
  reduxSettingData,
  MASTER_CURRENCY,
  languages,
  createStripRefund,
} = require("../utils/helper");
const Settings = require("../models/setting");

const { SORT, SKIP, LIMIT } = require("../utils/aggregate");
const Language = require("../models/language");
const ExpriencePointSetting = require("../models/exprienceProintSetting");
const { sendErrorResponse } = require("../utils/ResponseHelper");
const XpPoints = require("../models/xp_points");
const Transactions = require("../models/transaction");

const SETTING_AGGREGATE = () => [
  {
    $match: {
      key: {
        $in: reduxSettingData,
      },
    },
  },
  {
    $addFields: {
      newKey: {
        $split: ["$key", "."],
      },
    },
  },
  {
    $project: {
      value: 1,
      newKey: {
        $arrayElemAt: ["$newKey", 1],
      },
      selected: 1,
    },
  },
];

exports.login = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Validation failed, entered data is incorrect",
      422
    );
    return next(error);
  }

  const { email, password } = req.body;

  let existingAdmin;

  try {
    existingAdmin = await Admin.findOne({ email });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Logging in failed #a",
      500
    );
    return next(error);
  }

  if (!existingAdmin) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Your email is not registered with Tasky.",
      422
    );
    return next(error);
  }

  if (!(await existingAdmin.matchPassword(password))) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Email or Password is incorrect",
      422
    );
    return next(error);
  }

  if (!existingAdmin.isActive) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Admin is not active",
      422
    );
    return next(error);
  }

  let setting;

  try {
    setting = await Setting.aggregate(SETTING_AGGREGATE());
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went worng while fetching setting",
      500
    );
    return next(error);
  }
  let twoFA_login = false;
  if (existingAdmin?.twoFactorverify) {
    twoFA_login = true;
  }
  res.status(200).json({
    status: true,
    message: "Admin Logged In Successfully",
    token: generateToken(existingAdmin._id, true),
    id: existingAdmin._id,
    name: existingAdmin.name,
    email: existingAdmin.email,
    roleId: existingAdmin.roleId,
    permissions: existingAdmin.permissions,
    role: existingAdmin.role,
    setting,
    ...existingAdmin,
    twoFA_login,
  });
};

exports.signup = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Validation failed, entered data is incorrect",
      422
    );
    return next(error);
  }

  const { email, password } = req.body;

  try {
    existingAdmin = await Admin.findOne({ email }).select({ email: 1 }).lean();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Signing up failed #a",
      500
    );
    return next(error);
  }

  if (existingAdmin) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Email Id already exists",
      422
    );
    return next(error);
  }

  const newAdmin = new Admin({
    email,
    password,
  });

  try {
    await newAdmin.save();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Signing up failed #b",
      500
    );
    return next(error);
  }

  res.status(201).json({
    status: true,
    message: "Admin Signed Up Successfully",
  });
};

exports.verifyToken = async (req, res, next) => {
  const { token } = req.body;

  let decodedToken;

  try {
    decodedToken = jwt.verify(token, process.env.JWT);
  } catch (err) {

    return res.status(200).json({
      status: false,
    });
  }

  let { id, isAdmin } = decodedToken;

  if (!isAdmin) {
    return res.status(200).json({
      status: false,
    });
  }

  let admin;

  try {
    admin = await Admin.findById(id).lean();
  } catch (err) {
 
    return res.status(200).json({
      status: false,
    });
  }

  if (!admin) {
    return res.status(200).json({
      status: false,
    });
  } else {
    let setting;

    try {
      setting = await Setting.aggregate(SETTING_AGGREGATE());
    } catch (err) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Something went wrong while fetching setting",
        500
      );
      return next(error);
    }


    return res.status(200).json({
      status: true,
      id,
      name: admin.name,
      email: admin.email,
      roleId: admin.roleId,
      permissions: admin.permissions,
      role: admin.role,
      ...admin,
      setting,
      message: "Admin verified successfully.",
    });
  }
};

exports.forgotPassword = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Validation failed, entered data is incorrect",
      422
    );
    return next(error);
  }

  const { email } = req.body;

  let admin;

  try {
    admin = await Admin.findOne({ email });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }

  if (!admin) {
    return res.status(403).json({
      status: false,
      message: "Your email is not registered with Tasky.",
    });
  }

  let emailTemplate;
  try {
    emailTemplate = await EmailTemplate.findOne({
      name: "Admin Forgot Password",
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

  let token;

  try {
    token = jwt.sign(
      { userId: admin._id, email: admin.email },
      process.env.JWT,
      {
        expiresIn: "2h",
      }
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #c",
      500
    );
    return next(error);
  }

  admin.reset_token = token;

  try {
    await admin.save();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #d",
      500
    );
    return next(error);
  }
  const link = `${process.env.ADMIN_URL}/reset-password/${token}`;


  let message = emailTemplate.body;
  message = message.replace(/\{FORGOT_PASSWORD_LINK\}/g, link);

  message = decodeEntities(message);

  const subject = emailTemplate.subject;

  emailSend(res, next, admin.email, subject, message, "Forgot Password");
};

exports.resetPassword = async (req, res, next) => {
  const { reset_token, newPassword } = req.body;

  const email = jwt.decode(reset_token)?.email;

  if (!email) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Your reset password link has been expired",
      422
    );
    return next(error);
  }

  let admin;
  try {
    admin = await Admin.findOne({ email });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong",
      500
    );
    return next(error);
  }

  if (admin.reset_token != reset_token) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Your reset password link has been expired",
      422
    );
    return next(error);
  }

  admin.password = newPassword;
  admin.reset_token = null;

  try {
    await admin.save();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Password has been updated successfully.",
  });
};

exports.changePassword = async (req, res, next) => {
  const { id, oldPassword, newPassword } = req.body;

  let admin;
  try {
    admin = await Admin.findById(id);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong",
      500
    );
    return next(error);
  }

  if (!admin) {
    res.status(403).json({
      status: false,
      message: "No admin exist with this particular id",
    });
  }

  if (!(await admin.matchPassword(oldPassword))) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Your entered old password is incorrect.",
      403
    );
    return next(error);
  }

  admin.password = newPassword;

  try {
    await admin.save();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong while updating password",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Password changed successfully",
  });
};

exports.updateProfile = async (req, res, next) => {
  const { name, id, email } = req.body;

  if (email) {
    let isEmailAlreadyExists;
    try {
      isEmailAlreadyExists = await Admin.findOne({ email });
    } catch (err) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Something went wrong",
        500
      );
      return next(error);
    }

    if (isEmailAlreadyExists) {
      return res.status(403).json({
        status: true,
        message: "Email Id already exists",
      });
    }
  }

  try {
    email
      ? await Admin.findByIdAndUpdate(id, {
          name,
          email,
          twoFactorverify: false,
          twoFactorSecret: null,
        })
      : await Admin.findByIdAndUpdate(id, { name });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Profile updated successfully",
    name,
    email,
  });
};

exports.getLanguages = async (req, res, next) => {
  try {
    const find_language = await Language.find();
    res.status(200).json({
      status: true,
      message: "Languages fetched successfully",
      languages: find_language,
    });
  } catch (error) {
    res.status(501).json({
      status: false,
      message: error.message,
    });
  }
};

exports.getCountries = async (req, res, next) => {
  let countries;

  try {
    countries = await Country.find({ isActive: true, isDeleted: false })
      .sort({ name: 1 })
      .select("name countryCode")
      .lean();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Country fetched successfully",
    countries,
  });
};

exports.getStates = async (req, res, next) => {
  const { id } = req.params;
  let states;

  try {
    states = await State.find({ country_id: id }).sort({ name: 1 }).lean();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "States fetched successfully",
    states,
  });
};

exports.getProfileCategories = async (req, res, next) => {
  let categories;

  try {
    categories = await ProfileCategory.aggregate([
      {
        $match: {
          isActive: true,
        },
      },
      {
        $lookup: {
          from: "profilesubcategories",
          localField: "_id",
          foreignField: "profileCategoryId",
          as: "subCategories",
        },
      },
      {
        $unwind: {
          path: "$subCategories",
        },
      },
      {
        $match: {
          "subCategories.isActive": true,
        },
      },
      {
        $project: {
          name: 1,
          image: 1,
          subCategories: {
            id: "$subCategories._id",
            name: "$subCategories.name",
          },
        },
      },
      {
        $sort: {
          "subCategories.name": 1,
        },
      },
      {
        $group: {
          _id: "$_id",
          subCategories: {
            $push: "$subCategories",
          },
          name: {
            $first: "$name",
          },
          image: {
            $first: "$image",
          },
        },
      },
      {
        $sort: {
          name: 1,
        },
      },
    ]);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Categories fetched successfully",
    categories,
  });
};

exports.getAppUpdateSetting = async (req, res, next) => {
  let setting;

  try {
    setting = await Setting.aggregate([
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
          firstElem: "App",
        },
      },
      {
        $project: {
          title: 1,
          value: 1,
          key: "$secondElm",
        },
      },
    ]);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not able to fetch app setting.",
      500
    );
    return next(error);
  }

  const updates = {};

  setting.forEach((s) => {
    if (s.key == "forceUpdateIos") {
      updates["force_update_ios"] = +s.value;
    } else if (s.key == "forceUpdateAndroid") {
      updates["force_update_android"] = +s.value;
    } else if (s.key == "iosVersion") {
      updates["ios_version"] = +s.value;
    } else if (s.key == "androidVersion") {
      updates["android_version"] = +s.value;
    }
  });

  return res.status(200).json({
    status: true,
    message: "App setting fetched successfully.",
    ...updates,
  });
};

exports.loginGenerateToken = async (req, res, next) => {
  const { id } = req.body;

  res.status(201).json({
    status: true,
    message: "Token generated Successfully",
    token: generateToken(id, false),
  });
};

exports.frontendData = async (req, res, next) => {
  let socialSettings, currencies, appLinks, countries;

  try {
    socialSettings = Setting.aggregate([
      {
        $match: {
          key: {
            $in: ["Social.linkedin", "Social.facebook", "Social.twitter"],
          },
        },
      },
      {
        $project: {
          title: 1,
          value: 1,
        },
      },
    ]);

    appLinks = Setting.aggregate([
      {
        $match: {
          key: {
            $in: ["Site.playstore", "Site.appstore"],
          },
        },
      },
      {
        $project: {
          title: 1,
          value: 1,
        },
      },
    ]);

    currencies = Currency.find({ isActive: true, isDeleted: false })
      .select("name code sign")
      .sort({ name: 1 })
      .lean();

    countries = Country.find({
      isActive: true,
      isDeleted: false,
      currency: {
        $exists: true,
      },
    })
      .select("name _id")
      .lean();

    contactUsSettings = Settings.aggregate([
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
          firstElem: "Contact",
        },
      },
      {
        $project: {
          key: "$secondElm",
          value: 1,
        },
      },
    ]);

    [socialSettings, currencies, appLinks, countries, contactUsSettings] =
      await Promise.all([
        socialSettings,
        currencies,
        appLinks,
        countries,
        contactUsSettings,
      ]);
  } catch (err) {
    return res.status(500).json({
      status: true,
      socialSettings: [],
      languages,
      currencies: [],
      appLinks: [],
      countries: [],
      contactUsSettings: {},
    });
  }

  res.status(200).json({
    status: true,
    socialSettings,
    languages,
    currencies,
    appLinks,
    countries,
    contactUsSettings: contactUsSettings.reduce((acc, cv) => {
      acc[cv.key] = cv.value;
      return acc;
    }, {}),
  });
};


exports.CreateCustomer = async (req, res, next) => {
  try {
    const { email, password, role, firstName, lastName, contact, countryCode } =
      req.body;
    const image = req.file && req.file.path;

    const findUser = await User.findOne({ email, role });

    if (findUser) {
      return sendErrorResponse(res, "Email Already Exits", 500);
    }

    const OTP = generateOTP();
    const hashpassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      password: hashpassword,
      firstName,
      lastName,
      contact,
      email,
      image,
      otp: OTP,
      role,
      countryCode,
      otpRequestedAt: moment().format("YYYY-MM-DD HH:mm:ss"),
    });

    await newUser.save();
 

    try {
   
    } catch (err) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Something went wrong #b",
        500
      );
      return next(error);
    }

  } catch (err) {
    if (
      (err.name == "MongoError" || err.name == "MongoServerError") &&
      err.code == 11000
    ) {
      const keyPattern = Object.keys(err.keyPattern)[0];
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        `The ${keyPattern} is already associated with another account.`,
        422
      );
      return sendErrorResponse(res, err.message, 501);
    } else {
      return sendErrorResponse(res, err.message, 501);
    }
  }
};

exports.findExpriencSetting = async (req, res, next) => {
  try {
    let { page, per_page, sortBy, order, price, account_type, level } =
      req.query;
    page = parseInt(page);
    per_page = parseInt(per_page);
    let skip = (page - 1) * per_page;
    let filter = {};
    if (price) {
      filter.point = { $gte: price, $lte: price };
    }
    if (account_type) {
      filter.account_type = account_type;
    }
    if (level) {
      filter.level = level;
    }

    const findSetting = await ExpriencePointSetting.find(filter)
      .sort({ [sortBy || "level"]: order == "desc" ? -1 : 1 })
      .skip(skip)
      .limit(per_page);

    const totalDocuments = await ExpriencePointSetting.countDocuments();

    res.status(201).send({
      status: true,
      message: "setting fetch successfully",
      data: findSetting,
      totalDocuments,
    });
  } catch (err) {
    return sendErrorResponse(res, err.message, 501);
  }
};

exports.findOneExpriencSetting = async (req, res, next) => {
  try {
    let { id } = req.params;

    const findSetting = await ExpriencePointSetting.findById(id);
    if (findSetting) {
      res.status(201).send({
        status: true,
        message: "setting fetch successfully",
        data: findSetting,
      });
    } else {
      res.status(201).send({
        status: false,
        message: "not found",
        data: [],
      });
    }
  } catch (err) {
    return sendErrorResponse(res, err.message, 501);
  }
};

exports.editExpriencSetting = async (req, res, next) => {
  try {
    let { id } = req.params;
    const { price } = req.body;

    const findSetting = await ExpriencePointSetting.findById(id);
    if (findSetting) {
      await ExpriencePointSetting.updateOne(
        { _id: id },
        { $set: { point: price } }
      );
      res.status(201).send({
        status: true,
        message: "update successfully",
        data: findSetting,
      });
    } else {
      res.status(201).send({
        status: true,
        message: "setting fetch successfully",
        data: findSetting,
      });
    }
  } catch (err) {
    return sendErrorResponse(res, err.message, 501);
  }
};

exports.findXpPoint = async (req, res, next) => {
  try {
    let { page, per_page, sortBy, order, title, point } = req.query;
    page = parseInt(page);
    per_page = parseInt(per_page);
    let skip = (page - 1) * per_page;
    let filter = {};
    if (point) {
      filter.point = point;
    }
    if (title) {
      filter.title = { $regex: title, $options: "i" };
    }



    const findxpPoint = await XpPoints.find(filter).skip(skip).limit(per_page);

    const totalDocuments = await XpPoints.countDocuments(filter);

    res.status(201).send({
      status: true,
      message: "fetch successfully",
      data: findxpPoint,
      totalDocuments,
    });
  } catch (err) {
    return sendErrorResponse(res, err.message, 501);
  }
};

exports.findOneXpPoint = async (req, res, next) => {
  try {
    let { id } = req.params;

    const findxpPoint = await XpPoints.findById(id);
    if (findxpPoint) {
      res.status(201).send({
        status: true,
        message: "setting fetch successfully",
        data: findxpPoint,
      });
    } else {
      res.status(201).send({
        status: false,
        message: "not found",
        data: null,
      });
    }
  } catch (err) {
    return sendErrorResponse(res, err.message, 501);
  }
};

exports.editxpPoints = async (req, res, next) => {
  try {
    let { id } = req.params;
    const { point } = req.body;

    const findSetting = await XpPoints.findById(id);
    if (findSetting) {
      await XpPoints.updateOne({ _id: id }, { $set: { point } });
      res.status(201).send({
        status: true,
        message: "update successfully",
        data: findSetting,
      });
    } else {
      res.status(201).send({
        status: false,
        message: "not found",
        data: null,
      });
    }
  } catch (err) {
    return sendErrorResponse(res, err.message, 501);
  }
};

exports.getAll_transactionForAdmin = async (req, res) => {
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
    let uperfilter = {}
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

exports.getSingle_transactionForAdmin = async (req, res) => {
  try {
    let { id } = req.params;

    const findTransaction = await Transactions.findOne({ _id: id });

    res.status(200).send({
      status: true,
      message: "fetch successfully",
      data: findTransaction,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.amountRefund = async (req, res) => {
  try {
    let { id } = req.params;
    const { refund_amount } = req.body;
    const findTransaction = await Transactions.findOne({ _id: id });

    if (findTransaction) {
      const refund = await createStripRefund(
        parseInt(refund_amount),
        findTransaction.transaction_id
      );

      if (!refund) {
        return res.status(501).send({
          status: false,
          message: "somthing went wrong!",
        });
      }

      findTransaction.status = "refunded";
      if (findTransaction?.refund_amount) {
        findTransaction.refund_amount += parseInt(refund_amount);
      } else {
        findTransaction.refund_amount = parseInt(refund_amount);
      }

      await findTransaction.save();
   
      return res.status(201).send({
        status: true,
        message: "Refund successfully.",
      });
    }
    res.status(201).send({
      status: false,
      message: "transaction not found.",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.ExportTransactionForAdmin = async (req, res) => {
  try {
    let {
      sortBy = "createdAt",
      order = "asc",
      customer,
      provider,
      status,
      job_id,
      transaction_id,
      dateFrom,
      dateTo,
    } = req.query;

    let uperfilter = { key: "other_transaction" },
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
          provider: { $arrayElemAt: ["$receiverData.fullName", 0] },
          job_id: { $arrayElemAt: ["$jobsdata.job_id", 0] },
        },
      },
      {
        $match: lowerfilter,
      },
      {
        $sort: {
          [sortBy]: order === "desc" ? -1 : 1,
        },
      },
    ]);


    const data = findTransaction.map((val) => ({
      JobID: val?.job_id,
      Customer: val.customerName,
      Provider: val.provider,
      Amount: val.amount,
      TransactionID: val.transaction_id,
      Status: val.status,
      "Created On": val.createdAt.toString(),
    }));

    let filePath = "../Transactions_Export.xlsx";
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reviews");

    XLSX.writeFile(workbook, filePath);
    res.download(filePath);
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.ExportTransactionForAdminTransactionIds = async (req, res) => {
  try {
    let {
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
    if (ids && JSON.parse(ids)?.length) {
      ids = JSON.parse(ids)?.map((it) => {
        return new mongoose.Types.ObjectId(it);
      });
    }
    let uperfilter = { key: "other_transaction", _id: { $in: ids } },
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
          provider: { $arrayElemAt: ["$receiverData.fullName", 0] },
          job_id: { $arrayElemAt: ["$jobsdata.job_id", 0] },
        },
      },
      {
        $match: lowerfilter,
      },
      {
        $sort: {
          [sortBy]: order === "desc" ? -1 : 1,
        },
      },
    ]);


    const data = findTransaction.map((val) => ({
      JobID: val?.job_id,
      Customer: val.customerName,
      Provider: val.provider,
      Amount: val.amount,
      TransactionID: val.transaction_id,
      Status: val.status,
      "Created On": val.createdAt.toString(),
    }));

    let filePath = "../Transactions_Export.xlsx";
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reviews");

    XLSX.writeFile(workbook, filePath);
    res.download(filePath);
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.stripe_refund = async (req, res) => {
  try {
    const { amount, charge_id } = req.body;
    const charge = await createStripRefund(amount, charge_id);


    res.send(charge);
  } catch (error) {
    res.send(error);
  }
};

exports.setupFa = async (req, res) => {
  try {
    const find_user = await Admin.findById(req.userId);
    if (!find_user) {
      return res.status(501).send({
        status: false,
        message: "user not found",
      });
    }
    const secret = speakeasy.generateSecret({
      name: `Tasky (${find_user.email})`,
    });

    find_user.twoFactorSecret = secret.base32;
    await find_user.save();

    qrcode.toDataURL(secret.otpauth_url, (err, imageUrl) => {
      if (err) {
        return res.status(500).json({ error: "QR code generation failed" });
      }

      res.status(200).json({
        message: "2FA setup successfully",
        qrCodeUrl: imageUrl,
      });
    });
  } catch (error) {
    res.status(501).json({
      message: "server error",
      error: error.message,
    });
  }
};

exports.verify2fa = async (req, res) => {
  try {
    const { OTP, step } = req.body;

    const find_user = await Admin.findById(req.userId);


    const isVerified = verifyOTP(find_user.twoFactorSecret, OTP);

    if (isVerified) {
      if (step == "verify") {
        find_user.twoFactorverify = true;

        await find_user.save();
        return res.status(200).json({ message: "2FA Verified successfully" });
      }
      if (step == "disable") {
        find_user.twoFactorSecret = null;
        find_user.twoFactorverify = false;

        await find_user.save();
        return res.status(200).json({ message: "2FA Disable successfully" });
      }

      if (step == "login") {
        let setting;

        try {
          setting = await Setting.aggregate(SETTING_AGGREGATE());
        } catch (err) {
          const error = new HttpError(
            req,
            new Error().stack.split("at ")[1].trim(),
            "Something went worng while fetching setting",
            500
          );
          return next(error);
        }
        let twoFA_login = false;
        if (existingAdmin?.twoFactorverify) {
          twoFA_login = true;
        }
        return res.status(200).json({
          status: true,
          message: "Admin Logged In Successfully",
          token: generateToken(existingAdmin._id, true),
          id: existingAdmin._id,
          name: existingAdmin.name,
          email: existingAdmin.email,
          roleId: existingAdmin.roleId,
          permissions: existingAdmin.permissions,
          role: existingAdmin.role,
          setting,
          ...existingAdmin,
          twoFA_login,
        });
      }
    }

    return res.status(501).json({ message: "Invalid OTP" });
  } catch (error) {
    res.status(501).json({
      message: "server error",
      error: error.message,
    });
  }
};

exports.verify2faForLogin = async (req, res) => {
  try {
    const { OTP, userId } = req.body;

    const existingAdmin = await Admin.findById(userId);


    const isVerified = verifyOTP(existingAdmin.twoFactorSecret, OTP);

    if (isVerified) {
      let setting;

      try {
        setting = await Setting.aggregate(SETTING_AGGREGATE());
      } catch (err) {
        const error = new HttpError(
          req,
          new Error().stack.split("at ")[1].trim(),
          "Something went worng while fetching setting",
          500
        );
        return next(error);
      }
      let twoFA_login = false;
      if (existingAdmin?.twoFactorverify) {
        twoFA_login = true;
      }
      return res.status(200).json({
        status: true,
        message: "Admin Logged In Successfully",
        token: generateToken(existingAdmin._id, true),
        id: existingAdmin._id,
        name: existingAdmin.name,
        email: existingAdmin.email,
        roleId: existingAdmin.roleId,
        permissions: existingAdmin.permissions,
        role: existingAdmin.role,
        setting,
        ...existingAdmin,
        twoFA_login,
      });
    }

    return res.status(501).json({ message: "Invalid OTP" });
  } catch (error) {
    res.status(501).json({
      message: "server error",
      error: error.message,
    });
  }
};

function verifyOTP(secret, OTP) {
  return speakeasy.totp.verify({
    secret,
    encoding: "base32",
    token: OTP,
  });
}
