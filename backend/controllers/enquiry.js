const ContactUs = require("../models/contactUs");
const settingModel = require("../models/setting");
const HttpError = require("../http-error");
const EmailTemplate = require("../models/emailTemplate");
const { emailSend, decodeEntities } = require("../utils/helper");
const EnquiryReply = require("../models/enquiryReplay");
const ObjectId = require("mongoose").Types.ObjectId;

exports.getAll = async (req, res, next) => {
    try {
      let {
        page,
        per_page,
        sort_by,
        order,
        name,
        email,
        subject,
        dateFrom,
        dateTo,
      } = req.query;

      page = page ? parseInt(page) : 1;
      per_page = per_page ? parseInt(per_page) : 10;
      sort_by = sort_by || "createdAt";
      order = order ? (order === "asc" ? 1 : -1) : -1;
  
      const match = {};
  
      if (name) {
        match.name = { $regex: name, $options: "i" }; 
      }
      if (email) {
        match.email = { $regex: email, $options: "i" };
      }
      if (subject) {
        match.subject = { $regex: subject, $options: "i" };
      }
  
      if (dateFrom || dateTo) {
        match.createdAt = {};
        if (dateFrom) {
          match.createdAt.$gte = new Date(dateFrom);
        }
        if (dateTo) {
          let nextDay = new Date(dateTo);
          nextDay.setDate(nextDay.getDate() + 1);
          match.createdAt.$lt = nextDay;
        }
      }
  
      const totalDocuments = await ContactUs.countDocuments(match);
  
      const records = await ContactUs.find(match)
        .sort({ [sort_by]: order })
        .skip((page - 1) * per_page)
        .limit(per_page);
  
      res.status(200).json({
        status: true,
        message: "ContactUs records fetched successfully",
        users: records,
        totalDocuments,
        currentPage: page,
        per_page,
      });
    } catch (err) {
        const error = new HttpError(
          req,
          new Error().stack.split("at ")[1].trim(),
          "Could not fetch users.",
          500
        );
        return next(error);
    }
  };


exports.getOne = async (req, res, next) => {
    const { id } = req.params;
  
    try {
      const user = await ContactUs.findById(id);
  
      if (!user) {
        return res.status(404).json({
          status: false,
          message: "User not found",
        });
      }
  
      res.status(200).json({
        status: true,
        message: "User's data fetched successfully.",
        user,
      });
    } catch (err) {
        const error = new HttpError(
          req,
          new Error().stack.split("at ")[1].trim(),
          "Could not fetch users.",
          500
        );
        return next(error);
    }
  };


exports.createEnquiryReply = async (req, res, next) => {
    const { id, description } = req.body;
  
    try {
      const reply = await EnquiryReply.create({
        enquiry_id: id,
        message: description,
      });
  
      const enquiry = await ContactUs.findById(id);
      if (!enquiry) {
        return res.status(404).json({
          status: false,
          message: "Enquiry not found",
        });
      }
  

      const template = await EmailTemplate.findOne({ subject: "Enquiry Reply" });
      
      if (template && enquiry.email) {
        let message = template.body
          .replaceAll("{NAME}", enquiry?.name || "")
          .replaceAll("{EMAIL}", process.env.AWS_SES_SENDER || "info@tasky.ae")
          .replaceAll("{MESSAGE}", description);
        const subject = template.subject;

        return emailSend(res, next, enquiry.email, subject, message);
  
      }
 
      res.status(200).json({
        status: true,
        message: "Reply sent successfully.",
        reply,
      });
    } catch (err) {
        const error = new HttpError(
          req,
          new Error().stack.split("at ")[1].trim(),
          "Could not fetch users.",
          500
        );
        return next(error);
    }
  };

exports.getRepliesByEnquiryId = async (req, res, next) => {
    const { id } = req.params;
  
    try {
      const replies = await EnquiryReply.aggregate([
        {
          $match: { enquiry_id: ObjectId(id) }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $project: {
            _id: 0,
            id: "$_id", 
            enquiry_id: 1, 
            description: "$message",
            created_at: "$createdAt",
            updated_at: "$updatedAt"
          }
        }
      ]);
  
      res.status(200).json({
        status: true,
        textCode: "SUCCESS",
        message: "Replies fetched successfully.",
        data: { replies }
      });
    } catch (err) {
      const error = new HttpError(
        req,
        new Error().stack.split("at ")[1].trim(),
        "Could not fetch replies.",
        500
      );
      return next(error);
    }
  };
  

