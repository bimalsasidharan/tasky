const AboutModel = require("../models/AboutManagement");
const {
  sendErrorResponse,
  sendSuccessResponse,
} = require("../utils/ResponseHelper");
const Language = require("../models/language");
const ourTeam = require("../models/ourTeam");
exports.addAboutcontent = async (req, res) => {
  try {
    const { content } = req.body;
    let image = req.file && req.file.path;
    const createdata = await AboutModel.create({
      content,
      image,
    });

    sendSuccessResponse(res, {}, "add successfully", 201);
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.editAboutcontent = async (req, res) => {
  try {
    const { title, description, language_Id, id } = req.body;
    const find_data = await AboutModel.findOne({ _id: id });
    let image = req.file && req.file.path;
    if (!find_data) {
      return sendSuccessResponse(res, {}, "data not found", 201);
    }
    find_data.content.map((it, i) => {
      if (it.language_Id == language_Id) {
        find_data.content[i] = { title, description, language_Id };
      }
    });
    if (image) {
      find_data.image = image;
    }

    await find_data.save();

    sendSuccessResponse(res, find_data, "Update successfully", 201);
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getaboutcontent = async (req, res) => {
  try {
    const find_data = await AboutModel.find({});

    sendSuccessResponse(res, { data: find_data }, "fetch successfully", 201);
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getaboutcontentforSite = async (req, res) => {
  try {
    const { language } = req.query;
    const findlanguage = await Language.findOne({ code: language });
    const find_data = await AboutModel.find({});
    const data = find_data?.map((it) => {
      return {
        content: it.content.filter(
          (val) => findlanguage._id.toString() === val.language_Id.toString()
        ),
        image: it.image,
      };
    });

    const allTeam = await ourTeam.find({ isActive: true });
    const teamdata = allTeam?.map((it) => {
      return {
        content: it.content.find(
          (val) => findlanguage._id.toString() === val.language_Id.toString()
        ),
        image: it.image,
      };
    });

    sendSuccessResponse(
      res,
      { data: data, teamdata },
      "fetch successfully",
      201
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getaboutcontentOne = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await AboutModel.findOne({ _id: id });

    sendSuccessResponse(res, data, "fetch successfully", 201);
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};
