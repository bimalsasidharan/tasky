const ContactUs = require("../models/contactUs");
const settingModel = require("../models/setting");
const HttpError = require("../http-error");
const EmailTemplate = require("../models/emailTemplate");
const { emailSendNew, decodeEntities } = require("../utils/helper");
const Setting = require("../models/setting");
exports.getAll = async (req, res, next) => {
  let { page, per_page, sortBy, order, email } = req.query;

  email = email ?? "";
  page = page ? +page : 1;
  per_page = per_page ? +per_page : 10;
  sortBy = sortBy ?? "createdAt";

  const commomPipe = [
    {
      $match: {
        email: {
          $regex: email,
          $options: "i",
        },
      },
    },
  ];

  paginationPIpe = [
    {
      $sort: {
        [sortBy]: order == "asc" ? 1 : -1,
      },
    },
    {
      $skip: (page - 1) * per_page,
    },
    {
      $limit: per_page,
    },
  ];

  let contactUs, totalDocuments;
  try {
    contactUs = await ContactUs.aggregate([...commomPipe, ...paginationPIpe]);
    totalDocuments = await ContactUs.aggregate([...commomPipe]);
    totalDocuments = totalDocuments.length;
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong while fetching the data.",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Data fetched successfully.",
    contactUs,
    totalDocuments,
  });
};

exports.getOne = async (req, res, next) => {
  let { id } = req.params;

  let contactUs;
  try {
    contactUs = await ContactUs.findOne({ _id: id }).lean();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong while fetching the data.",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Data fetched successfully.",
    contactUs,
  });
};

exports.contactUs = async (req, res, next) => {
  let { name, email, subject, message, CaptchaValue } = req.body;
  if (!CaptchaValue) {
    res.status(200).json({
      status: false,
      message: "Please check Captcha",
    });
  }
  let dat;
  const contactus = new ContactUs({
    name,
    email,
    subject,
    message,
    CaptchaValue,
  });
  let adminemail;
  let prefixSetting;
  let value;
  try {
    value = await contactus.save();
    let emailTemplateadmin = await EmailTemplate.findOne({
      name: "New Enquiry Received Mail to Admin",
    });

    prefixSetting = await Setting.aggregate([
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

    adminemail = prefixSetting.filter((it) => {
      return it.key.split(".").includes("email");
    })[0];

    if (emailTemplateadmin) {
      const subject = emailTemplateadmin.subject;
      let messagetemplate = emailTemplateadmin.body;
      messagetemplate = messagetemplate.replace(/\{NAME\}/g, name);
      messagetemplate = messagetemplate.replace(/\{SUBJECT\}/g, subject);
      messagetemplate = messagetemplate.replace(/\{MESSAGE\}/g, message);
      messagetemplate = messagetemplate.replace(
        /\{EMAIL\}/g,
        process.env.MAIL_FROM
      );
      messagetemplate = decodeEntities(messagetemplate);

      await emailSendNew(adminemail?.value, subject, messagetemplate);
    }

    let emailTemplateuser = await EmailTemplate.findOne({
      name: "Enquiry Submitted Mail to User",
    });
    dat = emailTemplateuser;
    if (emailTemplateuser) {
      const subject = emailTemplateuser.subject;
      let messagetemplate = emailTemplateuser.body;
      messagetemplate = messagetemplate.replace(/\{NAME\}/g, name);
      messagetemplate = messagetemplate.replace(
        /\{EMAIL\}/g,
        process.env.MAIL_FROM
      );
      messagetemplate = decodeEntities(messagetemplate);

      await emailSendNew(email, subject, messagetemplate);
    }
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not create contactus",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    result: value,
    message: "message send successfully",
  });
};

exports.getContact = async (req, res, next) => {
  let contactdata;
  let email;
  let contact;
  try {
    contactdata = await settingModel
      .find({ key: { $regex: "Contact", $options: "i" } })
      .select("key value");
    contactdata.forEach((data) => {
      if (data.key === "Contact.email") {
        email = data.value.split(",")[0].trim();
      }
      if (data.key === "Contact.number") {
        contact = data.value.split(",")[0].trim();
      }
    });
  } catch (error) {
    res.status(400).json({
      status: false,
      error: error.message,
    });
  }

  res.status(200).json({
    status: true,
    message: "get contact related data",
    result: {
      email: email,
      contact: contact,
    },
  });
};
