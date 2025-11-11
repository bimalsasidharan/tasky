const ObjectId = require("mongoose").Types.ObjectId;

const NotificationTemplate = require("../models/notificationTemplate");
const HttpError = require("../http-error");

const { SORT, LIMIT } = require("../utils/aggregate");

exports.create = async (req, res, next) => {
  const { name, subject, action, body } = req.body;

  const notificationTemplate = new NotificationTemplate({
    name,
    subject,
    action,
    body,
  });

  try {
    await notificationTemplate.save();
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not create an notification template",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Notification template Created Successfully",
    notificationTemplate,
  });
};

exports.getAll = async (req, res, next) => {
  let {
    page,
    subject,
    isActive,
    dateFrom,
    dateTo,
    perPage,
    sortBy,
    order,
    name,
  } = req.query;

  if (!page) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Page Query is required",
      422
    );
    return next(error);
  }

  subject = subject || "";
  name = name || "";
  isActive = isActive || "";
  dateFrom = dateFrom || new Date(0); 
  dateTo = dateTo || new Date(); 

  perPage = +perPage || 10;

  const MATCH = {
    $match: {
      subject: new RegExp(subject, "i"),
      name: new RegExp(name, "i"),
      isActive: isActive ? JSON.parse(isActive) : { $exists: true },
      createdAt: {
        $gte: new Date(dateFrom),
        $lt: new Date(dateTo),
      },
    },
  };

  const PROJECT = {
    $project: {
      name: 1,
      subject: 1,
      createdAt: 1,
      isActive: 1,
      body: {
        en: "$body.en",
      },
    },
  };

  const SORT = (field, order) => ({
    $sort: {
      [field || "createdAt"]: order == "desc" ? -1 : 1,
    },
  });

  const LIMIT = (perPage) => ({
    $limit: perPage,
  });

  const SKIP = (page, perPage) => ({
    $skip: (page - 1) * perPage,
  });

  let notificationTemplates, totalDocuments;
  try {
    const countResult = await NotificationTemplate.aggregate([
      MATCH,
      { $count: "totalDocuments" },
    ]);

    totalDocuments = countResult.length > 0 ? countResult[0].totalDocuments : 0;

    notificationTemplates = await NotificationTemplate.aggregate([
      MATCH,
      SORT(sortBy, order),
      SKIP(page, perPage),
      LIMIT(perPage),
      PROJECT,
    ]);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not fetch email templates",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Notification templates fetched successfully.",
    notificationTemplates,
    totalDocuments,
  });
};

exports.delete = async (req, res, next) => {};

exports.getOne = async (req, res, next) => {
  const { id } = req.params;

  let notificationTemplate;

  try {
    notificationTemplate = await NotificationTemplate.aggregate([
      {
        $match: {
          _id: new ObjectId(id),
        },
      },
      {
        $lookup: {
          from: "emailactions",
          localField: "action",
          foreignField: "_id",
          as: "actionData",
        },
      },
      {
        $unwind: {
          path: "$actionData",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          name: 1,
          subject: 1,
          body: 1,
          constants: "$actionData.constants",
        },
      },
    ]);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not fetch notification template",
      500
    );
    return next(error);
  }
  res.status(200).json({
    status: true,
    message: "Notification template Fetched successfully.",
    notificationTemplate: notificationTemplate[0],
  });
};

exports.update = async (req, res, next) => {
  let { body, name, subject, id } = req.body;

  try {
    await NotificationTemplate.findByIdAndUpdate(id, { body, subject });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not update notification template",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Notification templates Updated successfully.",
  });
};

exports.updateStatus = async (req, res, next) => {
  const { status, id } = req.body;

  try {
    await NotificationTemplate.findByIdAndUpdate(id, {
      isActive: status,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not change notification template's status",
      500
    );
    return next(error);
  }

  res.status(200).json({
    status: true,
    message: "Notification template's status changed successfully.",
    id,
    status,
  });
};

exports.get_notification_templateByName = async (
  name,
  find_Job,
  provider,
  customer,
  milestone
) => {

  try {
    const find_notification = await NotificationTemplate.findOne({ name });
    let job_alert_message = JSON.stringify(find_notification?.body);
    job_alert_message = job_alert_message.replace(
      /\{JOB_Number\}/g,
      find_Job?.job_id
    );
    job_alert_message = job_alert_message.replace(
      /\{PROVIDER_EMAIL\}/g,
      provider?.email
    );
    job_alert_message = job_alert_message.replace(
      /\{PROVIDER_NAME\}/g,
      provider?.firstName + " " + provider?.lastName
    );
    job_alert_message = job_alert_message.replace(
      /\{CUSTOMER_NAME\}/g,
      customer?.firstName + " " + customer?.lastName
    );
    job_alert_message = job_alert_message.replace(
      /\{CUSTOMER_EMAIL\}/g,
      customer?.email
    );

    job_alert_message = job_alert_message.replace(
      /\{TITLE\}/g,
      find_Job?.title
    );
    job_alert_message = job_alert_message.replace(
      /\{STREET_NAME\}/g,
      find_Job?.street_name
    );

    if (find_Job?.subcategorycontent) {
      job_alert_message = job_alert_message.replace(
        /\{SUBCATEGORY\}/g,
        find_Job?.subcategorycontent[0]?.name
      );
    }
    job_alert_message = job_alert_message.replace(
      /\{CATEGORY\}/g,
      find_Job?.categoryContent ? find_Job?.categoryContent[0]?.name : "Other"
    );
    job_alert_message = job_alert_message.replace(
      /\{JOB_QUOTE\}/g,
      find_Job?.job_quote
    );
    job_alert_message = job_alert_message.replace(
      /\{TIME\}/g,
      find_Job?.time
        ? find_Job?.time?.days + "days"
        : find_Job?.time?.minutes
        ? find_Job?.time?.minutes + "minutes"
        : find_Job?.time?.hours
        ? find_Job?.time?.hours + "hours"
        : ""
    );
    job_alert_message = job_alert_message.replace(
      /\{JOB_LOCATION\}/g,
      find_Job?.job_location
    );
    job_alert_message = job_alert_message.replace(
      /\{COUNTRY\}/g,
      find_Job?.country
    );
    job_alert_message = job_alert_message.replace(/\{CITY\}/g, find_Job?.city);
    job_alert_message = job_alert_message.replace(
      /\{POSTAL_CODE\}/g,
      find_Job?.postal_code
    );
    job_alert_message = job_alert_message.replace(
      /\{DESCRIPTION\}/g,
      find_Job?.description
    );
    job_alert_message = job_alert_message.replace(
      /\{BUDGET\}/g,
      find_Job?.budget
    );
    job_alert_message = job_alert_message.replace(
      /\{MILESTONE_NAME\}/g,
      milestone?.milestone_name
    );

    return JSON.parse(job_alert_message);
  } catch (error) {
    return false;
  }
};

exports.get_notification_templateByNameForBankApproval = async (
  name,
  bank_data,
  provider_name
) => {
  try {
    const find_notification = await NotificationTemplate.findOne({ name });
    let job_alert_message = JSON.stringify(find_notification?.body);

    job_alert_message = job_alert_message.replace(
      /\{ZIP_CODE\}/g,
      bank_data?.zip_code
    );
    job_alert_message = job_alert_message.replace(
      /\{SWIFT_BIC\}/g,
      bank_data?.SWIFT_BIC
    );
    job_alert_message = job_alert_message.replace(
      /\{PAYPAL_EMAIL\}/g,
      bank_data?.paypal_email
    );
    job_alert_message = job_alert_message.replace(
      /\{BIT_COIN_ID\}/g,
      bank_data?.bitcoin_id
    );
    job_alert_message = job_alert_message.replace(
      /\{STATUS\}/g,
      bank_data?.status
    );

    job_alert_message = job_alert_message.replace(
      /\{PROVIDER_NAME\}/g,
      provider_name
    );
    job_alert_message = job_alert_message.replace(
      /\{BANK_NAME\}/g,
      bank_data?.bank_name
    );

    job_alert_message = job_alert_message.replace(
      /\{ACCOUNT_TYPE\}/g,
      bank_data?.account_type
    );
    job_alert_message = job_alert_message.replace(/\{NAME\}/g, bank_data?.name);
    job_alert_message = job_alert_message.replace(
      /\{ROUTING_NUMBER\}/g,
      bank_data?.routing_number
    );
    job_alert_message = job_alert_message.replace(
      /\{ACCOUNT_NUMBER\}/g,
      bank_data?.account_number
    );
    job_alert_message = job_alert_message.replace(
      /\{BANK_ACCOUNT_TYPE\}/g,
      bank_data?.bank_account_type
    );
    job_alert_message = job_alert_message.replace(
      /\{RECEIPT_NAME\}/g,
      bank_data?.receipt_name
    );
    job_alert_message = job_alert_message.replace(/\{CITY\}/g, bank_data?.city);
    job_alert_message = job_alert_message.replace(
      /\{BANK_COUNTORY\}/g,
      bank_data?.bank_country
    );
    job_alert_message = job_alert_message.replace(
      /\{ADDRESS\}/g,
      bank_data?.address
    );

    job_alert_message = job_alert_message.replace(/\{CITY\}/g, bank_data?.city);

    return JSON.parse(job_alert_message);
  } catch (error) {
    return false;
  }
};
