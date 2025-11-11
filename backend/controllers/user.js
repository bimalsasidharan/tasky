const { validationResult } = require("express-validator");
const moment = require("moment");
const RandExp = require("randexp");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const ObjectId = require("mongoose").Types.ObjectId;
const path = require("path");
const XLSX = require("xlsx");
const fs = require("fs");
const Notification = require("../models/notification");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Category = require("../models/home/category");

const User = require("../models/user");
const referalEarning = require("../models/referalEarning");

const HttpError = require("../http-error");
const generateToken = require("../utils/generateToken");
const EmailTemplate = require("../models/emailTemplate");
const {
  decodeEntities,
  emailSend,
  createUserCart,
  generateOTP,
  generateReferralCode,
  generateUniqueSlug,
  getAllCards,
  addCard,
  createStripCharge,
  createStripRefund,
} = require("../utils/helper");

const { SORT, LIMIT, SKIP } = require("../utils/aggregate");

const Setting = require("../models/setting");
const Master = require("../models/master");

const {
  sendSuccessResponse,
  sendErrorResponse,
} = require("../utils/ResponseHelper");
const Business = require("../models/business");
const Subcategory = require("../models/home/subcategory");
const { MESSAGES } = require("../utils/multilanguageConstant");
const SubscriptionHistory = require("../models/SubscriptionHistory");
const Promotion_Plans = require("../models/promotio_plans");
const JobModel = require("../models/job");
const Transactions = require("../models/transaction");
const Chat = require("../models/chat");
const JobBidModel = require("../models/job_bid");
const Review = require("../models/rating");
const ExpriencePointSetting = require("../models/exprienceProintSetting");

const randomstring = () => Math.random().toString(36).slice(-10);

const randexp = new RandExp(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/);
randexp.max = 10;
randexp.defaultRange.subtract(32, 47);
randexp.defaultRange.subtract(58, 63);
randexp.defaultRange.subtract(91, 96);
randexp.defaultRange.subtract(123, 126);

const EMAIL_VALIDATION =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

exports.create = async (req, res, next) => {
  const errors = validationResult(req);
  let extras = {};
  let businessData = {};

  if (!errors.isEmpty()) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Validation failed, entered data is incorrect",
      422
    );
    return next(error);
  }

  let {
    role,
    firstName,
    lastName,
    contact,
    countryCode,
    email,
    password,
    businessName,
    businessemail,
    businessaddress,
    city,
    postalcode,
    country,
    description,
    contactPersonName,
    contactPersonPhoneNumber,
    contactPersonCountrycode,

    address1,
    address2,
    longitude,
    latitude,
    state,
  } = req.body;

  latitude = (latitude && latitude !== "undefined") ? parseFloat(latitude) : 20.593684;
  longitude = (longitude && longitude !== "undefined") ? parseFloat(longitude) : 78.96288;
  


  const findUser = await User.findOne({ email, role });
  if (findUser) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "User email already exits.",
      500
    );
    return next(error);
  }

  let name = firstName + " " + lastName;

  let slug = name.toLowerCase().replace(/ /g, "_");
  while (await User.findOne({ slug: slug })) {
    let findslug = await User.findOne({ slug: slug });
    slug = generateUniqueSlug(slug, findslug.slug);
  }

  if (req.file) {
    extras.profilePic = req.file.path;
  }

  if (businessName) {
    businessData = { ...businessData, businessName };
  }

  if (businessemail) {
    businessData = { ...businessData, email: businessemail };
  }

  if (address1) {
    businessData = { ...businessData, address1: address1 };
  }

  if (address2) {
    businessData = { ...businessData, address2: address2 };
  }

  if (country) {
    businessData = { ...businessData, country };
  }

  if (city) {
    businessData = { ...businessData, city };
  }

  if (postalcode) {
    businessData = { ...businessData, postalcode };
  }

  if (description) {
    businessData = { ...businessData, description };
  }

  if (description) {
    businessData = { ...businessData, description };
  }

  if (
    contactPersonName ||
    contactPersonPhoneNumber ||
    contactPersonCountrycode
  ) {
    businessData = {
      ...businessData,
      contactPerson: {
        name: contactPersonName ?? "",
        phone_number: contactPersonPhoneNumber ?? "",
        countryCode: contactPersonCountrycode ?? "",
      },
    };
  }

  let newUser;
  let sendpassword = password;
  const hashpassword = await bcrypt.hash(password, 10);

  try {
    let createuser = {
      role,
      firstName,
      password : hashpassword,
      fullName: firstName + " " + lastName,
      lastName,
      countryCode,
      email,
      contact,
      unique_code: generateReferralCode(firstName),
      isContactVerified: true,

      slug,
      ...extras,
    };

    if (role == "provider") {
      if (businessName) {
        createuser.businessName = businessName;
        createuser.country = country;
        createuser.city = city;
        createuser.state = state;
        createuser.postalcode = postalcode;
        createuser.bussiness_email = email;
        createuser.address1 = address1;
        createuser.address2 = address2;
        createuser.longitude = longitude;
        createuser.latitude = latitude;
        createuser.location = {
          type: "Point",
          coordinates: [longitude, latitude],
        };
        createuser.contactPerson = {
          name: contactPersonName,
          phone_number: contactPersonPhoneNumber,
          countryCode: contactPersonCountrycode,
        };
      }

    }
    password = hashpassword
    newUser = new User(createuser);

    await newUser.save();
    if (role === "provider" && Object.keys(businessData).length !== 0) {
      businessData = { ...businessData, user_id: newUser._id };
      new Business(businessData).save();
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
        `${keyPattern} already exists.`,
        422
      );
      return next(error);
    } else {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Could not create user.",
        500
      );

      return next(error);
    }
  }

  let emailTemplate;

  try {
    emailTemplate = await EmailTemplate.findOne({
      name: "User Creation",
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

  let message = emailTemplate.body;
  message = message.replace(/\{USER_NAME\}/g, firstName + " " + lastName);
  message = message.replace(/\{EMAIL\}/g, email);
  message = message.replace(/\{PASSWORD\}/g, sendpassword);
  message = decodeEntities(message);

  const subject = emailTemplate.subject;


  emailSend(res, next, newUser?.email, subject, message, { id: newUser._id });


};

exports.signup = async (req, res, next) => {
  try {
    let {
      email,
      bussiness_email,
      password,
      role,
      firstName,
      lastName,
      contact,
      countryCode,
      referal_code,
      businessName,
      city,
      country,
      address1,
      address2,
      longitude,
      latitude,
      state,
      postalcode,
      contactperson_phone,
      personname,
      contactperson_country_code,
      country_flag_code,
    } = req.body;

    const findUser = await User.findOne({ email, role });

    if (findUser) {
      return res.status(200).send({
        status: false,
        message: "Email Already Exits",
        error_key: "email",
      });
    }
    let name = firstName + " " + lastName;

    let slug = name.toLowerCase().replace(/ /g, "_");
    while (await User.findOne({ slug: slug })) {
      let findslug = await User.findOne({ slug: slug });
      slug = generateUniqueSlug(slug, findslug.slug);
    }


    const OTP = generateOTP();
    const hashpassword = await bcrypt.hash(password, 10);
   let refercode = referal_code
    const findreferalcode = await User.findOne({
      unique_code: referal_code,
      role,
    });
    if (!findreferalcode) {
      referal_code = "";
    }
    let create_data = {
      password: hashpassword,
      firstName,
      lastName,
      fullName: firstName + " " + lastName,
      contact,
      email,
      otp: OTP,
      role,
      countryCode,
      otpRequestedAt: moment().format("YYYY-MM-DD HH:mm:ss"),
      unique_code: generateReferralCode(firstName),
      referal_code: refercode,
      slug,
      country_flag_code,
   
    };

    if (role === "provider") {
      create_data.location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
    }


    if (businessName) {
      create_data.businessName = businessName;
      create_data.country = country;
      create_data.city = city;
      create_data.state = state;
      create_data.postalcode = postalcode;
      create_data.bussiness_email = email;
      create_data.address1 = address1;
      create_data.address2 = address2;
      create_data.longitude = longitude;
      create_data.latitude = latitude;
      create_data.contactPerson = {
        name: personname,
        phone_number: contactperson_phone,
        countryCode: contactperson_country_code,
      };
    }
    const newUser = new User(create_data);

    await newUser.save();

    



    if (referal_code) {

      const find_level = await ExpriencePointSetting.findOne({
        point: { $gte: findreferalcode?.total_exp_points },
      }).sort({ point: 1 });
      findreferalcode.exprience_level = find_level?.level || 60;
      findreferalcode.exprience_type = find_level?.account_type;

      await findreferalcode.save();


    }

    if (role === "provider" && req.body?.businessName) {
      let businessData = {};
      businessData = {
        ...businessData,
        user_id: newUser._id,
        businessName: req.body?.businessName,
      };
      new Business(businessData).save();
    }

    const token = await generateToken(newUser._id, false, newUser.role);
    let emailTemplate;

    try {
      emailTemplate = await EmailTemplate.findOne({
        name: "Verify Account Mail to User",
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

    let message = emailTemplate.body;
    message = message.replace(/\{EMAIL_OTP\}/g, OTP);

    message = decodeEntities(message);

    const subject = emailTemplate.subject;

    return emailSend(res, next, newUser.email, subject, message, {
      user: newUser,
      token,
    });

 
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

exports.login = async (req, res, next) => {
  try {
    const { email, role, password, language } = req.body;

    const findUser = await User.findOne({ email, role }).select("+password");
    if (findUser) {
      if (findUser.isDeleted) {
        return sendErrorResponse(res, "Your account has been deleted", 401);
      }
      if (!findUser.isActive) {
        const error = new HttpError(
          req,
          new Error().stack.split("at ")[1].trim(),
          "Your account been blocked. Please contact admin.",
          422
        );
        return res.status(422).send({
          status: false,
          message: MESSAGES[language].ACCOUNT_BLOCK,
        });
      }

      if (findUser?.isContactVerified == false) {
        const OTP = generateOTP();
        const token = await generateToken(findUser._id, false, findUser.role);
        let emailTemplate;

        try {
          emailTemplate = await EmailTemplate.findOne({
            name: "Verify Account Mail to User",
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

        let message = emailTemplate.body;
        message = message.replace(/\{EMAIL_OTP\}/g, OTP);

        message = decodeEntities(message);

        const subject = emailTemplate.subject;
        findUser.otp = OTP;
        findUser.otpRequestedAt = moment().format("YYYY-MM-DD HH:mm:ss");
        await findUser.save();
        return emailSend(res, next, findUser.email, subject, message, {
          status: false,
          message: MESSAGES[language].ACCOUNT_NOT_VERIFY,

          users: findUser,
          token,
          type: "not_verified",
        });

     
      }

      const comparePassword = await bcrypt.compare(
        password,
        findUser?.password
      );
      if (comparePassword) {
        const token = await generateToken(findUser._id, false, findUser.role);
        return sendSuccessResponse(
          res,
          { user: findUser, token },
          MESSAGES[language || "en"].LOGIN_SUCCESSFULLY,

          201
        );
      }
      return sendSuccessResponse(
        res,
        {},
        MESSAGES[language].CHECK_EMAIL_PASSWORD,

        201,
        false
      );
    }
    return sendSuccessResponse(
      res,
      {},
      MESSAGES[language].CHECK_EMAIL_PASSWORD,
      201,
      false
    );
  } catch (error) {
    return sendErrorResponse(res, error.message, 401);
  }
};

exports.switchProfile = async (req, res) => {
  try {
    const { email, role } = req.body;
    const language = req.get("Language");

    let findUser = await User.findOne({ email, role });

    if (!findUser) {
      return sendErrorResponse(res, MESSAGES[language].USER_NOT_FOUND, 401);
    }
    findUser.is_online = false;
    await findUser.save();

    const oppositeRole = findUser.role == "provider" ? "customer" : "provider";

    let oppositeUser = await User.findOne({ email, role: oppositeRole });

    if (oppositeUser) {
      oppositeUser.is_online = true;
      await oppositeUser.save();
      const token = await generateToken(oppositeUser._id, false, oppositeRole);

      return sendSuccessResponse(
        res,
        { token, oppositeRole },
        MESSAGES[language].SWITCH_ROLE,
        201
      );
    }

    const newUser = new User({
      ...findUser.toObject(),
      role: oppositeRole,
      _id: undefined,
    });

    const token = await generateToken(newUser._id, false, newUser.role);

    await newUser.save();
    return sendSuccessResponse(
      res,
      { token, oppositeRole: newUser.role },
      MESSAGES[language].SWITCH_ROLE,
      201
    );
  } catch (error) {
    return sendErrorResponse(res, error.message, 401);
  }
};

exports.getAll = async (req, res, next) => {
  let {
    page,
    isActive,
    firstName,
    lastName,
    contact,
    per_page,
    sortBy,
    order,
    dateFrom,
    email,
    dateTo,
    role,
    provider_id,
  } = req.query;

  if (!page) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Page Query is required.",
      422
    );
    return next(error);
  }

  isActive = isActive ?? "";
  contact = contact ?? "";
  firstName = firstName ?? "";
  lastName = lastName ?? "";
  role = role ?? "customer";

  email = email ?? "";
  per_page = per_page ? parseInt(per_page) : 10;

  let users, totalDocuments, status;

  let searchFields = {};
  let PROJECT = [
    {
      $lookup: {
        from: "businesses",
        let: { id: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$user_id", "$$id"],
              },
            },
          },
          {
            $project: {
              _id: 0,
              businessName: 1,
            },
          },
        ],
        as: "businessData",
      },
    },
    {
      $unwind: {
        path: "$businessData",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        firstName: 1,
        lastName: 1,
        email: 1,
        contact: 1,
        countryCode: 1,
        permissions: 1,
        isActive: 1,
        isNotification: 1,
        isEmailVerified: 1,
        isContactVerified: 1,
        role: 1,
        createdAt: 1,
        businessName: "$businessData.businessName",
        profilePic: 1,
      },
    },
  ];

  if (contact.length > 0) {
    searchFields.contact = {
      $regex: contact,
      $options: "i",
    };
  }



  try {
    let conditions = { ...searchFields };
    conditions.isDeleted = false;
    conditions.role = role;
    conditions.sub_role = { $ne: "sub-provider" };
    if (role == "sub-provider") {
      conditions.role = "provider";
      conditions.sub_service_provider_parent_id = new mongoose.Types.ObjectId(
        provider_id
      );
      conditions.sub_role = { $eq: "sub-provider" };
    }

    if (isActive) {
      conditions.isActive = "true" == isActive;
    }
    if (firstName) {
      conditions.firstName = { $regex: firstName, $options: "i" };
    }
    if (lastName) {
      conditions.lastName = { $regex: lastName, $options: "i" };
    }
    if (email) {
      conditions.email = { $regex: email, $options: "i" };
    }

    if (dateFrom && dateTo) {
      conditions.createdAt = {
        $gte: moment(dateFrom).startOf("day").toDate(),
        $lt: moment(dateTo).endOf("day").toDate(),
      };
    }
    if (page == 1) {
      totalDocuments = await User.find(conditions)
        .lean()
        .select({ _id: 1 })
        .countDocuments();

      users = await User.aggregate([
        {
          $match: conditions,
        },
        ...PROJECT,
        SORT(sortBy, order),
        LIMIT(per_page),
      ]);
    } else {
      users = await User.aggregate([
        {
          $match: conditions,
        },
        ...PROJECT,
        SORT(sortBy, order),
        SKIP(page, per_page),
        LIMIT(per_page),
      ]);
    }
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not fetch users.",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Users Fetched successfully.",
    users,
    totalDocuments,
  });
};

exports.changeStatus = async (req, res, next) => {
  const { id, status } = req.body;

  try {
    await User.findByIdAndUpdate(id, {
      isActive: status,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not change user's status",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "User's status changed successfully.",
    id,
    status,
  });
};

exports.getOne = async (req, res, next) => {
  const { id } = req.params;
  let user;
  let businessdata;
  try {
    user = await User.findById(id)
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
      })
      .select("-password -isDeleted");

    businessdata = await Business.findOne({ user_id: id });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not fetch user's data",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "User's data fetched successfully.",
    user,
    businessdata,
  });
};

exports.updateUser = async (req, res, next) => {
  const {
    firstName,
    contact,
    lastName,
    countryCode,
    id,
    isProfilePicRemove,
    email,
    businessName,
    businessemail,
    businessaddress,
    city,
    postalcode,
    country,
    description,
    contactPersonName,
    contactPersonPhoneNumber,
    contactPersonCountrycode,
    address1,
    address2,
    longitude,
    latitude,
    state,
    country_flag_code,
  } = req.body;

  let user;
  try {
    user = await User.findOne({ email }).select("_id");
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Couldn't update user",
      500
    );
    return next(error);
  }

  if (user?._id && ObjectId(user?._id).valueOf() !== id) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      `This email is already exists.`,
      422
    );
    return next(error);
  }

  let updates = {
    contact,
    fullName: firstName + " " + lastName,
    firstName,
    lastName,
    countryCode,
    email,
    location: {
      type: "Point",
      coordinates: [longitude, latitude],
    },
    country_flag_code,
  };


  if (businessName) {
    updates.businessName = businessName;
    updates.country = country;
    updates.city = city;
    updates.state = state;
    updates.postalcode = postalcode;
    updates.bussiness_email = email;
    updates.address1 = address1;
    updates.address2 = address2;
    updates.longitude = longitude;
    updates.latitude = latitude;
    updates.description = description;
    updates.contactPerson = {
      name: contactPersonName,
      phone_number: contactPersonPhoneNumber,
      countryCode: contactPersonCountrycode,
    };

 
  }

  if (req.file) {
    updates.profilePic = req.file.path;
  } else if (isProfilePicRemove == "true") {
    updates.profilePic = "";
  }

  let businessData = {
    businessName,
    email: businessemail,
    address: businessaddress,
    country,
    city,
    postalcode,
    description,
    contactPerson: {
      name: contactPersonName ?? "",
      phone_number: contactPersonPhoneNumber ?? "",
      countryCode: contactPersonCountrycode ?? "",
    },
  };

  if (address1) {
    businessData = { ...businessData, address1: address1 };
  }

  if (address2) {
    businessData = { ...businessData, address2: address2 };
  }

  updates = JSON.parse(JSON.stringify(updates));
  try {
    await Promise.all([
      User.findByIdAndUpdate(id, updates),
      Business.findOneAndUpdate({ user_id: id }, businessData),
    ]);
  } catch (err) {
    if (
      (err.name == "MongoError" || err.name == "MongoServerError") &&
      err.code == 11000
    ) {
      const keyPattern = Object.keys(err.keyPattern)[0];
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        `${keyPattern} already exists.`,
        422
      );
      return next(error);
    } else {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Couldn't update user",
        500
      );
      return next(error);
    }
  }

  res.status(200).json({
    status: true,
    message: "User updated successfully.",
  });
};

exports.delete = async (req, res, next) => {
  const { id } = req.body;

  let userData;
  try {
    userData = await User.findById(id).select("email").lean();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not delete user",
      500
    );
    return next(error);
  }

  try {
    await User.findByIdAndUpdate(id, {
      $set: {
        isDeleted: true,
        email: "deleted__" + id + "_" + userData.email,
        slug: "deleted_" + id + "_" + userData.slug,
      },
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not delete user.",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "User deleted successfully.",
    id,
  });
};

exports.getLatestUSers = async (req, res, next) => {
  let cusotmer,
    provider,
    total_commission,
    total_ActivePromotionPlan,
    total_ActiveSubscriptionPlan,
    total_jobs,
    total_completejob,
    total_processjob;

  try {
    totalCustomer = await User.find({
      isDeleted: false,
      role: "customer",
    }).countDocuments();

    totalProvider = await User.find({
      isDeleted: false,
      role: "provider",
      sub_role: { $ne: "sub-provider" },
    }).countDocuments();

    total_commission = await Transactions.aggregate([
      {
        $match: {
          key: "other_transaction",
       
        }, 
      },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: "$total_earning_amount_to_admin" },
        },
      },
    ]);

    total_ActivePromotionPlan = await SubscriptionHistory.aggregate([
      {
        $match: {
          history_key: "promotion",
          status: "active",
        },
      },
      {
        $group: {
          _id: null,
          total_count: {
            $sum: 1,
          },
        },
      },
    ]);

    total_ActiveSubscriptionPlan = await SubscriptionHistory.aggregate([
      {
        $match: {
          history_key: "subscription",
          status: "active",
        },
      },
      {
        $group: {
          _id: null,
          total_count: {
            $sum: 1,
          },
        },
      },
    ]);

    cusotmer = await User.aggregate([
      {
        $match: {
          isDeleted: false,
          role: "customer",
        },
      },
      SORT("createdAt", "desc"),
      LIMIT(2),
      {
        $project: {
          name: 1,
          email: 1,
          isActive: 1,
        },
      },
    ]);

    total_processjob = await JobModel.aggregate([
      {
        $match: {
          job_status: "in_process",
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: 1,
          },
        },
      },
    ]);
    total_completejob = await JobModel.aggregate([
      {
        $match: {
          job_status: "completed",
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: 1,
          },
        },
      },
    ]);
    total_jobs = await JobModel.countDocuments();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not fetch latest users.",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Latest Students fetched successfully.",
    cusotmer,
    totalCustomer,
    totalProvider,
    total_commission: total_commission.length
      ? total_commission[0].totalEarnings
      : 0,
    total_completejob: total_completejob.length
      ? total_completejob[0].total
      : 0,
    total_processjob: total_processjob.length ? total_processjob[0].total : 0,
    total_ActivePromotionPlan: total_ActivePromotionPlan.length
      ? total_ActivePromotionPlan[0].total_count
      : 0,
    total_ActiveSubscriptionPlan: total_ActiveSubscriptionPlan.length
      ? total_ActiveSubscriptionPlan[0].total_count
      : 0,
    total_jobs: total_jobs ?? 0,
  });
};

exports.changePassword = async (req, res, next) => {
  const { id, password } = req.body;

  try {
    let hashpassword = await bcrypt.hash(password, 10);
    await User.findByIdAndUpdate(id, {
      password: hashpassword,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not update user's password.",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "User's password updated successfully.",
    id,
  });
};

exports.sendCreds = async (req, res, next) => {
  const { id } = req.body;

  let user;

  try {
    user = await User.findById(id);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }

  let emailTemplate;
  try {
    emailTemplate = await EmailTemplate.findOne({ name: "Send Credentials" });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #b",
      500
    );
    return next(error);
  }

  const userName = `${user.firstName} ${user.lastName}`;
  const email = user.email;
  let create_password = randexp.gen() + "@Aa";
  const password = await bcrypt.hash(create_password, 10);

  user.password = password;

  try {
    await user.save();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #c",
      500
    );
    return next(error);
  }

  let message = emailTemplate.body;
  message = message.replace(/\{USER_NAME\}/g, userName);
  message = message.replace(/\{EMAIL\}/g, email);
  message = message.replace(/\{PASSWORD\}/g, create_password);

  message = decodeEntities(message);

  const subject = emailTemplate.subject;

  emailSend(
    res,
    next,
    user.email,
    subject,
    message,
    "Login Credentials",
    null,
    "Credential Send Successfull."
  );
};

exports.getGraphDetails = async (req, res, next) => {
  const { by } = req.query;

  let user;

  const dateTo = moment().add(1, "d").format("YYYY-MM-DD");
  const dateFrom = moment().subtract(6, "d").format("YYYY-MM-DD");

  try {
    if (by == "date") {
      user = await User.aggregate([
        {
          $match: {
            isDeleted: false,
            role: "customer",
          },
        },
        {
          $addFields: {
            year: {
              $year: "$createdAt",
            },
            month: {
              $month: "$createdAt",
            },
            date: {
              $dayOfMonth: "$createdAt",
            },
          },
        },
        {
          $match: {
            createdAt: {
              $gte: new Date(dateFrom),
              $lte: new Date(dateTo),
            },
          },
        },
        {
          $addFields: {
            monthInString: {
              $let: {
                vars: {
                  monthsInString: [
                    "",
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sept",
                    "Oct",
                    "Nov",
                    "Dec",
                  ],
                },
                in: {
                  $arrayElemAt: ["$$monthsInString", "$month"],
                },
              },
            },
            dateInString: {
              $toString: "$date",
            },
          },
        },
        {
          $group: {
            _id: "$dateInString",
            users: {
              $push: "$_id",
            },
            monthInString: {
              $first: "$monthInString",
            },
          },
        },
        {
          $project: {
            option: {
              $concat: ["$_id", " ", "$monthInString"],
            },
            users: {
              $size: "$users",
            },
            _id: 0,
          },
        },
      ]);
    } else if (by == "month") {
      const year = moment().year();
      user = await User.aggregate([
        {
          $match: {
            isDeleted: false,
            role: "customer",
          },
        },
        {
          $addFields: {
            year: {
              $year: "$createdAt",
            },

            month: {
              $month: "$createdAt",
            },
          },
        },
        {
          $match: {
            year: +year,
          },
        },
        {
          $group: {
            _id: "$month",
            users: {
              $push: "$_id",
            },
          },
        },
        {
          $project: {
            users: {
              $size: "$users",
            },
            option: {
              $let: {
                vars: {
                  monthsInString: [
                    "",
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sept",
                    "Oct",
                    "Nov",
                    "Dec",
                  ],
                },
                in: {
                  $arrayElemAt: ["$$monthsInString", "$_id"],
                },
              },
            },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]);
    } else if (by == "week") {
      user = await User.aggregate([
        {
          $match: {
            role: "customer",
            isDeleted: false,
            createdAt: {
              $gte: new Date(moment().subtract(35, "d")),
            },
          },
        },
        {
          $group: {
            _id: {
              $week: {
                date: "$createdAt",
                timezone: "-05:00",
              },
            },
            minDate: {
              $min: "$createdAt",
            },
            user: {
              $push: "$_id",
            },
          },
        },
        {
          $addFields: {
            weekStart: {
              $dateToString: {
                format: "%d/%m",
                date: {
                  $subtract: [
                    "$minDate",
                    {
                      $multiply: [
                        {
                          $subtract: [
                            {
                              $isoDayOfWeek: "$minDate",
                            },
                            1,
                          ],
                        },
                        86400000,
                      ],
                    },
                  ],
                },
              },
            },
            weekEnd: {
              $dateToString: {
                format: "%d/%m",
                date: {
                  $subtract: [
                    "$minDate",
                    {
                      $multiply: [
                        {
                          $subtract: [
                            {
                              $isoDayOfWeek: "$minDate",
                            },
                            7,
                          ],
                        },
                        86400000,
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            users: {
              $size: "$user",
            },
            option: {
              $concat: ["$weekStart", " - ", "$weekEnd"],
            },
          },
        },
      ]);
    }
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Graph details fetched successfully.",
    user,
    by,
  });
};

exports.getGraphDetailsProvider = async (req, res, next) => {
  const { by } = req.query;

  let user;

  const dateTo = moment().add(1, "d").format("YYYY-MM-DD");
  const dateFrom = moment().subtract(6, "d").format("YYYY-MM-DD");

  try {
    if (by == "date") {
      user = await User.aggregate([
        {
          $match: {
            isDeleted: false,
            role: "provider",
          },
        },
        {
          $addFields: {
            year: {
              $year: "$createdAt",
            },
            month: {
              $month: "$createdAt",
            },
            date: {
              $dayOfMonth: "$createdAt",
            },
          },
        },
        {
          $match: {
            createdAt: {
              $gte: new Date(dateFrom),
              $lte: new Date(dateTo),
            },
          },
        },
        {
          $addFields: {
            monthInString: {
              $let: {
                vars: {
                  monthsInString: [
                    "",
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sept",
                    "Oct",
                    "Nov",
                    "Dec",
                  ],
                },
                in: {
                  $arrayElemAt: ["$$monthsInString", "$month"],
                },
              },
            },
            dateInString: {
              $toString: "$date",
            },
          },
        },
        {
          $group: {
            _id: "$dateInString",
            users: {
              $push: "$_id",
            },
            monthInString: {
              $first: "$monthInString",
            },
          },
        },
        {
          $project: {
            option: {
              $concat: ["$_id", " ", "$monthInString"],
            },
            users: {
              $size: "$users",
            },
            _id: 0,
          },
        },
      ]);
    } else if (by == "month") {
      const year = moment().year();
      user = await User.aggregate([
        {
          $match: {
            isDeleted: false,
            role: "provider",
          },
        },
        {
          $addFields: {
            year: {
              $year: "$createdAt",
            },

            month: {
              $month: "$createdAt",
            },
          },
        },
        {
          $match: {
            year: +year,
          },
        },
        {
          $group: {
            _id: "$month",
            users: {
              $push: "$_id",
            },
          },
        },
        {
          $project: {
            users: {
              $size: "$users",
            },
            option: {
              $let: {
                vars: {
                  monthsInString: [
                    "",
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sept",
                    "Oct",
                    "Nov",
                    "Dec",
                  ],
                },
                in: {
                  $arrayElemAt: ["$$monthsInString", "$_id"],
                },
              },
            },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]);
    } else if (by == "week") {
      user = await User.aggregate([
        {
          $match: {
            role: "provider",
            isDeleted: false,
            createdAt: {
              $gte: new Date(moment().subtract(35, "d")),
            },
          },
        },
        {
          $group: {
            _id: {
              $week: {
                date: "$createdAt",
                timezone: "-05:00",
              },
            },
            minDate: {
              $min: "$createdAt",
            },
            user: {
              $push: "$_id",
            },
          },
        },
        {
          $addFields: {
            weekStart: {
              $dateToString: {
                format: "%d/%m",
                date: {
                  $subtract: [
                    "$minDate",
                    {
                      $multiply: [
                        {
                          $subtract: [
                            {
                              $isoDayOfWeek: "$minDate",
                            },
                            1,
                          ],
                        },
                        86400000,
                      ],
                    },
                  ],
                },
              },
            },
            weekEnd: {
              $dateToString: {
                format: "%d/%m",
                date: {
                  $subtract: [
                    "$minDate",
                    {
                      $multiply: [
                        {
                          $subtract: [
                            {
                              $isoDayOfWeek: "$minDate",
                            },
                            7,
                          ],
                        },
                        86400000,
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            users: {
              $size: "$user",
            },
            option: {
              $concat: ["$weekStart", " - ", "$weekEnd"],
            },
          },
        },
      ]);
    }
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Graph details fetched successfully.",
    user,
    by,
  });
};

exports.getGraphDetailsTransaction = async (req, res, next) => {
  const { by } = req.query;

  let transaction;

  const dateTo = moment().add(1, "d").format("YYYY-MM-DD");
  const dateFrom = moment().subtract(6, "d").format("YYYY-MM-DD");

  try {
    if (by == "date") {
      transaction = await Transactions.aggregate([
        {
          $match: {
            key: "other_transaction",
          },
        },
        {
          $addFields: {
            year: {
              $year: "$createdAt",
            },
            month: {
              $month: "$createdAt",
            },
            date: {
              $dayOfMonth: "$createdAt",
            },
          },
        },
        {
          $match: {
            createdAt: {
              $gte: new Date(dateFrom),
              $lte: new Date(dateTo),
            },
          },
        },
        {
          $addFields: {
            monthInString: {
              $let: {
                vars: {
                  monthsInString: [
                    "",
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sept",
                    "Oct",
                    "Nov",
                    "Dec",
                  ],
                },
                in: {
                  $arrayElemAt: ["$$monthsInString", "$month"],
                },
              },
            },
            dateInString: {
              $toString: "$date",
            },
          },
        },
        {
          $group: {
            _id: "$dateInString",
            users: {
              $push: "$_id",
            },
            monthInString: {
              $first: "$monthInString",
            },
          },
        },
        {
          $project: {
            option: {
              $concat: ["$_id", " ", "$monthInString"],
            },
            users: {
              $size: "$users",
            },
            _id: 0,
          },
        },
      ]);
    } else if (by == "month") {
      const year = moment().year();
      transaction = await Transactions.aggregate([
        {
          $match: {
            key: "other_transaction",
          },
        },
        {
          $addFields: {
            year: {
              $year: "$createdAt",
            },

            month: {
              $month: "$createdAt",
            },
          },
        },
        {
          $match: {
            year: +year,
          },
        },
        {
          $group: {
            _id: "$month",
            users: {
              $push: "$_id",
            },
          },
        },
        {
          $project: {
            users: {
              $size: "$users",
            },
            option: {
              $let: {
                vars: {
                  monthsInString: [
                    "",
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sept",
                    "Oct",
                    "Nov",
                    "Dec",
                  ],
                },
                in: {
                  $arrayElemAt: ["$$monthsInString", "$_id"],
                },
              },
            },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]);
    } else if (by == "week") {
      transaction = await Transactions.aggregate([
        {
          $match: {
            key: "other_transaction",

            createdAt: {
              $gte: new Date(moment().subtract(35, "d")),
            },
          },
        },
        {
          $group: {
            _id: {
              $week: {
                date: "$createdAt",
                timezone: "-05:00",
              },
            },
            minDate: {
              $min: "$createdAt",
            },
            user: {
              $push: "$_id",
            },
          },
        },
        {
          $addFields: {
            weekStart: {
              $dateToString: {
                format: "%d/%m",
                date: {
                  $subtract: [
                    "$minDate",
                    {
                      $multiply: [
                        {
                          $subtract: [
                            {
                              $isoDayOfWeek: "$minDate",
                            },
                            1,
                          ],
                        },
                        86400000,
                      ],
                    },
                  ],
                },
              },
            },
            weekEnd: {
              $dateToString: {
                format: "%d/%m",
                date: {
                  $subtract: [
                    "$minDate",
                    {
                      $multiply: [
                        {
                          $subtract: [
                            {
                              $isoDayOfWeek: "$minDate",
                            },
                            7,
                          ],
                        },
                        86400000,
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $project: {
            users: {
              $size: "$user",
            },
            option: {
              $concat: ["$weekStart", " - ", "$weekEnd"],
            },
          },
        },
      ]);
    }
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Graph details fetched successfully.",
    transaction,
    by,
  });
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const language = req.get("Language");
    if (!email) {
      return sendErrorResponse(res, "Email is Required", 401);
    }

    let user = await User.findOne({ email });

    if (!user) {
      return res.status(200).json({
        status: true,
        message: MESSAGES[language].FORGOT_PASSWORD_OTP_SENT.replace(
          "${email}",
          email
        ),
      });
    }

    if (user.isActive == false) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Your account been blocked. Please contact admin.",
        422
      );
      return res.status(422).json({
        status: false,
        message: MESSAGES[language].ACCOUNT_BLOCK,
      });
    }

    if (user.isDeleted == true) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "User doesn't exists",
        422
      );
      return res.status(422).json({
        status: false,
        message: MESSAGES[language].USER_DOES_NOT_EXIT,
      });
    }

    if (user.isContactVerified == false) {
      return res.status(200).json({
        status: false,
        code: 1,
        message: MESSAGES[language].USER_NOT_VERIFIED,
        id: user.id,
      });
    }

    let emailTemplate, smsTemplate;
    try {
      emailTemplate = await EmailTemplate.findOne({
        name: "Forgot Password",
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
    const OTP = generateOTP();
    let message = emailTemplate.body;
    message = message.replace("[insert OTP number here]", OTP);

    message = decodeEntities(message);

    const subject = emailTemplate.subject;

    user.reset_otp = OTP;
    user.otpRequestedAt = moment().format("YYYY-MM-DD HH:mm:ss");
    await user.save();

    emailSend(res, next, user.email, subject, message, {
      id: user._id,
      language: language,
      type: "forgot_pwd",
    });


  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }
};

exports.resendOtp = async (req, res, next) => {
  const { id, type, language } = req.body;

  if (!id) {
    return res.status(200).json({
      status: true,
      message: MESSAGES[language].USER_ID_NOT_FOUND,
    });
  }

  try {
    let user = await User.findById(id);

    const OTP = generateOTP();
    if (type == "forgotpassword") {
      user.reset_otp = OTP;
    } else if (type == "contactVerify") {
      user.otp = OTP;
    } else {
      return sendErrorResponse(res, MESSAGES[language].INVALID_TYPE);
    }

    let emailTemplate, smsTemplate;
    try {
      let name =
        type == "forgotpassword"
          ? "Forgot Password"
          : "Verify Account Mail to User";
      emailTemplate = await EmailTemplate.findOne({
        name,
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

    let message = emailTemplate.body;
    message = message.replace(
      type == "forgotpassword" ? "[insert OTP number here]" : /\{EMAIL_OTP\}/g,
      OTP
    );

    message = decodeEntities(message);

    const subject = emailTemplate.subject;

    user.otpRequestedAt = new Date();
    await user.save();


    emailSend(res, next, user.email, subject, message, {
      message: MESSAGES[language].OTP_RESEND_YOUR_EMAIL_ID,
    });

 
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }
};

exports.verifyResetOtp = async (req, res, next) => {
  const { userId, otp, language } = req.body;
  if (!userId) {
    return res.status(200).json({
      status: false,
      message: MESSAGES[language].SOMETHING_WENT_WRONG,
    });
  }

  let user;
  try {
    user = await User.findById(userId);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return res.status(500).json({
      status: false,
      message: MESSAGES[language].SOMETHING_WENT_WRONG,
    });
  }

  if (!user || !user.reset_otp || !user.otpRequestedAt) {
    return res.status(200).json({
      status: false,
      code: 3,
      message: MESSAGES[language].OTP_NOT_REQUESTED,
    });
  }
  const otpGenerationTime = moment(user.otpRequestedAt);
  const currentTime = moment();
  const otpExpirationDuration = moment.duration(2, "minutes");

  if (currentTime.diff(otpGenerationTime) > otpExpirationDuration) {
    return sendSuccessResponse(
      res,
      null,
      MESSAGES[language].OTP_HAS_EXPIRE,
      201,
      false
    );
  }

  const token = await generateToken(user._id, false, user.role);

  if (user.reset_otp == otp) {
    res.status(200).json({
      status: true,
      message: MESSAGES[language].OTP_VERIFIED,

      otp: otp,
      token: token,
    });
  } else {
    res.status(200).json({
      status: false,
      code: 2,
      message: MESSAGES[language].OTP_HAS_INCORRECT,
    });
  }
};

exports.resetPassword = async (req, res, next) => {
  const { userId, newPassword, confirmPassword } = req.body;
  const language = req.get("Language");
  try {
    let user;
    user = await User.findOne({ _id: userId });
    if (!user) {
      return sendErrorResponse(res, null, MESSAGES[language].USER_NOT_EXIST);
    }
    if (confirmPassword == newPassword) {
      let hashpass = await bcrypt.hash(newPassword, 10);
      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            password: hashpass,
          },
        }
      );
      return res.status(200).json({
        status: true,
        message: MESSAGES[language].PASSWORD_UPDATE_SUCCESSFULLY,
      });
    }
    return res.status(200).json({
      status: false,
      message: MESSAGES[language].PASSWORD_AND_CONFIRM_PASSWORD_MATCH,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }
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

  if (isAdmin) {
    return res.status(200).json({
      status: false,
    });
  }

  let user, classPassCount, eventCount, classCount;

  try {
    [user] = await User.aggregate([
      {
        $match: {
          _id: new ObjectId(id),
        },
      },
      {
        $lookup: {
          from: "subscriptions",
          localField: "subscriptionId",
          foreignField: "_id",
          as: "subscriptionData",
        },
      },
      {
        $unwind: {
          path: "$subscriptionData",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "carts",
          localField: "_id",
          foreignField: "userId",
          as: "cartData",
        },
      },
      {
        $unwind: {
          path: "$cartData",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          cartData: {
            $ifNull: ["$cartData.items", []],
          },
        },
      },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: 1,
          email: 1,
          isActive: 1,
          isDeleted: 1,
          role: 1,
          isEmailVerified: 1,
          profilePicture: {
            $ifNull: ["$profilePicture", defaultProfileImage],
          },
          profileCategories: 1,
          contact: 1,
          classCount: "$subscriptionData.plan.classCount",
          eventCount: "$subscriptionData.plan.eventCount",
          passCount: "$subscriptionData.plan.passCount",
          expiresOn: "$subscriptionData.plan.expiresOn",
          zoomEmail: "$zoomData.email",
          googleEmail: "$googleData.email",
          isCalendarPermission: "$googleData.isCalendarPermission",
          subscribedOn: "$subscriptionData.createdAt",
          cartLength: {
            $size: "$cartData",
          },
          currency: 1,
          creatorType: 1,
          private: 1,
          contact: 1,
          countryCode: 1,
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

  if (!user || !user.isActive || user.isDeleted || !user.isEmailVerified) {
    return res.status(200).json({
      status: false,
    });
  }

  const data = await getUserData(user.userId, user.subscribedOn, res, next);

  return res.status(200).json({
    status: true,
    ...user,
    token,
    message: "User verified successfully.",
    passCount: (user.passCount || 0) - data.classPassCount,
    eventCount: user.eventCount || 0,
    classCount: user.classCount || 0,
    profileCategoriesLength: user.profileCategories?.length || 0,
    canCreateRecurringClasses: user?.subscribedOn ? user.classCount > 1 : false,
  });
};

exports.verifyContact = async (req, res, next) => {
  try {
    const { userId, otp, language } = req.body;

    let user = await User.findOne({ _id: userId });

    if (!user || !user.otp) {
      return sendSuccessResponse(
        res,
        null,
        MESSAGES[language].OTP_REQUESTED,
        201,
        false
      );
    }

    const otpGenerationTime = moment(user.otpRequestedAt);
    const currentTime = moment();
    const otpExpirationDuration = moment.duration(2, "minutes");

    if (currentTime.diff(otpGenerationTime) > otpExpirationDuration) {
      return sendSuccessResponse(
        res,
        null,
        MESSAGES[language].OTP_HAS_EXPIRE,

        201,
        false
      );
    }

    if (user.otp != otp) {
      return sendSuccessResponse(
        res,
        null,
        MESSAGES[language].OTP_HAS_INCORRECT,

        201,
        false
      );
    }

    await User.findByIdAndUpdate(userId, {
      isContactVerified: true,
    });

    const token = generateToken(user._id, false, user.role);

    return sendSuccessResponse(
      res,
      token,
      MESSAGES[language].OTP_VERIFIED,
      201
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #a",
      500
    );
    return next(error);
  }
};

exports.updatePassword = async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  const userId = req.userId;

  let user;

  try {
    user = await User.findById(userId);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong.",
      500
    );
    return next(error);
  }

  if (!user) {
    res.status(403).json({
      status: false,
      message: "No user exist with this particular id",
    });
  }

  if (!(await user.matchPassword(oldPassword))) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Old Password has been entered incorrectly.",
      403
    );
    return next(error);
  }

  const hashpassword = await bcrypt.hash(newPassword, 10);

  user.password = hashpassword;

  try {
    await user.save();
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
    message: "Password updated successfully.",
  });
};

exports.getMyProfile = async (req, res, next) => {
  const id = req.userId;
  let user, userPromotion_PlanInfo;
  let notificationCount = 0,
    count_unseen_message = 0;

  try {
    user = await User.findById(id)
      .select("-password -isDeleted")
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
    notificationCount = await Notification.countDocuments({
      userId: id,
      isRead: false,
    });
    userSubscriptionInfo = await SubscriptionHistory.findOne({
      user_id: id,
      status: "active",
      history_key: "subscription",
    }).populate("plan_id", "name");

    userPromotion_PlanInfo = await SubscriptionHistory.find({
      user_id: id,
      status: "active",

      history_key: "promotion",
    }).populate("promotion_plan_id", "name");

    count_unseen_message = await Chat.countDocuments({
      receivers: req.userId,
      seen_users: { $nin: [req.userId] },
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not fetch user's data",
      500
    );
    return next(error);
  }

  if (user?.total_exp_points !== undefined && userSubscriptionInfo === null) {
    const level = await ExpriencePointSetting.findOne({
      point: { $lte: user?.total_exp_points },
    }).sort({ point: -1 });
    if (level) {
      user = user.toObject(); // convert Mongoose doc → plain object
      // if (!user.exprience_level || user.exprience_level === null) {
      //   user.exprience_level = level.level; // assuming ExpriencePointSetting has "level"
      //   user.exprience_type = level.account_type;
      // }
      user.exprience_level = level.level; // assuming ExpriencePointSetting has "level"
      user.exprience_type = level.account_type;
    }
  }
  

  user.profilePic =
    user.profilePic != undefined
      ? `${process.env.BACKEND_URL}/${user.profilePic}`
      : null;

  res.status(200).json({
    status: true,
    message: "Profile data fetched successfully.",
    user,
    notificationCount,
    userPromotion_PlanInfo,
    userSubscriptionInfo,
    count_unseen_message,
  });
};

exports.updateUserProfile = async (req, res, next) => {
  const {
    firstName,
    contact,
    lastName,
    email,
    countryCode,
    isProfilePicRemove,
    country_flag_code,
    country,
  } = req.body;
  let id = req.userId;
  let extras = {};
  const language = req.get("Language");
  let updates = {
    contact,
    firstName,
    lastName,
    fullName: firstName + " " + lastName,
    countryCode,
    country_flag_code,
    country,
    ...extras,
  };

  if (req.file) {
    updates.profilePic = req.file.path;
  } else if (isProfilePicRemove == "true") {
    updates.profilePic = "";
  }

  updates = JSON.parse(JSON.stringify(updates));

  try {
    await User.updateMany({ email }, updates);
    const updatedata = await User.findById(id);
    res.status(200).json({
      status: true,
      message: "Update Successfully.",
      data: updatedata,
    });
  } catch (err) {
    if (
      (err.name == "MongoError" || err.name == "MongoServerError") &&
      err.code == 11000
    ) {
      const keyPattern = Object.keys(err.keyPattern)[0];
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        `${keyPattern} already exists.`,
        422
      );
      return next(error);
    } else {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Signing up failed #b",
        500
      );
      return next(error);
    }
  }
};

exports.updateUserProfileforadmin = async (req, res, next) => {
  const {
    firstName,
    contact,
    lastName,
    email,
    countryCode,
    isProfilePicRemove,
    country_flag_code,
    country,
    id,
  } = req.body;

  let extras = {};
  const language = req.get("Language");
  let updates = {
    contact,
    firstName,
    lastName,
    fullName: firstName + " " + lastName,
    countryCode,
    country_flag_code,
    country,
    ...extras,
  };

  if (req.file) {
    updates.profilePic = req.file.path;
  } else if (isProfilePicRemove == "true") {
    updates.profilePic = "";
  }

  updates = JSON.parse(JSON.stringify(updates));

  try {
    let updatedata = await User.findByIdAndUpdate(id, updates, { new: true });

    res.status(200).json({
      status: true,
      message: "Update Successfully.",
      data: updatedata,
    });
  } catch (err) {
    if (
      (err.name == "MongoError" || err.name == "MongoServerError") &&
      err.code == 11000
    ) {
      const keyPattern = Object.keys(err.keyPattern)[0];
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        `${keyPattern} already exists.`,
        422
      );
      return next(error);
    } else {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Signing up failed #b",
        500
      );
      return next(error);
    }
  }
};
exports.updateUserSettings = async (req, res, next) => {
  const { newChat, jobUpdates, subscriptionRenewal } = req.body;
  const language = req.get("Language");

  const id = req.userId;

  let notificationSettings = {
    isNewChat: false,
    isJobUpdates: false,
    isSubscriptionRenewal: false,
  };

  let user;
  try {
    user = await User.findById(id).select("notificationSettings");
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not update settings",
      500
    );
    return next(error);
  }

  if (user?.notificationSettings) {
    notificationSettings = user?.notificationSettings;
  }

  if (newChat == true || newChat == false) {
    notificationSettings = { ...notificationSettings, isNewChat: newChat };
  }

  if (jobUpdates == true || jobUpdates == false) {
    notificationSettings = {
      ...notificationSettings,
      isJobUpdates: jobUpdates,
    };
  }

  if (subscriptionRenewal == true || subscriptionRenewal == false) {
    notificationSettings = {
      ...notificationSettings,
      isSubscriptionRenewal: subscriptionRenewal,
    };
  }

  try {
    const update = await User.findOneAndUpdate(
      { _id: id },
      { $set: { notificationSettings } }
    );
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not update settings",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: MESSAGES[language].SETTING_UPDATE_SUCCESSFULLY,
  });
};

exports.changeNotification = async (req, res, next) => {
  const { id, status } = req.body;

  try {
    await User.findByIdAndUpdate(id, {
      isNotification: status,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not change user's status",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "User's status changed successfully.",
    id,
    isNotification: status,
  });
};

exports.googleLogin = async (req, res, next) => {
  const { email, role, name, sub } = req.body;
  const language = req.get("Language") || "en";

  let existingCustomer = [];

  try {
    existingCustomer = await User.findOne({
      role,
      $or: [{ email }, { "googleData.id": sub }],
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong..",
      500
    );
    return next(error);
  }


  if (existingCustomer) {
   

    if (!existingCustomer.providers.includes("google")) {
      await User.findByIdAndUpdate(existingCustomer.id, {
        providers: [...existingCustomer.providers, "google"],
        googleData: {
          id: sub,
          name,
          email,
        },
        email,
      });
    }
    existingCustomer.isDeleted = false;
    existingCustomer.isActive = true;
    existingCustomer.email = email;
    await existingCustomer.save();
  } else {
    try {
      existingCustomer = new User({
        email,
        password: randomstring(),
        firstName: name,
        lastName: " ",
        role,
        countryCode: "1",
        contact: " ",
        isEmailVerified: true,
        isContactVerified: true,
        providers: ["google"],
        isSocialLogin: true,
        googleData: {
          id: sub,
          name,
          email,
        },
        unique_code: generateReferralCode(name),
      });

      await existingCustomer.save();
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
        return next(error);
      } else {
        const error = new HttpError(
          req,
          new Error().stack.split("at ")[1].trim(),
          "Signing up failed #b",
          500
        );
        return next(error);
      }
    }
  }

  const token = await generateToken(existingCustomer._id, false, role);
  return sendSuccessResponse(
    res,
    { user: existingCustomer, token },
    MESSAGES[language].LOGIN_SUCCESSFULLY,
    201
  );
};

exports.facebookLogin = async (req, res, next) => {
  const { accessToken, email, name, id, deviceId, type } = req.body;
  const language = req.get("Language");
  let existingCustomer = [];

  let orArr = [{ "facebookData.id": id }];

  if (email) {
    orArr.push({ email });
  }

  try {
    existingCustomer = await User.findOne({
      $or: orArr,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong.",
      500
    );
    return next(error);
  }

  let facebookToken;
  try {
    facebookToken = await axios.get(
      `https://graph.facebook.com/v13.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${process.env.FACEBOOK_APP_ID}&client_secret=${process.env.FACEBOOK_SECRET_ID}&fb_exchange_token=${accessToken}`
    );
    facebookToken = facebookToken.data;
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong.",
      500
    );
    return next(error);
  }

  let updates;
  if (existingCustomer) {
    if (existingCustomer.isActive == false) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Customer has been blocked. Please contact admin.",
        422
      );
      return next(error);
    }

    if (existingCustomer.isDeleted == true) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Customer doesn't exist.",
        422
      );
      return next(error);
    }

    if (existingCustomer.isEmailVerified == false) {
      await User.findByIdAndUpdate(existingCustomer.id, {
        password: randomstring(),
        isEmailVerified: true,
        $unset: {
          emailVerifyOtp: 1,
        },
      });
    }

    if (!existingCustomer.providers.includes("facebook")) {
      await User.findByIdAndUpdate(existingCustomer.id, {
        providers: [...existingCustomer.providers, "facebook"],
        facebookData: {
          accessToken: facebookToken.access_token,
          expiresIn: moment().seconds(facebookToken.expires_in),
          email,
          id,
        },
      });
    }
  } else {
    existingCustomer = new User({
      email,
      password: randomstring(),
      firstName: name.split(" ")[0],
      lastName: name.split(" ")[1],
      isEmailVerified: true,
      providers: ["facebook"],
      isSocialLogin: true,
      facebookData: {
        accessToken: facebookToken.access_token,
        expiresIn: moment().seconds(facebookToken.expires_in),
        email,
        id,
      },
      userFrom: !type ? "Web" : type == "iOS" ? "Ios" : "Android",
    });

    try {
      await existingCustomer.save();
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
        return next(error);
      } else {
        const error = new HttpError(
          req,
          new Error().stack.split("at ")[1].trim(),
          "Signing up failed #b",
          500
        );
        return next(error);
      }
    }
  }

  if (deviceId && type) {
    if (!["Android", "iOS"].includes(type)) {
      const error = HttpErrorResponse(
        translateHelper(req, "Invalid type. Accepted Values = Android or iOS"),
        {
          type: [
            translateHelper(
              req,
              "Invalid type. Accepted Values = Android or iOS"
            ),
          ],
        }
      );
      return res.status(500).send(error);
    }

    try {
      const isDeviceIdExist = await DeviceId.findOne({ deviceId });

      if (isDeviceIdExist) {
        await DeviceId.findByIdAndUpdate(isDeviceIdExist._id, {
          userId: existingCustomer._id,
          type,
        });
      } else {
        const newDeviceId = new DeviceId({
          deviceId,
          userId: existingCustomer._id,
          type,
        });

        await newDeviceId.save();
      }
    } catch (err) {
      const error = HttpErrorResponse(
        translateHelper(req, "Something went wrong while updating device id"),
        {
          deviceId: [
            translateHelper(
              req,
              "Something went wrong while updating device id"
            ),
          ],
        }
      );
      return res.status(500).send(error);
    }
  }

  res.status(200).json({
    status: true,
    message: translateHelper(req, "Customer Logged In Successfully."),
    token: generateToken(existingCustomer._id, false, "customer"),
    userId: existingCustomer?._id,
    email: existingCustomer?.email,
    firstName: existingCustomer?.firstName,
    lastName: existingCustomer?.lastName,
    role: "customer",
    googleEmail: existingCustomer?.googleData?.email,
    profilePic: existingCustomer?.profilePicture,
  });
};

exports.accountDelete = async (req, res) => {
  try {
    const language = req.get("Language");
    const findUser = await User.findById(req.userId);
    if (findUser) {
      findUser.isDeleted = true;
      if (findUser.googleData) {
        findUser.googleData.id = `_delete_${findUser.googleData.id}`;
        findUser.googleData.email = `_delete_${findUser.googleData.email}`;
        findUser.markModified("googleData");
      }
      findUser.email = `_delete_${findUser.email}`;
      await findUser.save();

      return res.status(200).send({
        status: true,
        msg: MESSAGES[language].ACCOUNT_DELETE,
      });
    } else {
      return res.status(404).send({
        status: false,
        msg: MESSAGES[language].ACCOUNT_NOT_FOUND,
      });
    }
  } catch (err) {
    return res.status(500).send({
      status: false,
      msg: err.message,
    });
  }
};

exports.getServiceProviderUsingSubcategory = async (req, res) => {
  try {
    const { slug } = req.params;
    let {
      limit,
      page,
      language,
      start_price,
      end_price,
      search,

      rating,
      latitude,
      longitude,
      country,
      city,
      postalcode,
      key,
    } = req.query;
    let skip = (page - 1) * limit;
    let ratingFilter = {};
    if (rating && rating !== "undefined" && rating !== "null") {
      ratingFilter = {
        "totalCompleteJobobj.averageRating": {
          $gte: parseInt(rating),
          $lte: 5,
        },
      };
    }


    let pagination = [
      {
        $skip: (parseInt(page) - 1) * parseInt(limit),
      },
      {
        $limit: parseInt(limit),
      },
    ];
    if (key == "map") {
      pagination = [];
    }

    const findSubcategory = await Subcategory.findOne({ "content.slug": slug });
    let nearBy_user;
    const currentDate = moment();
    const findPromotionPlan = await Promotion_Plans.findOne({
      category_id: findSubcategory.category_id,
      subcategory_id: findSubcategory._id,
    });
    if (findPromotionPlan) {
      const find_promotionPlanUser = await SubscriptionHistory.find({
        history_key: "promotion",
        status: "active",
        promotion_plan_id: findPromotionPlan._id,
        expiry_date: { $gt: currentDate.toDate() },
      });

      if (find_promotionPlanUser.length) {
        let usr_ids = find_promotionPlanUser.map(
          (it) => new mongoose.Types.ObjectId(it?.user_id)
        );
        const find_miles = await Setting.aggregate([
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

        const calculate_in_KM = Math.round(find_miles[0]?.value * 1609.34);

        if (
          longitude &&
          latitude &&
          longitude != "undefined" &&
          latitude != "undefined" &&
          longitude != "null" &&
          latitude != "null"
        ) {
          nearBy_user = await User.aggregate([
            {
              $geoNear: {
                near: {
                  type: "Point",
                  coordinates: [parseFloat(longitude), parseFloat(latitude)],
                },
                distanceField: "dist.calculated",
                maxDistance: calculate_in_KM ?? 100000,

                spherical: true,
              },
            },
            {
              $match: {
                _id: {
                  $in: usr_ids,
                },
              },
            },
          ]);
        }
      }
    }
    if (findSubcategory) {
      let filter = {
        "services.subCategory": mongoose.Types.ObjectId(findSubcategory._id),
        isActive: true,
        isDeleted: false,
        role: "provider",
      };
      let pricefilter = {
        "services.subCategory": {
          $eq: mongoose.Types.ObjectId(findSubcategory._id),
        },
      };
      if (search) {
        filter.$or = [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { fullName: { $regex: search, $options: "i" } },
        ];
      }
    
      if (
        start_price != "null" &&
        end_price != "null" &&
        start_price != "undefined" &&
        end_price != "undefined" &&
        start_price != "" &&
        end_price != ""
      ) {
    
        pricefilter["services.price"] = {
          $gte: parseInt(start_price),
          $lte: parseInt(end_price),
        };
      }

      let near_user_filter = {
          $match: { user_id: "" },
        },
        geoFilter = {};
      if (nearBy_user?.length) {
        let near_user_id = nearBy_user[0]?._id;
        near_user_filter = {
          $match: { user_id: new mongoose.Types.ObjectId(near_user_id) },
        };
      }

      const users = await User.aggregate([
        {
          $addFields: {
            distance: {
              $sqrt: {
                $add: [
                  {
                    $pow: [
                      {
                        $subtract: [
                          parseFloat(latitude),
                          { $arrayElemAt: ["$location.coordinates", 1] }, 
                        ],
                      },
                      2,
                    ],
                  },
                  {
                    $pow: [
                      {
                        $subtract: [
                          parseFloat(longitude),
                          { $arrayElemAt: ["$location.coordinates", 0] }, 
                        ],
                      },
                      2,
                    ],
                  },
                ],
              },
            },
          },
        },
        {
          $sort: { distance: 1 },
        },
        {
          $match: filter,
        },

        {
          $lookup: {
            from: "subscription_histories",
            localField: "_id",
            foreignField: "user_id",
            pipeline: [near_user_filter],
            as: "promotions",
          },
        },
        {
          $addFields: {
            hasPromotion: { $gt: [{ $size: "$promotions" }, 0] },
          },
        },
        {
          $sort: { hasPromotion: -1 },
        },
        {
          $addFields: {
            otherdata: "$services",
          },
        },

        { $unwind: "$services" },

        {
          $addFields: {
            otherdata: {
              $filter: {
                input: "$otherdata",
                as: "otherdata",
                cond: {
                  $ne: ["$$otherdata.subCategory", "$services.subCategory"],
                },
              },
            },
          },
        },
        {
          $lookup: {
            from: "subcategories",
            localField: "otherdata.subCategory",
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
            as: "otherdata.subCategory",
          },
        },

        {
          $match: pricefilter,
        
        },

        {
          $lookup: {
            from: "subcategories",
            localField: "services.subCategory",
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
            as: "services.subCategory",
          },
        },
        {
          $lookup: {
            from: "jobs",
            localField: "_id",
            foreignField: "award_provider",
            pipeline: [
              {
                $match: {
                  job_status: { $in: ["completed"] },
                },
              },

              {
                $group: {
                  _id: null,

                  count: { $sum: 1 },
                },
              },

            
            ],
            as: "totalCompleteJob",
          },
        },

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
            ],
            as: "reviews_rating",
          },
        },
        {
          $addFields: {
            totalCompleteJobobj: {
              $arrayElemAt: ["$totalCompleteJob", 0],
            },
          },
        },
        {
          $match: ratingFilter,
        },
        {
          $project: {
            _id: 1,
            firstName: 1,
            lastName: 1,
            email: 1,
            services: 1,
            subcategory: 1,
            otherdata: 1,
            slug: 1,
            exprience_type: 1,
            exprience_level: 1,
            total_exp_points: 1,
            profilePic: 1,
            totalCompleteJob: { $arrayElemAt: ["$totalCompleteJob", 0] },
            hasPromotion: 1,
            promotions: 1,
            distance: 1,
            location: 1,
            reviews_rating: { $arrayElemAt: ["$reviews_rating", 0] },
          },
        },
        ...pagination,
      ]);

      const totalCount = await User.aggregate([
        {
          $addFields: {
            distance: {
              $sqrt: {
                $add: [
                  {
                    $pow: [
                      {
                        $subtract: [
                          parseFloat(latitude),
                          { $arrayElemAt: ["$location.coordinates", 1] }, 
                        ],
                      },
                      2,
                    ],
                  },
                  {
                    $pow: [
                      {
                        $subtract: [
                          parseFloat(longitude),
                          { $arrayElemAt: ["$location.coordinates", 0] }, 
                        ],
                      },
                      2,
                    ],
                  },
                ],
              },
            },
          },
        },
        {
          $sort: { distance: 1 },
        },
        {
          $match: filter,
        },

        { $unwind: "$services" },
        {
          $match: pricefilter,
        },
        {
          $lookup: {
            from: "jobs",
            localField: "_id",
            foreignField: "award_provider",
            pipeline: [
              {
                $match: {
                  job_status: { $in: ["completed"] },
                },
              },
              {
                $lookup: {
                  from: "reviews",
                  localField: "_id",
                  foreignField: "job_id",
                  as: "reviews_rating",
                },
              },
              { $unwind: "$reviews_rating" },
              {
                $group: {
                  _id: null,
                  totalRating: { $sum: "$reviews_rating.rating" },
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

           
            ],
            as: "totalCompleteJob",
          },
        },
        {
          $addFields: {
            totalCompleteJobobj: {
              $arrayElemAt: ["$totalCompleteJob", 0],
            },
          },
        },
        {
          $match: ratingFilter,
        },
        {
          $count: "totalCount",
        },
      ]);

      let count = key != "map" ? totalCount[0]?.totalCount : 0;

      return res.status(201).send({
        status: true,
        data: users,
        totalCount: count,
        subcate: findSubcategory?.content?.find(
          (it) => it.language_Id == language
        ),
        message: "data fetch successfully",
      });
    } else {
      return res.status(201).send({
        status: false,
        message: "invalid slug",
      });
    }
  } catch (err) {
    return res.status(501).send({
      status: false,
      message: err.message,
      data: {},
    });
  }
};

exports.getOneServiceProviderUsingSubcategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const { subcategory_slug, language } = req.query;
    const findSubcategory = await Subcategory.findOne({
      "content.slug": subcategory_slug,
    });

    if (!findSubcategory) {
      return res.status(201).send({
        status: false,
        message: "subcategory not found",
      });
    }
  
    const users = await User.aggregate([
      {
        $match: {
          slug: slug,
          role: "provider",
          isDeleted: false,
          isActive: true,
        },
      },
      {
        $addFields: {
          otherservices: "$services",
        },
      },

      { $unwind: "$services" },
      {
        $addFields: {
          otherservices: {
            $filter: {
              input: "$otherservices",
              as: "otherservices",
              cond: {
                $ne: ["$$otherservices.subCategory", "$services.subCategory"],
              },
            },
          },
        },
      },
      {
        $lookup: {
          from: "subcategories",
          localField: "otherservices.subCategory",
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
                image: 1,
              },
            },
          ],
          as: "othersubCategory",
        },
      },
      {
        $match: {
          "services.subCategory": mongoose.Types.ObjectId(findSubcategory._id),
        },
      },
      {
        $lookup: {
          from: "subcategories",
          localField: "services.subCategory",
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
          as: "services.subCategory",
        },
      },
    

      {
        $project: {
          _id: 1,
          firstName: 1,
          lastName: 1,
          email: 1,
          services: 1,
          country:1,
          description: 1,
          otherservices: 1,
          othersubCategory: 1,
          exprience_type: 1,
          exprience_level: 1,
          total_exp_points: 1,
          profilePic: 1,
        },
      },
    ]);

    if (!users.length) {
      return res.status(201).send({
        status: false,
        message: "data not found",
        data: [],
      });
    }

    const counting_ratings = await Review.aggregate([
      [
        {
          $match: {
            provider_id: users[0]?._id,
          },
        },

        {
          $group: {
            _id: "$rating",
            total_count: {
              $sum: 1,
            },
          },
        },
      ],
    ]);

    const average_Rating = await Review.aggregate([
      [
        {
          $match: {
            provider_id: users[0]?._id,
          },
        },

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
        
      ],
    ]);

    const total_completejob = await JobModel.countDocuments({
      job_status: { $in: ["completed"] },
      award_provider: users[0]._id,
    });
    return res.status(201).send({
      status: true,
      message: "data fetch successfully",
      data: users?.length ? users[0] : null,
      rating_count: counting_ratings,
      average_Rating: average_Rating.length ? average_Rating[0] : {},
      total_completejob: total_completejob,
    });
  } catch (err) {
    return res.status(501).send({
      status: false,
      message: err.message,
      data: {},
    });
  }
};




exports.getReferalsAccounts = async (req, res) => {
  try {
    const { userid } = req.params;
    const { limit = 10, page = 1 } = req.query;
    const skip = (page - 1) * parseInt(limit);

    const userObjectId = ObjectId(userid);

    const filter = {
      $or: [{ referal_user: userObjectId }, { refered_user: userObjectId }],
    };

    const findReferals = await referalEarning
      .find(filter)
      .populate("refered_user referal_user")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const sumofPoints = await referalEarning.aggregate([
      {
        $match: {
          $or: [
            { referal_user: userObjectId },
            { refered_user: userObjectId },
          ],
        },
      },
      {
        $group: {
          _id: null,
          totalPoints: { $sum: "$points" },
        },
      },
    ]);

    const totalCount = await referalEarning.countDocuments(filter);

    return res.status(200).send({
      status: true,
      message: "data fetched successfully",
      data: findReferals,
      sumofPoints,
      totalCount,
    });
  } catch (error) {
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.homeSearchBarOptions = async (req, res) => {
  let findsubCategory, users;
  try {
    const { language, value } = req.query;

    let matchfilter = {
      isActive: true,
      isDeleted: false,
      "content.name": { $regex: value, $options: "i" },
    };

    findsubCategory = await Subcategory.aggregate([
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
                    cond: {
                      $eq: ["$$content.language_Id", language],
                    },
                  },
                },
              },
            },
          ],
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
        },
      },
      {
        $unwind: {
          path: "$category.content",
        },
      },
      {
        $addFields: {
          contents: {
            $filter: {
              input: "$content",
              as: "content",
              cond: {
                $eq: ["$$content.language_Id", language],
              },
            },
          },
        },
      },
      {
        $unwind: {
          path: "$contents",
        },
      },
      {
        $project: {
          _id: 1,
          subCategoryName: "$contents.name",
          subCategorySlug: "$contents.slug",
          categorySlug: "$category.content.slug",
        },
      },
    ]);

    let filter = {
      isActive: true,
      isDeleted: false,
      role: "provider",
    };
    let textfilter = {};

    if (value) {
    
      textfilter.$text = { $search: value };

      filter.$or = [
        { firstName: { $regex: value, $options: "i" } },
        { lastName: { $regex: value, $options: "i" } },
        { fullName: { $regex: value, $options: "i" } },
        { skills: { $regex: value, $options: "i" } },
      ];
    }

    users = await User.aggregate([
      {
        $match: filter,
      },
      {
        $addFields: {
          firstService: {
            $arrayElemAt: ["$services", 0],
          },
        },
      },
      {
        $lookup: {
          from: "categories",
          let: {
            categoryId: "$firstService.category",
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$categoryId"],
                },
                isDeleted: false,
                isActive: true,
              },
            },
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
          as: "result",
        },
      },
      {
        $unwind: {
          path: "$result",
        },
      },
      {
        $lookup: {
          from: "subcategories",
          let: {
            id: {
              $arrayElemAt: ["$firstService.subCategory", 0],
            },
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$id"],
                },
                isDeleted: false,
                isActive: true,
              },
            },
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
          as: "subCategory",
        },
      },
      {
        $unwind: {
          path: "$subCategory",
        },
      },
      {
        $project: {
          slug: {
            $concat: [
              "services/",
              "$result.slug",
              "/",
              "$subCategory.slug",
              "/",
              "$slug",
            ],
          },

          firstName: 1,
          lastName: 1,
          email: 1,

          subcategory: 1,

          profilePic: 1,
        },
      },
    ]);

    let textuser = await User.aggregate([
      {
        $match: textfilter,
      },
      {
        $addFields: {
          firstService: {
            $arrayElemAt: ["$services", 0],
          },
        },
      },
      {
        $lookup: {
          from: "categories",
          let: {
            categoryId: "$firstService.category",
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$categoryId"],
                },
                isDeleted: false,
                isActive: true,
              },
            },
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
          as: "result",
        },
      },
      {
        $unwind: {
          path: "$result",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "subcategories",
          let: {
            id: {
              $arrayElemAt: ["$firstService.subCategory", 0],
            },
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$id"],
                },
                isDeleted: false,
                isActive: true,
              },
            },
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
          as: "subCategory",
        },
      },
      {
        $unwind: {
          path: "$subCategory",
        },
      },
      {
        $project: {
          slug: {
            $concat: [
              "services/",
              "$result.slug",
              "/",
              "$subCategory.slug",
              "/",
              "$slug",
            ],
          },

          firstName: 1,
          lastName: 1,
          email: 1,

          subcategory: 1,

          profilePic: 1,
        },
      },
    ]);

    users = [...users, ...textuser];
  } catch (err) {
    return res.status(501).send({
      status: false,
      message: err.message,
    });
  }

  users = res.status(200).send({
    message: "Resul fatched successfully.",
    serviceProvider: users,
    service: findsubCategory,
  });
};

exports.alldataupdate = async (req, res) => {
  try {
    const finddata = await User.updateMany({
     
      location: {
        type: "Point",
        coordinates: [75.7873, 26.9124],
      },
      exprience_type: "Common",
      exprience_level: 1,
      total_exp_points: 500,
    });

    const jobing = await JobModel.find();
    jobing.map(async (it) => {
      if (it.service_location != "Local") {
        it.service_location = "Offshore";
        it.country = "";
        it.payment_paid = "pending";
        it.add_more_task.map((val) => {
          val.payment_paid = "pending";
        });
        await it.save();
      }
    });
    res.status(200).send({
      status: true,
      msg: "data update",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.editUseremail = async (req, res, next) => {
  try {
    const { id, email, role } = req.body;
    const language = req.get("Language");

    const findUser = await User.findOne({ _id: id });

    const OTP = generateOTP();
    if (findUser) {
      findUser.email = email;
      findUser.otp = OTP;
      findUser.otpRequestedAt = moment().format("YYYY-MM-DD HH:mm:ss");
      await findUser.save();
      let emailTemplate;

      try {
        emailTemplate = await EmailTemplate.findOne({
          name: "Verify Account Mail to User",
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

      let message = emailTemplate.body;
      message = message.replace(/\{EMAIL_OTP\}/g, OTP);

      message = decodeEntities(message);

      const subject = emailTemplate.subject;

      return emailSend(res, next, email, subject, message, {
        user: findUser,
        language,
      });
    }
  } catch (error) {
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.providerDashboard_details = async (req, res, next) => {
  try {
    const language = req.get("Language");
    let userId = req.userId;
    let match = {
      $or: [
        { award_provider: new mongoose.Types.ObjectId(userId) },
        { bid_submitted_users: new mongoose.Types.ObjectId(userId) },
      ],
    };
    if (req.userdata.sub_role == "sub-provider") {
      userId = req?.userdata?.sub_service_provider_parent_id;
      match = {
        award_provider: new mongoose.Types.ObjectId(
          req?.userdata?.sub_service_provider_parent_id
        ),

        assign_sub_provider: new mongoose.Types.ObjectId(req.userId),
      };
    }
    const { key, startOfdate, endOfDate } = req.query;
    let currentDate = moment(),
      startdate,
      enddate;
    if (key == "monthly") {
      startdate = currentDate.startOf("month").format("YYYY-MM-DD HH:mm:ss");
      enddate = currentDate.endOf("month").format("YYYY-MM-DD HH:mm:ss");
    }
    if (key == "yearly") {
      startdate = currentDate.startOf("year").format("YYYY-MM-DD");
      enddate = currentDate.endOf("year").format("YYYY-MM-DD");
    }
    if (key == "weekly") {
      startdate = currentDate.startOf("week").format("YYYY-MM-DD HH:mm:ss");
      enddate = currentDate.endOf("week").format("YYYY-MM-DD HH:mm:ss");
    }
    if (key == "todays") {
      startdate = currentDate.startOf("day").format("YYYY-MM-DD HH:mm:ss");
      enddate = currentDate.endOf("day").format("YYYY-MM-DD HH:mm:ss");
    }
    if (key == "custom") {
      startdate = moment(startOfdate).startOf("day");
      enddate = moment(endOfDate).endOf("day");
    }

    const job_detail = await JobModel.aggregate([
      {
        $match: {
          ...match,
        },
      },
      {
        $group: {
          _id: null,
          total_bid_submitted: { $sum: 1 },
          job_in_process: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$job_status", "in_process"] },
                    {
                      $eq: [
                        "$award_provider",
                        new mongoose.Types.ObjectId(userId),
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
          job_completed: {
            $sum: {
              $cond: [{ $eq: ["$job_status", "completed"] }, 1, 0],
            },
          },
          job_cancelled: {
            $sum: {
              $cond: [{ $eq: ["$job_status", "cancelled"] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          total_bid_submitted: 1,
          job_in_process: 1,
          job_completed: 1,
          bid_submitted_users: 1,
          job_cancelled: 1,
        },
      },
    ]);

    const totalEarnings = await Transactions.aggregate([
      {
        $match: {
          receiver: mongoose.Types.ObjectId(userId),

          createdAt: { $gte: startdate, $lt: enddate },
        },
      },
      {
        $group: {
          _id: null,
          totalAmountSent: {
            $sum: {
              $cond: [
                { $eq: ["$sender", new mongoose.Types.ObjectId(userId)] },
                "$total_earning_amount_to_provider",
                0,
              ],
            },
          },
          totalAmountReceived: {
            $sum: {
              $cond: [
                { $eq: ["$receiver", new mongoose.Types.ObjectId(userId)] },
                "$total_earning_amount_to_provider",
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalAmountSent: 1,
          totalAmountReceived: 1,
          netEarnings: {
            $subtract: ["$totalAmountReceived", "$totalAmountSent"],
          },
        },
      },
    ]);

    res.status(200).send({
      status: true,
      data: { job_detail: job_detail[0], totalEarnings: totalEarnings[0] },
    });
  } catch (error) {
    res.status(500).send({
      status: false,
      message: error.message,
    });
  }
};

exports.providerDashboard_Graph_details = async (req, res, next) => {
  try {
    const language = req.get("Language");
    const userId = req.userId;
    const { key, startOfdate, endOfDate } = req.query;

    let groupby = {
        _id: null,
        totalAmount: { $sum: "$total_earning_amount_to_provider" },
      },
      project = {};

    let currentDate = moment();
    let startdate, enddate;

    if (key === "monthly") {
      startdate = currentDate.startOf("month").toDate();
      enddate = currentDate.endOf("month").toDate();
      groupby._id = {
        $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
      };
      project.day = {
        $dayOfMonth: { $dateFromString: { dateString: "$_id" } },
      };
    } else if (key === "yearly") {
      startdate = currentDate.startOf("year").toDate();
      enddate = currentDate.endOf("year").toDate();
      groupby._id = {
        $month: "$createdAt",
      };
      project.month = "$_id";
    } else if (key === "weekly") {
      startdate = currentDate.startOf("week").toDate();
      enddate = currentDate.endOf("week").toDate();
      groupby._id = {
        $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
      };
      project.day = {
        $dayOfWeek: { $dateFromString: { dateString: "$_id" } },
      };
    } else if (key === "todays") {
      startdate = currentDate.startOf("day").toDate();
      enddate = currentDate.endOf("day").toDate();
      groupby._id = {
        $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
      };
      project.day = {
        $dayOfWeek: { $dateFromString: { dateString: "$_id" } },
      };
    } else if (key === "custom") {
      startdate = moment(startOfdate).startOf("day").toDate();
      enddate = moment(endOfDate).endOf("day").toDate();
      const startMoment = moment(startdate);
      const endMoment = moment(enddate);

      const differenceInMonths = endMoment.diff(startMoment, "months");
      if (differenceInMonths > 12) {
        groupby._id = {
          $year: "$createdAt",
        };
        project.year = "$_id";
      } else if (differenceInMonths != 0 && differenceInMonths <= 12) {
        groupby._id = {
          $month: "$createdAt",
        };
        project.month = "$_id";
      } else if (differenceInMonths == 0) {
        groupby._id = {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        };
        project.day = {
          $dayOfMonth: { $dateFromString: { dateString: "$_id" } },
        };
      }
    } else {
      return res.status(400).send({
        status: false,
        message: "Invalid key provided.",
      });
    }

    const totalEarnings = await Transactions.aggregate([
      {
        $match: {
          receiver: mongoose.Types.ObjectId(userId),
          release_date: { $gte: startdate, $lt: enddate },
        },
      },
      {
        $group: {
          ...groupby,
        },
      },
      {
        $project: {
          ...project,
          totalAmount: 1,
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    res.status(200).send({
      status: true,
      data: totalEarnings,
    });
  } catch (error) {
    console.error("Error fetching earnings:", error);
    res.status(500).send({
      status: false,
      message: "An error occurred while fetching the data.",
    });
  }
};

exports.get_featured_Provider_data = async (req, res, next) => {
  try {
    const language = req.get("Language");
    let {
      page,
      page_size,
      latitude,
      longitude,
      key,
      search,
      rating,
      start_price,
      end_price,
    } = req.query;

    const currentDate = moment();
    let filter = {};

    if (longitude == "undefined") {
      longitude = 0;
    }
    if (latitude == "undefined") {
      longitude = 0;
    }


    if (search) {
      filter["$or"] = [
        { "provider.firstName": { $regex: search, $options: "i" } },
        { "provider.lastName": { $regex: search, $options: "i" } },
      ];
    }

    const ratingFilter = rating
      ? {
          avg_rating: {
            $gte: parseInt(rating),
            $lte: 5,
          },
        }
      : {};

    const priceFilter =
      start_price && end_price
        ? {
            "listed_service.price": {
              $gte: parseInt(start_price),
              $lte: parseInt(end_price),
            },
          }
        : {};

    const find_miles = await Setting.aggregate([
      { $match: { key: "Miles" } },
      { $project: { value: 1 } },
    ]);

    const calculate_in_KM =
      Math.round(find_miles[0]?.value * 1609.34) || 100000;

    const nearBy_user = await User.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          distanceField: "dist.calculated",
          maxDistance: calculate_in_KM,
          spherical: true,
        },
      },
    ]);

    const user_ids = nearBy_user.map(
      (it) => new mongoose.Types.ObjectId(it._id)
    );

    let pipeline = [
      {
        $match: {
          history_key: "promotion",
          user_id: { $in: user_ids },
          status: "active",
          expiry_date: { $gt: currentDate.toDate() },
        },
      },
      {
        $lookup: {
          from: "promotion_plans",
          localField: "promotion_plan_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory_id",
                foreignField: "_id",
                pipeline: [
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  {
                    $project: {
                      name: "$content.name",
                      slug: "$content.slug",
                      image: 1,
                      category: { $arrayElemAt: ["$category", 0] },
                      subcategory: { $arrayElemAt: ["$subcategory", 0] },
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
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  {
                    $project: {
                      name: "$content.name",
                      image: 1,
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
                _id: 1,
                subcategory: { $arrayElemAt: ["$subcategory", 0] },
                subcategory_id: 1,
              },
            },
          ],
          as: "promotion_plan_details",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "jobs",
                localField: "_id",
                foreignField: "award_provider",
                pipeline: [
                  { $match: { job_status: "completed" } },
               
                ],
                as: "totalCompleteJob",
              },
            },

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
                ],
                as: "reviews_rating",
              },
            },
            {
              $addFields: {
                totalCompleteJobobj: { $arrayElemAt: ["$reviews_rating", 0] },
              },
            },
            {
              $project: {
                fullName: 1,
                firstName: 1,
                lastName: 1,
                profilePic: 1,
                location: 1,
                services: 1,
                slug: 1,
                reviews_rating: 1,
                totalCompleteJob: { $arrayElemAt: ["$reviews_rating", 0] },
              },
            },
          ],
          as: "provider",
        },
      },
      {
        $unwind: { path: "$provider", preserveNullAndEmptyArrays: true },
      },
      {
        $addFields: {
          fullName: {
            $concat: ["$provider.firstName", " ", "$provider.lastName"],
          },
        },
      },
      {
        $addFields: {
          avg_rating: "$provider.totalCompleteJob.averageRating",
        },
      },

      {
        $addFields: {
          listed_service: {
            $filter: {
              input: "$provider.services",
              as: "item",
              cond: {
                $eq: [
                  { $arrayElemAt: ["$$item.subCategory", 0] },
                  {
                    $arrayElemAt: ["$promotion_plan_details.subcategory_id", 0],
                  },
                ],
              },
            },
          },
        },
      },

      {
        $match: {
          ...filter,
          ...ratingFilter,
         
        },
      },
      {
        $unwind: {
          path: "$listed_service",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $match: priceFilter },

      {
        $project: {
          fullName: 1,
          profilePic: 1,
          promotion_plan_details: {
            $arrayElemAt: ["$promotion_plan_details", 0],
          },
          provider: 1,
          listed_service: 1,
        },
      },
    ];

    if (key === "page") {
      pipeline.push({ $skip: (parseInt(page) - 1) * parseInt(page_size) });
      pipeline.push({ $limit: parseInt(page_size) });
    }

    const find_feature_users = await SubscriptionHistory.aggregate(pipeline);

    const total_count = await SubscriptionHistory.aggregate([
      {
        $match: {
          history_key: "promotion",
          user_id: { $in: user_ids },
          status: "active",
          expiry_date: { $gt: currentDate.toDate() },
        },
      },
      {
        $lookup: {
          from: "promotion_plans",
          localField: "promotion_plan_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "subcategories",
                localField: "subcategory_id",
                foreignField: "_id",
                pipeline: [
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  {
                    $project: {
                      name: "$content.name",
                      slug: "$content.slug",
                      image: 1,
                      category: { $arrayElemAt: ["$category", 0] },
                      subcategory: { $arrayElemAt: ["$subcategory", 0] },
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
                  { $unwind: "$content" },
                  { $match: { "content.language_Id": language } },
                  {
                    $project: {
                      name: "$content.name",
                      image: 1,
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
                _id: 1,
                subcategory: { $arrayElemAt: ["$subcategory", 0] },
                subcategory_id: 1,
              },
            },
          ],
          as: "promotion_plan_details",
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          pipeline: [
            {
              $lookup: {
                from: "jobs",
                localField: "_id",
                foreignField: "award_provider",
                pipeline: [
                  { $match: { job_status: "completed" } },
                  {
                    $lookup: {
                      from: "reviews",
                      localField: "_id",
                      foreignField: "job_id",
                      as: "reviews_rating",
                    },
                  },
                  {
                    $unwind: {
                      path: "$reviews_rating",
                      preserveNullAndEmptyArrays: true,
                    },
                  },
                  {
                    $group: {
                      _id: null,
                      totalRating: { $sum: "$reviews_rating.rating" },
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
                ],
                as: "totalCompleteJob",
              },
            },
            {
              $addFields: {
                totalCompleteJobobj: { $arrayElemAt: ["$totalCompleteJob", 0] },
              },
            },
            {
              $project: {
                fullName: 1,
                firstName: 1,
                lastName: 1,
                profilePic: 1,
                location: 1,
                services: 1,
                totalCompleteJob: { $arrayElemAt: ["$totalCompleteJob", 0] },
              },
            },
          ],
          as: "provider",
        },
      },
      {
        $unwind: { path: "$provider", preserveNullAndEmptyArrays: true },
      },
      {
        $addFields: {
          fullName: {
            $concat: ["$provider.firstName", " ", "$provider.lastName"],
          },
        },
      },
      {
        $addFields: {
          avg_rating: "$provider.totalCompleteJob.averageRating",
        },
      },

      {
        $addFields: {
          listed_service: {
            $filter: {
              input: "$provider.services",
              as: "item",
              cond: {
                $eq: [
                  { $arrayElemAt: ["$$item.subCategory", 0] },
                  {
                    $arrayElemAt: ["$promotion_plan_details.subcategory_id", 0],
                  },
                ],
              },
            },
          },
        },
      },

      {
        $match: {
          ...filter,
          ...ratingFilter,
         
        },
      },
      {
        $unwind: {
          path: "$listed_service",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $match: priceFilter },

      { $count: "total_count" },
    ]);

    res.status(200).send({
      status: true,
      data: find_feature_users,
      total_count: total_count.length ? total_count[0].total_count : 0,
    });
  } catch (error) {
    console.error("Error fetching featured providers:", error);
    res.status(500).send({
      status: false,
      message: "An error occurred while fetching the data.",
    });
  }
};

exports.get_Notification_Count = async (req, res) => {
  try {
    let notificationCount = await Notification.countDocuments({
      userId: req.userId,
      isRead: false,
    });
    res.status(201).send({
      status: true,
      count: notificationCount,
      message: "fetch successfully",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.add_sub_service_provider = async (req, res) => {
  try {
    let {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      contact,
      countryCode,
    } = req.body;
    const language = req.get("Language");

    const findduplicate_sub_provider = await User.findOne({ email });
    if (findduplicate_sub_provider) {
      return res.status(501).send({
        status: false,

        message: MESSAGES[language]?.Email_ALREADY_EXIT,
      });
    }
    if (password != confirmPassword) {
      return res.status(501).send({
        status: false,
        message: MESSAGES[language]?.PASSWORD_CONFIRMPASSWORD_DO_NOT_MATCH,
      });
    }

    const profilePic = req.file ? req.file.path : "";
    password = await bcrypt.hash(password, 10);
    confirmPassword = await bcrypt.hash(confirmPassword, 10);
    const create_sub_provider = await User.create({
      firstName,
      fullName: firstName + " " + lastName,
      lastName,
      email,
      password,
      confirmPassword,
      countryCode,
      contact,
      profilePic,
      role: "provider",
      sub_role: "sub-provider",
      notificationSettings: {
        isNewChat: true,
        isJobUpdates: true,
        isSubscriptionRenewal: false,
      },
      isContactVerified: true,
      sub_service_provider_parent_id: req.userId,
    });

    res.status(201).send({
      status: true,
      message: MESSAGES[language]?.CREATE_SUCCESSFULLY,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.update_sub_service_provider = async (req, res) => {
  try {
    const language = req.get("Language");
    const { id, firstName, lastName, email, contact, countryCode } = req.body;
    const profilePic = req.file ? req.file.path : "";
    const findduplicate_sub_provider = await User.findOne({
      email,
      _id: { $ne: id },
    });

    if (findduplicate_sub_provider) {
      return res.status(501).send({
        status: false,
        message: MESSAGES[language]?.Email_ALREADY_EXIT,
      });
    }

    const find_sub_provider = await User.findOne({ _id: id });

    if (find_sub_provider) {
      find_sub_provider.firstName = firstName;
      find_sub_provider.lastName = lastName;
      find_sub_provider.fullName = firstName + " " + lastName;
      find_sub_provider.email = email;
      find_sub_provider.contact = contact;
      find_sub_provider.countryCode = countryCode;
      if (profilePic) {
        find_sub_provider.profilePic = profilePic;
      }
      await find_sub_provider.save();
      return res.status(201).send({
        status: true,
        message: MESSAGES[language]?.UPDATE_SUCCESSFULLY,
      });
    }

    res.status(200).send({
      status: false,
      message: MESSAGES[language]?.USER_NOT_FOUND,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_single_sub_service_provider = async (req, res) => {
  try {
    const language = req.get("Language");
    const { id } = req.params;

    const find_sub_provider = await User.findOne({ _id: id });

    if (find_sub_provider) {
      return res.status(200).send({
        status: true,
        data: find_sub_provider,
        message: "fetch successfully",
      });
    }

    res.status(200).send({
      status: false,
      message: MESSAGES[language]?.USER_NOT_FOUND,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_sub_service_provider = async (req, res) => {
  try {
    const language = req.get("Language");
    const { firstName, lastName, email, contact, limit, page } = req.query;
    let skip = (parseInt(page) - 1) * parseInt(limit);

    let filter = { sub_service_provider_parent_id: req.userId };

    if (firstName) {
      filter.firstName = { $regex: firstName, $options: "i" };
    }

    if (lastName) {
      filter.lastName = { $regex: lastName, $options: "i" };
    }

    if (email) {
      filter.email = { $regex: email, $options: "i" };
    }

    if (contact) {
      filter.contact = { $regex: contact, $options: "i" };
    }

    const find_sub_provider = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total_count = await User.countDocuments(filter);

    return res.status(200).send({
      status: true,
      data: find_sub_provider,
      total_count: total_count,
      message: "fetch successfully",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.delete_sub_service_provider = async (req, res) => {
  try {
    const language = req.get("Language");
    const { id } = req.body;

    const find_sub_provider = await User.findOne({ _id: id });

    if (find_sub_provider) {
      await find_sub_provider.remove();

      return res.status(200).send({
        status: true,
        data: find_sub_provider,
        message: "delete successfully",
      });
    }

    res.status(501).send({
      status: false,
      message: MESSAGES[language]?.USER_NOT_FOUND,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
exports.change_Status_sub_service_provider = async (req, res) => {
  try {
    const language = req.get("Language");
    const { status, id } = req.body;

    const find_sub_provider = await User.findOne({ _id: id });

    if (find_sub_provider) {
      find_sub_provider.isActive = status;
      await find_sub_provider.save();

      return res.status(200).send({
        status: true,
        data: find_sub_provider,
        message: "Status change successfully.",
      });
    }

    res.status(200).send({
      status: false,
      message: MESSAGES[language]?.USER_NOT_FOUND,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.exportUsersToExcel = async (req, res, next) => {
  try {
    let {
      isActive,
      firstName,
      lastName,
      contact,

      sortBy,
      order,
      dateFrom,
      email,
      dateTo,
      role,
      provider_id,
    } = req.query;

    isActive = isActive ?? "";
    contact = contact ?? "";
    firstName = firstName ?? "";
    lastName = lastName ?? "";
    role = role ?? "customer";

    email = email ?? "";

    let users, totalDocuments, status;

    let searchFields = {};
    let PROJECT = [
      {
        $lookup: {
          from: "businesses",
          let: { id: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$user_id", "$$id"],
                },
              },
            },
            {
              $project: {
                _id: 0,
                businessName: 1,
              },
            },
          ],
          as: "businessData",
        },
      },
      {
        $unwind: {
          path: "$businessData",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "subcategories",
          localField: "services.subCategory",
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
                  $eq: ["$content.language_Id", "en"],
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
          as: "services",
        },
      },

      {
        $project: {
          firstName: 1,
          lastName: 1,
          email: 1,
          contact: 1,
          countryCode: 1,
          permissions: 1,
          isActive: 1,
          isNotification: 1,
          services: 1,
          role: 1,
          createdAt: 1,
          businessName: "$businessData.businessName",
          profilePic: 1,
        },
      },
    ];

    if (contact.length > 0) {
      searchFields.contact = {
        $regex: contact,
        $options: "i",
      };
    }

 

    try {
      let conditions = { ...searchFields };
      conditions.isDeleted = false;
      conditions.role = role;
      conditions.sub_role = { $ne: "sub-provider" };
      if (role == "sub-provider") {
        conditions.role = "provider";
        conditions.sub_service_provider_parent_id = new mongoose.Types.ObjectId(
          provider_id
        );
        conditions.sub_role = { $eq: "sub-provider" };
      }
      if (isActive) {
        conditions.isActive = "true" == isActive;
      }
      if (firstName) {
        conditions.firstName = { $regex: firstName, $options: "i" };
      }
      if (lastName) {
        conditions.lastName = { $regex: lastName, $options: "i" };
      }
      if (email) {
        conditions.email = { $regex: email, $options: "i" };
      }

      if (dateFrom && dateTo) {
        conditions.createdAt = {
          $gte: new Date(dateFrom),
          $lt: new Date(dateTo),
        };
      }

      users = await User.aggregate([
        {
          $match: conditions,
        },
        ...PROJECT,
        SORT(sortBy, order),
      ]);
    } catch (err) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Could not fetch users.",
        500
      );
      return next(error);
    }

    const data = users?.map((user) => {
      let obj = {
        "User ID": user._id.toString(),
        "First Name": user.firstName,
        "Last Name": user.lastName,
        Email: user.email,
        Contact: user.contact,
        "Country Code": user.countryCode,
        Role: user.role,
        "Is Active": user.isActive ? "Yes" : "No",

        "Profile Picture": user.profilePic || "N/A",
        "Created At": user.createdAt.toString(),
      };

      if (role == "provider") {
        obj = {
          ...obj,
          Services:
            user?.services?.map((service) => service?.name).join(", ") || "N/A", 
        };
      }
      return obj;
    });

    const filePath = "./uploads/images/export/Users_Export.xlsx";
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
          message: "Error exporting users to Excel",
        });
      }
    });

  } catch (error) {
    res.status(500).send({
      status: false,
      message: "An error occurred while exporting users to Excel.",
    });
  }
};

exports.getUserCards = async (req, res, next) => {
  let language = req.headers.language ? req.headers.language : "en";

  let data = await getAllCards(req.userId);
  res.status(200).json({
    status: true,
    message: "success",
    data: data,
  });
};

exports.addUserCard = async (req, res, next) => {
  let language = req.headers.language ? req.headers.language : "en";

  const { stripe_token } = req.body;

  let data = await addCard(req.userId, stripe_token);

  res.status(200).json(data);
};

exports.deleteCard = async (req, res, next) => {
  let language = req.headers.language ? req.headers.language : "en";

  const { card_id } = req.body;
  let sendData = {};

  try {
    let userData = await User.findById(req.userId);
    await stripe.customers.deleteSource(userData.stripe_customer_id, card_id);

    sendData = {
      status: true,
      message: MESSAGES[language]["CARD_DELETE_MSG"],
    };
  } catch (error) {
    sendData = {
      status: false,
      message: MESSAGES[language]["SOMETHING_WENT_WRONG"],
    };
  }
  res.status(200).json(sendData);
};

exports.createCharge = async (req, res) => {
  try {
    const { amount_to_be_charge, stripe_customerId, card_id } = req.body;
    const charge = await createStripCharge(
      amount_to_be_charge,
      stripe_customerId,
      card_id
    );


    res.send(charge);
  } catch (error) {
    res.send(error);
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

exports.fileDownloadFunction = async (req, res) => {
  try {
    const { filePath } = req.query;

    if (!filePath) {
      return res.status(400).send({
        status: false,
        message: "File path is required.",
      });
    }

    const fileExists = fs.existsSync(filePath);
    if (!fileExists) {
      return res.status(404).send({
        status: false,
        message: "File not found.",
      });
    }

    res.download(filePath, (err) => {
      if (err) {
        return res.status(500).send({
          status: false,
          message: "Error downloading the file.",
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

exports.profile_Reach = async (req, res) => {
  try {
    const user_id = req.userId;
    const language = req.get("Language");

    const totalEarnings = await Transactions.aggregate([
      {
        $match: {
          receiver: mongoose.Types.ObjectId(user_id), 
          status: { $in: ["completed", "refunded"] }, 
        },
      },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: "$total_earning_amount_to_provider" }, 
        },
      },
    ]);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const totalEarningsLast30Days = await Transactions.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(user_id),
          status: { $in: ["completed", "refunded"] },
          release_date: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: null,
          totalEarningsLast30Days: {
            $sum: "$total_earning_amount_to_provider",
          },
        },
      },
    ]);

    const completedJobsCount = await JobModel.countDocuments({
      award_provider: mongoose.Types.ObjectId(user_id),
      job_status: "completed", 
    });
    const onTimeCompletedJobsCount = await JobModel.aggregate([
      {
        $match: {
          award_provider: mongoose.Types.ObjectId(user_id),
          job_status: "completed",
          project_end_date: {
            $exists: true,
          },
          job_complete_date: {
            $exists: true,
          },
        },
      },
      {
        $project: {
          job_complete_date: 1,
          project_end_date: 1,
          isOnTime: {
            $lte: ["$job_complete_date", "$project_end_date"],
          },
        },
      },
      {
        $match: {
          isOnTime: true,
        },
      },
      {
        $count: "count",
      },
    ]);

    const rehireCount = await JobModel.aggregate([
      {
        $match: {
          award_provider: mongoose.Types.ObjectId(user_id),
        },
      },
      {
        $group: {
          _id: "$user_id",

          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const rehire_jobs = rehireCount?.reduce((acu, it) => acu + it.count, 0);
    const currentYear = new Date().getFullYear(); 

    const bid_conversation = await JobBidModel.aggregate([
      {
        $match: {
          provider_id: new mongoose.Types.ObjectId(user_id),
        },
      },
      {
        $project: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          status: 1,
        },
      },
      {
        $match: {
          year: currentYear,
        },
      },
      {
        $group: {
          _id: { year: "$year", month: "$month" },
          totalBids: { $sum: 1 },
          totalAcceptedBids: {
            $sum: {
              $cond: [{ $eq: ["$status", "accept"] }, 1, 0],
            },
          },
        },
      },
      {
        $sort: { "_id.month": 1 },
      },
    ]);

    const total_assign_job_count = await JobModel.countDocuments({
      award_provider: mongoose.Types.ObjectId(user_id),
      job_status: "in_process",
    });
    const earningsPerClient = await Transactions.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(user_id),
        },
      },
      {
        $group: {
          _id: "$sender",
          totalEarnings: { $sum: "$total_earning_amount_to_provider" },
          totalRefunds: { $sum: "$refund_amount" },
          totalAmount: { $sum: "$amount" },
          totalTransactions: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "clientDetails",
        },
      },
      {
        $unwind: "$clientDetails",
      },
      {
        $project: {
          clientId: "$_id",
          clientName: "$clientDetails.fullName",
          totalEarnings: 1,
          totalRefunds: 1,
          totalTransactions: 1,
          totalAmount: 1,
        },
      },
    ]);

    const ratingPerSkills = await Review.aggregate([
      {
        $match: {
          provider_id: new mongoose.Types.ObjectId(user_id),
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          as: "job",
        },
      },
      {
        $unwind: "$job",
      },
      {
        $group: {
          _id: "$job.subcategory",
          avgRating: {
            $avg: "$rating",
          },
          count: {
            $sum: 1,
          },
          job_id: {
            $push: "$job_id",
          },
        },
      },
      {
        $sort: {
          avgRating: -1,
        },
      },
      {
        $lookup: {
          from: "subcategories",
          localField: "_id",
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
    ]);

    const earningsPerSkills = await Transactions.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(user_id),
        },
      },

      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          as: "job",
        },
      },
      {
        $unwind: {
          path: "$job",
          includeArrayIndex: "string",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: "$job.subcategory",
          totalEarnings: {
            $sum: "$total_earning_amount_to_provider",
          },
          totalRefunds: {
            $sum: "$refund_amount",
          },
          totalTransactions: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          totalEarnings: -1,
        },
      },
      {
        $lookup: {
          from: "subcategories",
          localField: "_id",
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
      { $unwind: "$subcategory" },
    ]);

    const get_all_hourlyJob_amount = await JobModel.aggregate([
      {
        $match: {
          award_provider: new mongoose.Types.ObjectId(user_id),
          "job_quote.en": "Hourly",
        },
      },
      {
        $lookup: {
          from: "job_bids",
          localField: "_id",
          foreignField: "job_id",
          pipeline: [
            {
              $match: {
                provider_id: new mongoose.Types.ObjectId(user_id),
              },
            },
          ],
          as: "job_bid",
        },
      },
      {
        $unwind: {
          path: "$job_bid",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: null,
          total_sumOfAmount_hourly: {
            $sum: "$job_bid.price",
          },
          total_job: { $sum: 1 },
        },
      },
      {
        $addFields: {
          average: { $divide: ["$total_sumOfAmount_hourly", "$total_job"] },
        },
      },
    ]);

    const get_all_fixedJob_amount = await JobModel.aggregate([
      {
        $match: {
          award_provider: new mongoose.Types.ObjectId(user_id),
          "job_quote.en": "Fixed",
        },
      },
      {
        $lookup: {
          from: "job_bids",
          localField: "_id",
          foreignField: "job_id",
          pipeline: [
            {
              $match: {
                provider_id: new mongoose.Types.ObjectId(user_id),
              },
            },
          ],
          as: "job_bid",
        },
      },
      {
        $unwind: {
          path: "$job_bid",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: null,
          total_sumOfAmount_fixed: {
            $sum: "$job_bid.price",
          },
          total_job: { $sum: 1 },
        },
      },
      {
        $addFields: {
          average: { $divide: ["$total_sumOfAmount_fixed", "$total_job"] },
        },
      },
    ]);

    let job_proficiendcy = {
      complete_job: (
        (completedJobsCount / total_assign_job_count) *
        100
      ).toFixed(2),
      on_time_job: onTimeCompletedJobsCount?.length
        ? (
            (onTimeCompletedJobsCount[0].count / completedJobsCount) *
            100
          ).toFixed(2)
        : 0,
      rehireCount: ((rehireCount.length / rehire_jobs) * 100).toFixed(2),
      on_budget_jobs: {
        hourly: get_all_hourlyJob_amount?.length
          ? get_all_hourlyJob_amount[0]
          : null,
        fixed: get_all_fixedJob_amount?.length
          ? get_all_fixedJob_amount[0]
          : null,
      },
    };

    const totalBidsAwarded = await getTotalBidsAwardedByMonth(user_id);


    const totalBidsPlaced = await getTotalBidsPlacedByMonth(user_id);

    res.status(200).send({
      status: true,
      data: {
        totalEarningsLast30Days: totalEarningsLast30Days.length
          ? totalEarningsLast30Days[0].totalEarningsLast30Days
          : 0,
        totalEarnings: totalEarnings.length
          ? totalEarnings[0].totalEarnings
          : 0,
        job_proficiendcy,
        bid_conversation,
        earningsPerClient,
        ratingPerSkills,
        earningsPerSkills,
        bar_chartData: {
          totalBidsAwarded,
          totalBidsPlaced,
        },
      },
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_all_bidInsight = async (req, res) => {
  try {
    let { page, limit, search, sort_type = "newest" } = req.query;
    const user_id = req.userId;
    let skip = parseInt((page - 1) * limit);
    limit = parseInt(limit);
    let filter = {};
    if (search) {
      filter.$or = [
        {
          job_id: { $regex: search, $options: "i" },
        },
        {
          title: { $regex: search, $options: "i" },
        },
      ];
    }
    let sortDirection = {};
    if (sort_type == "low" || sort_type == "high") {
      sortDirection = {
        price: sort_type == "low" ? 1 : sort_type == "high" ? -1 : "",
      };
    }
    if (sort_type == "newest" || sort_type == "oldest") {
      sortDirection = {
        createdAt: sort_type == "newest" ? -1 : sort_type == "oldest" ? 1 : "",
      };
    }
    const find_bid = await JobBidModel.aggregate([
      {
        $match: {
          provider_id: new mongoose.Types.ObjectId(user_id),
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $match: filter,
            },
            {
              $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
            
                as: "client",
              },
            },
          ],
          as: "jobs",
        },
      },
      {
        $sort: sortDirection,
      },
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },
    ]);

    let new_data = [];

    for (const it of find_bid) {
      const get_rank = await JobBidModel.aggregate([
        {
          $match: {
            job_id: new mongoose.Types.ObjectId(it.job_id),
          },
        },
        {
          $sort: {
            price: 1,
          },
        },
        {
          $group: {
            _id: "$job_id",
            total_bids: {
              $sum: 1,
            },
            bids: {
              $push: {
                provider_id: "$provider_id",
                price: "$price",
                status: "$status",
              },
            },
          },
        },
        {
          $project: {
            total_bids: 1,
            bids: 1,
            provider_rank: {
              $indexOfArray: [
                "$bids.provider_id",
                new mongoose.Types.ObjectId(user_id),
              ],
            },
          },
        },
      ]);
      let bid_rank = {
        rank: get_rank[0].provider_rank + 1,
        total_bid: get_rank[0].total_bids,
      };
      if (it.jobs.length) {
        new_data.push({
          job_title: it.jobs.length ? it.jobs[0].title : "",
          job: it.jobs[0],
          job_no: it?.jobs[0]?.job_id,
          time_to_bid: it.createdAt,
          _id: it?._id,
          bid_rank,
          status: it.status,
          price: it.price,
          client_information: it?.jobs[0]?.client[0],
        });
      }
    }

    const bid_count = await JobBidModel.aggregate([
      {
        $match: {
          provider_id: new mongoose.Types.ObjectId(user_id),
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "job_id",
          foreignField: "_id",
          pipeline: [
            {
              $match: filter,
            },
          ],
          as: "jobs",
        },
      },
      {
        $unwind: {
          path: "$jobs",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          jobs: { $ne: null },
        },
      },
      {
        $count: "TotalCount",
      },
    ]);

    const totalCount = bid_count.length > 0 ? bid_count[0].TotalCount : 0;

    res.status(200).send({
      status: true,
      data: new_data,
      totalCount: totalCount,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.get_singles_bidInsight = async (req, res) => {
  try {
    let { job_id, page, limit, search, sort_type = "newest" } = req.query;
    let skip = parseInt((page - 1) * limit);
    limit = parseInt(limit);
    const user_id = req.userId;

    const find_provider_Proposal = await JobBidModel.aggregate([
      {
        $match: {
          job_id: new mongoose.Types.ObjectId(job_id),
          provider_id: new mongoose.Types.ObjectId(user_id),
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
                      firstName: {
                        $first: "$firstName",
                      },
                      lastName: {
                        $first: "$lastName",
                      },
                      fullName: {
                        $first: "$fullName",
                      },
                      role: {
                        $first: "$role",
                      },
                      contact: {
                        $first: "$contact",
                      },
                      email: {
                        $first: "$email",
                      },
                      exprience_level: {
                        $first: "$exprience_level",
                      },
                      exprience_type: {
                        $first: "$exprience_type",
                      },

                      count: {
                        $sum: {
                          $cond: [
                            {
                              $ifNull: ["$rating", false],
                            },
                            1,
                            0,
                          ],
                        },
                      },
                      ratingSum: {
                        $sum: {
                          $cond: [
                            {
                              $ifNull: ["$rating.rating", false],
                            },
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
                          if: {
                            $gt: ["$count", 0],
                          },
                          then: {
                            $divide: ["$ratingSum", "$count"],
                          },
                          else: null,
                        },
                      },
                    },
                  },
                ],
                as: "provider",
              },
            },
          ],
          as: "jobs",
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
                firstName: {
                  $first: "$firstName",
                },
                lastName: {
                  $first: "$lastName",
                },
                fullName: {
                  $first: "$fullName",
                },
                role: {
                  $first: "$role",
                },
                contact: {
                  $first: "$contact",
                },
                email: {
                  $first: "$email",
                },
                profilePic: {
                  $first: "$profilePic",
                },
                exprience_level: {
                  $first: "$exprience_level",
                },
                exprience_type: {
                  $first: "$exprience_type",
                },
                country: {
                  $first: "$country",
                },
                country_flag_code: {
                  $first: "$country_flag_code",
                },

                count: {
                  $sum: {
                    $cond: [
                      {
                        $ifNull: ["$rating", false],
                      },
                      1,
                      0,
                    ],
                  },
                },
                ratingSum: {
                  $sum: {
                    $cond: [
                      {
                        $ifNull: ["$rating.rating", false],
                      },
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
                    if: {
                      $gt: ["$count", 0],
                    },
                    then: {
                      $divide: ["$ratingSum", "$count"],
                    },
                    else: null,
                  },
                },
              },
            },
          ],
          as: "provider",
        },
      },
    ]);

    const awareded_provider = await JobBidModel.aggregate([
      {
        $match: {
          job_id: new mongoose.Types.ObjectId(job_id),
          status: "accept",
        },
      },
      {
        $lookup: {
          from: "reviews",
          localField: "provider_id",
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
        $lookup: {
          from: "users",
          localField: "provider_id",
          foreignField: "_id",
          as: "provider",
        },
      },
      {
        $group: {
          _id: null,
          firstName: {
            $first: "$firstName",
          },
          bid_id: {
            $first: "$_id",
          },
          lastName: {
            $first: "$lastName",
          },
          fullName: {
            $first: "$fullName",
          },
          role: {
            $first: "$role",
          },
          contact: {
            $first: "$contact",
          },
          email: {
            $first: "$email",
          },
          provider: {
            $first: "$provider",
          },
          exprience_level: {
            $first: "$exprience_level",
          },
          exprience_type: {
            $first: "$exprience_type",
          },

          note: {
            $first: "$note",
          },
          price: {
            $first: "$price",
          },
          country: {
            $first: "$country",
          },
          count: {
            $sum: {
              $cond: [
                {
                  $ifNull: ["$rating", false],
                },
                1,
                0,
              ],
            },
          },
          ratingSum: {
            $sum: {
              $cond: [
                {
                  $ifNull: ["$rating.rating", false],
                },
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
              if: {
                $gt: ["$count", 0],
              },
              then: {
                $divide: ["$ratingSum", "$count"],
              },
              else: null,
            },
          },
        },
      },
    ]);

    const other_provider = await JobBidModel.aggregate([
      {
        $match: {
          job_id: new mongoose.Types.ObjectId(job_id),
          _id: {
            $nin: [
              new mongoose.Types.ObjectId(find_provider_Proposal[0]._id),
              new mongoose.Types.ObjectId(awareded_provider[0].bid_id),
            ],
          },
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
                firstName: {
                  $first: "$firstName",
                },
                lastName: {
                  $first: "$lastName",
                },
                fullName: {
                  $first: "$fullName",
                },
                role: {
                  $first: "$role",
                },
                contact: {
                  $first: "$contact",
                },
                email: {
                  $first: "$email",
                },
                exprience_level: {
                  $first: "$exprience_level",
                },
                exprience_type: {
                  $first: "$exprience_type",
                },
                services: {
                  $first: "$services",
                },
                profilePic: {
                  $first: "$profilePic",
                },
                country: {
                  $first: "$country",
                },
                country_flag_code: {
                  $first: "$country_flag_code",
                },
                count: {
                  $sum: {
                    $cond: [
                      {
                        $ifNull: ["$rating", false],
                      },
                      1,
                      0,
                    ],
                  },
                },
                ratingSum: {
                  $sum: {
                    $cond: [
                      {
                        $ifNull: ["$rating.rating", false],
                      },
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
                    if: {
                      $gt: ["$count", 0],
                    },
                    then: {
                      $divide: ["$ratingSum", "$count"],
                    },
                    else: null,
                  },
                },
              },
            },
          ],
          as: "provider",
        },
      },

      { $skip: skip },
      { $limit: limit },
    ]);

    const other_provider_count = await JobBidModel.aggregate([
      {
        $match: {
          job_id: new mongoose.Types.ObjectId(job_id),
          _id: {
            $nin: [
              new mongoose.Types.ObjectId(find_provider_Proposal[0]._id),
              new mongoose.Types.ObjectId(awareded_provider[0].bid_id),
            ],
          },
        },
      },
      { $count: "count" },
    ]);

    res.status(200).send({
      status: true,
      data: {
        provider_Proposal: find_provider_Proposal.length
          ? find_provider_Proposal[0]
          : null,
        awareded_provider: awareded_provider.length
          ? awareded_provider[0]
          : null,
        other_provider,
        other_provider_count: other_provider_count.length
          ? other_provider_count[0].count
          : 0,
      },
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

const getCurrentYear = () => {
  return new Date().getFullYear();
};

const getStartOfYear = () => {
  const currentYear = getCurrentYear();
  return new Date(currentYear, 0, 1);
};

const getTotalBidsAwardedByMonth = async (providerId) => {
  try {
    const startOfYear = getStartOfYear();

    const result = await JobBidModel.aggregate([
      {
        $match: {
          provider_id: mongoose.Types.ObjectId(providerId),
          status: "accept",
          updatedAt: { $gte: startOfYear },
        },
      },
      {
        $project: {
          month: { $month: "$createdAt" },
          year: { $year: "$createdAt" },
        },
      },
      {
        $group: {
          _id: { year: "$year", month: "$month" },
          total_bids_awarded: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.month": 1 },
      },
    ]);

    return result;
  } catch (error) {
    console.error("Error fetching total bids awarded month-wise:", error);
    return [];
  }
};

const getTotalBidsPlacedByMonth = async (userId) => {
  try {
    const startOfYear = getStartOfYear();

    const result = await JobBidModel.aggregate([
      {
        $match: {
          provider_id: mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startOfYear },
        },
      },
      {
        $project: {
          month: { $month: "$createdAt" },
          year: { $year: "$createdAt" },
        },
      },
      {
        $group: {
          _id: { year: "$year", month: "$month" },
          total_bids_placed: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.month": 1 }, 
      },
    ]);

    return result;
  } catch (error) {
    console.error("Error fetching total bids placed month-wise:", error);
    return [];
  }
};

exports.getAllCategoryWithsubcategory = async (req, res) => {
  try {
    const language = req.query.language;
    const startOfYear = getStartOfYear();
    const finddata = await Category.aggregate([
      {
        $lookup: {
          from: "subcategories",
          localField: "_id",
          foreignField: "category_id",
          pipeline: [
            {
              $addFields: {
                content: {
                  $filter: {
                    input: "$content",
                    as: "item",
                    cond: {
                      $eq: ["$$item.language_Id", language],
                    },
                  },
                },
              },
            },
            { $unwind: "$content" },
          ],
          as: "subcategory",
        },
      },

      {
        $addFields: {
          content: {
            $filter: {
              input: "$content",
              as: "item",
              cond: {
                $eq: ["$$item.language_Id", language],
              },
            },
          },
        },
      },
      { $unwind: "$content" },
      {
        $project: {
          categoryContent: "$content",
          _id: 1,
          subcategory: 1,
        },
      },
    ]);

    return res.status(200).send({
      status: true,
      data: finddata,
    });
  } catch (error) {
    console.error("Error fetching total bids placed month-wise:", error);
    return res.status(200).send({
      status: false,
      data: error.message,
    });
  }
};
