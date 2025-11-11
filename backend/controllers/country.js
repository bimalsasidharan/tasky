const { validationResult } = require("express-validator");
const ObjectId = require("mongoose").Types.ObjectId;

const Country = require("../models/country");
const MasterDescription = require("../models/masterDescription");

const fileUpload = require("../utils/fileUpload");
const { getAllCategories } = require("../utils/helper");
const HttpError = require("../http-error");

exports.getAllCountries = async (req, res, next) => {
  const { name, language } = req.query;
  let countries;
  try {
    countries = await Country.aggregate([
      {
        $match: {
          isDeleted: false,
        },
      },
      {
        $project: {
          value: "$_id",
          label: "$name",
          code: "$countryCode",
        },
      },
    ]);
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Could not fetched countries",
      500
    );
    return next(error);
  }
  res.status(200).json({
    status: true,
    message: "Countries's featured successfully.",
    countries,
  });
};
