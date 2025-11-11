const mongoose = require("mongoose");
const ourTeam = require("../models/ourTeam");
const {
  sendErrorResponse,
  sendSuccessResponse,
} = require("../utils/ResponseHelper");
const { ObjectId } = mongoose.Types;

exports.createOurTeam = async (req, res) => {
  try {
    const { content } = req.body;

    const file = req.file ? req.file.path : "";

    const createdTeam = await ourTeam.create({
      image: file,
      content: JSON.parse(content),
    });

    if (!createdTeam) {
      return sendErrorResponse(res, "Team is not created", 404);
    }

    await createdTeam.save();

    sendSuccessResponse(res, createdTeam, "Team created successfuly", 200);
  } catch (error) {
    sendErrorResponse(res, `Error while creating Team ----> ${error}`, 500);
  }
};

exports.editOurTeam = async (req, res) => {
  try {
    const { name, language_Id, id, role } = req.body;
    const find_data = await ourTeam.findOne({ _id: id });
    let image = req.file && req.file.path;
    if (!find_data) {
      return sendSuccessResponse(res, {}, "data not found", 201);
    }
    find_data.content.map((it, i) => {
      if (it.language_Id == language_Id) {
        find_data.content[i] = { name, role, language_Id };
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

exports.getAllTeam = async (req, res) => {
  try {
    let { page, size, name } = req.query;


    let filter = {};
    if (name) {
      filter["content.name"] = name;
    }


    page = parseInt(page) || 1;
    size = parseInt(size) || 10;

    const skip = (page - 1) * size;

    const allTeam = await ourTeam
      .find(filter)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(size);

    const count = await ourTeam.countDocuments(filter);


    if (!allTeam) {
      sendErrorResponse("Team not found", 404);
    }

    sendSuccessResponse(
      res,
      { data: allTeam, totalDocuments: count },
      "Team fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(res, `Error while getting Team ----> ${error}`, 500);
  }
};

exports.getforsiteAllTeam = async (req, res) => {
  try {
    const allTeam = await ourTeam.find({ isActive: true });

    sendSuccessResponse(
      res,
      { data: allTeam },
      "Team fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(res, `Error while getting Team ----> ${error}`, 500);
  }
};
exports.getOneTeam = async (req, res) => {
  try {
    const { id } = req.params;

    const oneTeam = await ourTeam.findOne({ _id: id });

    if (!oneTeam) {
      sendErrorResponse("Team not found", 404);
    }

    sendSuccessResponse(res, oneTeam, "Team fetched successfuly", 200);
  } catch (error) {
    sendErrorResponse(res, `Error while getting Team ----> ${error}`, 500);
  }
};

exports.deleteTeam = async (req, res) => {
  try {
    const { id } = req.params;


    const find_team = await ourTeam.findOne({ _id: id });
    if (!find_team) {
      sendErrorResponse(res, "Team not found", 404);
    }
    const deleteTeam = await ourTeam.deleteOne({ _id: id });

    sendSuccessResponse(
      res,
      { id: id, data: deleteTeam },
      "TeamMember Delete successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(res, `Error while delete Team ----> ${error}`, 500);
  }
};

exports.changeStatus = async (req, res) => {
  try {
    const { id, status } = req.body;

    const oneTeam = await ourTeam.findOne({ _id: id });

    if (!oneTeam) {
      return sendErrorResponse("Team not found", 404);
    }

    oneTeam.isActive = status;
    await oneTeam.save();
    res.status(200).send({
      status: true,
      status,
      message: "Status update successfuly",
      id,
    });
  } catch (error) {
    sendErrorResponse(res, `Error while getting Team ----> ${error}`, 500);
  }
};
