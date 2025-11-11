const Call = require("../models/video_call");

exports.create_call = async (req, res) => {
  try {
    const { call_receiver, callLink } = req.body;
    const create = await Call.create({
      call_receiver,
      callLink,
      caller_id: req.userId,
      startTime: new Date(Date.now()),
    });
    res.status(201).send({
      status: true,
      message: "call create successfully",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.call_update = async (req, res) => {
  try {
    const { call_id, status } = req.body;
    const find_call = await Call.findOne({ _id: call_id });
    const create = await Call.create({
      participants,
      callLink,
      callStatus,
      startTime: new Date(Date.now()),
    });
    res.status(201).send({
      status: true,
      message: "call create successfully",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.access_video_Call = async (req, res) => {
  try {
    const { room_id } = req.params;
    const find_call = await Call.findOne({ room_id });
    if (find_call.callStatus == "ended") {
      return res.status(200).send({
        status: false,
        message: "this link is expire",
      });
    }
    if (find_call?.call_receivers)
      if (
        !find_call?.call_receivers.includes(req?.userId) &&
        find_call?.caller_id != req?.userId
      ) {
        return res.status(200).send({
          status: false,
          message: "you are not able connect",
        });
      }
    return res.status(200).send({
      status: true,
      message: "connect",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.check_processCall = async (req, res) => {
  try {
    const { fiendConvertsation_id } = req.query;
    const find_call = await Call.findOne({
      friendconversation_id: fiendConvertsation_id,
      $or: [{ callStatus: "in-progress" }, { callStatus: "scheduled" }],
    });
    if (find_call) {
      return res.status(200).send({
        status: true,
        data: find_call,
      });
    }
    return res.status(200).send({
      status: false,
      message: "not found",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
