const contactDetail = require("../models/contactDetail");
const {
  sendErrorResponse,
  sendSuccessResponse,
} = require("../utils/ResponseHelper");

exports.createContactDetail = async (req, res) => {
  try {
    const { email, countryCode, contactNumber } = req.body;
    const file = req.file ? req.file.path : "";

    const createdContactDetail = await contactDetail.create({
      image: file,
      email,
      countryCode,
      contactNumber,
    });

    sendSuccessResponse(
      res,
      createdContactDetail,
      "Contact details created successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while creating Contact details ----> ${error}`,
      500
    );
  }
};

exports.editContactDetail = async (req, res) => {
  try {
    const { email, countryCode, contactNumber } = req.body;
    const file = req.file ? req.file.path : "";

    const editedContactDetail = await contactDetail.findOneAndUpdate(
      {},
      {
        image: file,
        email,
        countryCode,
        contactNumber,
      },
      { new: true }
    );

    sendSuccessResponse(
      res,
      editedContactDetail,
      "Contact details created successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while editing Contact details ----> ${error}`,
      500
    );
  }
};

exports.getContactDetail = async (req, res) => {
  try {
    const getCategoryDetail = await contactDetail.find();

    if (!getCategoryDetail) {
      return sendErrorResponse(res, "data not found", 404);
    }

    sendSuccessResponse(
      res,
      getCategoryDetail,
      "Contact details created successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching Contact details ----> ${error}`,
      500
    );
  }
};

exports.deleteContactDetail = async (req, res) => {
  try {
    await contactDetail.deleteMany({});

    sendSuccessResponse(
      res,
      getCategoryDetail,
      "Contact details created successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching Contact details ----> ${error}`,
      500
    );
  }
};
