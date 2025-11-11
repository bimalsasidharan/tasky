const How_it_works = require("../models/how_its_works");

exports.create = async (req, res) => {
  try {
    let { content, key } = req.body;
    const image = req.file && req.file.path;
    content = JSON.parse(content);
    const create_data = await How_it_works.create({
      content,
      key,
      image,
    });

    res.status(200).send({
      status: true,
      message: "create Successfully",
      key,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.update = async (req, res) => {
  try {
    const { id, content } = req.body;
    const image = req.file && req.file.path;
    const find_data = await How_it_works.findOne({ _id: id });
    if (!find_data) {
      return res.status(501).send({
        status: false,
        message: "data not found",
      });
    }
    find_data.content = JSON.parse(content);
    if (image) {
      find_data.image = image;
    }
    await find_data.save();

    res.status(200).send({
      status: true,
      message: "update Successfully",
      key: find_data.key,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getOne = async (req, res) => {
  try {
    const { id } = req.params;

    const find_data = await How_it_works.findOne({ _id: id });
    if (!find_data) {
      res.status(501).send({
        status: false,
        message: "data not found",
      });
    }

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

exports.getAll = async (req, res) => {
  try {
    const { key } = req.query;

    const find_data = await How_it_works.aggregate([
      {
        $match: {
          key: key,
        },
      },
      {
        $addFields: {
          content: {
            $filter: {
              input: "$content",
              as: "text",
              cond: { $eq: ["$$text.language_Id", "en"] },
            },
          },
        },
      },
      {
        $project: {
          content: { $arrayElemAt: ["$content", 0] },
          image: 1,
        },
      },
    ]);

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

exports.getAllFrontend = async (req, res) => {
  try {
    const { key } = req.query;
    const language = req.get("Language");

    const find_data = await How_it_works.aggregate([
      {
        $match: {
          key: key,
        },
      },
      {
        $addFields: {
          content: {
            $filter: {
              input: "$content",
              as: "text",
              cond: { $eq: ["$$text.language_Id", language] },
            },
          },
        },
      },
      {
        $project: {
          content: { $arrayElemAt: ["$content", 0] },
          image: 1,
        },
      },
    ]);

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
