const regestrationImage = require("../models/regestrationImage");
const regestrationText = require("../models/regestrationText");
const {
  sendErrorResponse,
  sendSuccessResponse,
} = require("../utils/ResponseHelper");

exports.createSections = async (req, res) => {
  try {
    let { key, payload } = req.body;

    if (!payload.length) {
      return sendSuccessResponse(res, {}, 201, "Invalid Payload", false);
    }

    await regestrationText.create({
      key,

      content: payload,
    });

    sendSuccessResponse(res, {}, "created successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.updateSections = async (req, res) => {
  try {
    const { key, id, payload } = req.body;
    if (!payload.length) {
      return sendSuccessResponse(res, {}, 201, "Invalid Payload", false);
    }
    let image = req.file && req.file.path;

    const data = await regestrationText.findOne({ key, _id: id });
    if (data) {
      data.content = payload;
      await data.save();
      sendSuccessResponse(res, {}, "updated successfully");
    } else {
      sendErrorResponse(res, "data not found", 501);
    }
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.GetSections = async (req, res) => {
  try {
    const { key, language_Id } = req.query;

    const data = await regestrationText
      .find({
        key: key,
        "content.language_Id": language_Id,
      })
      .sort({ createdAt: -1 });
    const filtdata = data?.map((it) => {
      const filteredContent = it.content.filter((val) => {
        return val.language_Id === language_Id;
      });

      if (filteredContent.length > 0) {
        return {
          _id: it._id,
          title: filteredContent[0].title,
          description: filteredContent[0].description,
          language_Id: filteredContent[0].language_Id,
        };
      } else {
        return null; 
      }
    });
    const image = await regestrationImage.findOne({ key: key });

    if (data) {
      sendSuccessResponse(
        res,
        { data: filtdata, image },
        "data fetch successfully"
      );
    } else {
      sendErrorResponse(res, "data not found", 501);
    }
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.GetSectionsAdmin = async (req, res) => {
  try {
    const { key, language_Id } = req.query;

    const data = await regestrationText
      .find({
        key: key,
        "content.language_Id": language_Id,
      })
      .sort({ createdAt: -1 });
    const filtdata = data?.map((it) => {
      const filteredContent = it.content.filter((val) => {
        return val.language_Id === language_Id;
      });

      if (filteredContent.length > 0) {
        return {
          _id: it._id,
          title: filteredContent[0].title,
          description: filteredContent[0].description,
          language_Id: filteredContent[0].language_Id,
        };
      } else {
        return null;
      }
    });
    if (data) {
      sendSuccessResponse(res, { data: filtdata }, "data fetch successfully");
    } else {
      sendErrorResponse(res, "data not found", 501);
    }
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getOneRegestrationText = async (req, res) => {
  try {
    const { id, key } = req.params;

    const data = await regestrationText.findOne({
      key,
    });

    if (data) {
      const filtdata = data.content.map((it) => {
        if (it._id.toString() == id) {
        }
      });
      sendSuccessResponse(res, { data: filtdata }, "data fetch successfully");
    } else {
      sendErrorResponse(res, "data not found", 501);
    }
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};
exports.getOnesection = async (req, res) => {
  try {
    const { id, key } = req.params;

    const data = await regestrationText.findOne({
      _id: id,
      key,
    });

    if (data) {
      sendSuccessResponse(res, data, "data fetch successfully");
    } else {
      sendErrorResponse(res, "data not found", 501);
    }
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.deleteSections = async (req, res) => {
  try {
    let { key, id } = req.body;

    const data = await regestrationText.findOne({ key, _id: id });
    if (data) {
      await regestrationText.deleteOne({ key, _id: id });

      return sendSuccessResponse(res, {}, "delete successfully");
    } else {
      return sendErrorResponse(res, "data not found", 501);
    }

  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.addImage = async (req, res) => {
  try {
    let { key } = req.body;

    const image = req.file && req.file.path;

    const data = await regestrationImage.findOneAndUpdate(
      { key },
      {
        $set: {
          image,
          key,
        },
      },
      { new: true, upsert: true }
    );

    return sendSuccessResponse(res, {}, "update successfully");

  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getImages = async (req, res) => {
  try {
    const data = await regestrationImage.find();

    return sendSuccessResponse(res, data, "update successfully");

  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getOneImages = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await regestrationImage.findOne({ key: id });

    return sendSuccessResponse(res, data, "fetch successfully");

  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.forFrontendgetOneImages = async (req, res) => {
  try {
    const { key } = req.params;
    const data = await regestrationImage.findOne({ key: key });

    return sendSuccessResponse(res, data, "fetch successfully");

  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};
