const Footer = require("../models/footer");
const {
  sendSuccessResponse,
  sendErrorResponse,
} = require("../utils/ResponseHelper");

exports.createFooterLinks = async (req, res) => {
  try {
    const { name, link } = req.body;
    let icon = req.file && req.file.path;
    const findFooter = await Footer.findOne();

    if (findFooter) {
      findFooter.footerLinks.push({
        icon,
        link,
        name,
      });
      await findFooter.save();
      sendSuccessResponse(
        res,
        findFooter,
        "footer link updated successfuly",
        200
      );
    } else {
      await Footer.create({
        footerLinks: [
          {
            icon,
            link,
            name,
          },
        ],
      });
      sendSuccessResponse(
        res,
        findFooter,
        "footer link created successfuly",
        200
      );
    }
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while creating footer link ----> ${error}`,
      500
    );
  }
};

exports.getFooterLinks = async (req, res) => {
  try {
    const findFooter = await Footer.find();

    if (!findFooter) {
      sendErrorResponse(res, "Cannot find footer links", 404);
    }

    sendSuccessResponse(
      res,
      findFooter,
      "Footer links fetched successfuly",
      200
    );
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while getting footer link ----> ${error}`,
      500
    );
  }
};

exports.updateFooterLinks = async (req, res) => {
  try {
    const { name, link, id } = req.body;
    let icon = req.file && req.file.path;

    const findFooter = await Footer.findOne();

    if (findFooter) {
      const findFooterLink = findFooter.footerLinks.find(
        (footerLink) => footerLink._id.toString() === id
      );

      if (findFooterLink) {
        findFooterLink.icon = icon;
        findFooterLink.link = link;
        findFooterLink.name = name;

        await findFooter.save();
        sendSuccessResponse(
          res,
          findFooter,
          "Footer links updated successfully",
          200
        );
      } else {
        sendErrorResponse(res, "Footer link not found", 404);
      }
    } else {
      sendErrorResponse(res, "Footer links not found", 404);
    }
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while updating footer link ----> ${error}`,
      500
    );
  }
};

exports.deleteFooterLink = async (req, res) => {
  try {
    const { id } = req.body;

    const findFooter = await Footer.findOne();

    if (findFooter) {
      const indexToDelete = findFooter.footerLinks.findIndex(
        (footerLink) => footerLink._id.toString() === id
      );

      if (indexToDelete !== -1) {
        findFooter.footerLinks.splice(indexToDelete, 1);

        await findFooter.save();

        sendSuccessResponse(
          res,
          findFooter,
          "Footer link deleted successfully",
          200
        );
      } else {
        sendErrorResponse(res, "Footer link not found", 404);
      }
    } else {
      sendErrorResponse(res, "Footer links not found", 404);
    }
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while deleting footer link ----> ${error}`,
      500
    );
  }
};

exports.getOne = async (req, res) => {
  try {
    let findFooter = await Footer.findOne();

    if (findFooter) {
      sendSuccessResponse(
        res,
        findFooter,
        "Footer link fetched successfully",
        200
      );
    } else {
      sendErrorResponse(res, "Footer links not found", 404);
    }
  } catch (error) {
    sendErrorResponse(
      res,
      `Error while fetching footer link ----> ${error}`,
      500
    );
  }
};

exports.createFooterText = async (req, res) => {
  try {
    let { payload } = req.body;
    const file = req.file && req?.file?.path;
    payload = JSON.parse(payload);
    if (!payload.length) {
      return res.status(501).send({
        status: false,
        message: "payload invalid",
      });
    }
    const createData = await Footer.findOneAndUpdate(
      {},
      {
        $set: {
          image: file,
          content: payload,
        },
      },
      { upsert: true, new: true }
    );

    res.status(201).send({
      status: true,
      data: createData,
      message: "update Successfully",
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getfooterText = async (req, res) => {
  try {
    const { language } = req.query;
    const footerTextdata = await Footer.findOne();

    let footerText = footerTextdata?.content?.find(
      (item) => item.language_Id === language
    );
    let newobj = {
      image: footerTextdata.image,
      language_Id: footerText.language_Id,
      text: footerText.text,
    };
    return res.status(200).send({
      status: true,
      data: newobj,
    });
  } catch (error) {
    return res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
