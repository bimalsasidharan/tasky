const BecomeTasker = require("../models/become_tasker");
const {
  sendSuccessResponse,
  sendErrorResponse,
} = require("../utils/ResponseHelper");

exports.getAllBecome_tasker = async (req, res) => {
  try {
    const { key } = req.query;

    const find_data = await BecomeTasker.findOne();
    res.status(200).send({
      status: true,
      message: "fetch Successfully",
      data: find_data,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.createOrUpdateFlexibleWork = async (req, res) => {
  try {
    let { payload, index } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    payload = JSON.parse(payload);
    let image = req.file && req.file.path;
    let find_Data = await BecomeTasker.findOne({});
    if (find_Data) {
      const filtdata = find_Data.flexible_work.filter((it, i) => {
       
        if (it.language_Id == payload[i]?.language_Id) {
          find_Data.flexible_work[i].options[index] = {
            name: payload[i]?.name,
            description: payload[i]?.description,
            image: image
              ? image
              : find_Data.flexible_work[i].options[index].image,
          };

          return it;
        }
      });
    } else {
    }

    await find_Data.save();
    const data = await BecomeTasker.find();
    sendSuccessResponse(
      res,
      data,
      "Why choose section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.updateFlexibleHeadingAndDescription = async (req, res) => {
  try {
    const { payload } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    let find_Data = await BecomeTasker.findOne({});
    if (find_Data) {
      const filtdata = find_Data.flexible_work.filter((it, i) => {
        if (it.language_Id == payload[i]?.language_Id) {
          find_Data.flexible_work[i].title = payload[i].title;
          find_Data.flexible_work[i].description = payload[i].description;

          return it;
        }
      });
    }

    await find_Data.save();
    const data = await BecomeTasker.find();
    sendSuccessResponse(res, data, "updated successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.createOrUpdateGettingStarted = async (req, res) => {
  try {
    let { payload, index } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    payload = JSON.parse(payload);
    let image = req.file && req.file.path;
    let find_Data = await BecomeTasker.findOne({});
    if (find_Data) {
      const filtdata = find_Data.getting_started.filter((it, i) => {
        
        if (it.language_Id == payload[i]?.language_Id) {
          find_Data.getting_started[i].options[index] = {
            name: payload[i]?.name,
            description: payload[i]?.description,
            image: image
              ? image
              : find_Data.getting_started[i].options[index].image,
          };

          return it;
        }
      });
    } else {
    }

    await find_Data.save();
    const data = await BecomeTasker.find();
    sendSuccessResponse(
      res,
      data,
      "Why choose section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.updategetting_startedHeadingAndDescription = async (req, res) => {
  try {
    const { payload } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    let find_Data = await BecomeTasker.findOne({});
    if (find_Data) {
      const filtdata = find_Data.flexible_work.filter((it, i) => {
        if (it.language_Id == payload[i]?.language_Id) {
          find_Data.getting_started[i].title = payload[i].title;
          find_Data.getting_started[i].description = payload[i].description;

          return it;
        }
      });
    }

    await find_Data.save();
    const data = await BecomeTasker.find();
    sendSuccessResponse(res, data, "updated successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.createOrUpdateWhat_tasky = async (req, res) => {
  try {
    const { payload } = req.body;
    let image = req.file && req.file.path;

    const find_data = await BecomeTasker.findOne({});
    if (image) {
      find_data.what_is_tasky.image = image;
    }

    if (find_data) {
      (find_data.what_is_tasky.content = JSON.parse(payload)),
        await find_data.save();
    } else {
      await BecomeTasker.create({
        what_is_tasky: {
          image,
          content: JSON.parse(payload),
        },
      });
    }

    const data = await BecomeTasker.find();
    sendSuccessResponse(
      res,
      data,
      "Refer Earn section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.createOrUpdateBecome_tasker = async (req, res) => {
  try {
    const { payload } = req.body;
    let image = req.file && req.file.path;

    const find_data = await BecomeTasker.findOne({});
    if (image) {
      find_data.become_a_tasker.image = image;
    }

    if (find_data) {
      (find_data.become_a_tasker.content = JSON.parse(payload)),
        await find_data.save();
    } else {
      await BecomeTasker.create({
        become_a_tasker: {
          image,
          content: JSON.parse(payload),
        },
      });
    }

    const data = await BecomeTasker.find();
    sendSuccessResponse(
      res,
      data,
      "Refer Earn section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getAllBecome_taskerFrontend = async (req, res) => {
  try {
    let language = req.get("language");

    const find_data = await BecomeTasker.findOne();
    let data = {
      what_is_tasky: {
        image: find_data.what_is_tasky.image,
        content: find_data.what_is_tasky.content.find(
          (it) => it.language_Id == language
        ),
      },
      become_a_tasker: {
        image: find_data.become_a_tasker.image,
        content: find_data.become_a_tasker.content.find(
          (it) => it.language_Id == language
        ),
      },

      flexible_work: find_data.flexible_work.find(
        (it) => it.language_Id == language
      ),
      getting_started: find_data.getting_started.find(
        (it) => it.language_Id == language
      ),
    };
    res.status(200).send({
      status: true,
      message: "fetch Successfully",
      data: data,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
