const Business = require("../models/business");
const {
  sendSuccessResponse,
  sendErrorResponse,
} = require("../utils/ResponseHelper");
const User = require("../models/user");
const { MESSAGES } = require("../utils/multilanguageConstant");

exports.addBussinessInformation = async (req, res) => {
  try {
    const {
      businessName,
      address1,
      address2 = "",
      country,
      city,
      email,
      postalcode,
      longitude,
      latitude,
      country_flag_code,
    } = req.body;
    const language = req.get("Language");

    const user_info = await User.findOne({ _id: req.userId });
    if (req.file) {
      await User.updateMany({ email: user_info?.email });
    }
 

    let image = user_info?.profilePic
      ? `${process.env.BACKEND_URL}/${user_info?.profilePic}`
      : null;
    const business = await Business.findOneAndUpdate(
      { user_id: req?.userId },
      {
        $set: {
          businessName,
          email,
          address1,
          address2,
          country,
          city,
          postalcode,
          user_id: req.userId,
          location: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
        },
      },
      {
        new: true,
        upsert: true,
      }
    );

    const user = await User.findOneAndUpdate(
      { _id: req?.userId },
      {
        $set: {
          businessName,
          bussiness_email: email,
          address1,
          address2,
          country,
          city,
          postalcode,
          location: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          country_flag_code,
        },
      },
      {
        new: true,
      }
    );

    return sendSuccessResponse(
      res,
      { data: business, profilePic: image, user },
      MESSAGES[language].BUSSINESS_INFO_UPDATE,
      201
    );
  } catch (err) {
    sendErrorResponse(res, err.message, 501);
  }
};

exports.getUserBussinesInfo = async (req, res) => {
  try {
    const userId = req?.userId;

    const user_info = await User.findOne({ _id: userId })
      .populate({
        path: "services.category",
        model: "Category",
        populate: {
          path: "subcategories",
          model: "Subcategory",
        },
      })
      .populate({
        path: "services.subCategory",
        model: "Subcategory",
        populate: {
          path: "category_id",
          model: "Category",
          populate: {
            path: "subcategories",
            model: "Subcategory",
          },
        },
      });
    if (!user_info) {
      return sendErrorResponse(res, "User not found", 404);
    }

    let profilePic = user_info?.profilePic
      ? `${process.env.BACKEND_URL}/${user_info?.profilePic}`
      : null;


    return sendSuccessResponse(
      res,
      { data: user_info, profilePic, id: req?.userId },
      "Fetch Successful",
      201
    );
  } catch (err) {
    sendErrorResponse(res, err.message, 501);
  }
};

exports.addContactPersonInfo = async (req, res) => {
  try {
    const { name, phone_number, countryCode } = req.body;
    const language = req.get("Language");
    const business = await Business.findOneAndUpdate(
      { user_id: req?.userId },
      {
        $set: {
          contactPerson: {
            name,
            phone_number,
          },
        },
      },
      {
        new: true,
        upsert: true,
      }
    );

    const user = await User.findOneAndUpdate(
      { _id: req?.userId },
      {
        $set: {
          contactPerson: {
            name,
            phone_number,
            countryCode: countryCode,
          },
        },
      },
      {
        new: true,
      }
    );

    return sendSuccessResponse(
      res,
      { data: user },
      MESSAGES[language].CONTACT_PERSON_UPDATE,
      201
    );
  } catch (err) {
    sendErrorResponse(res, err.message, 501);
  }
};

exports.addServices = async (req, res) => {
  try {
    const { services } = req.body;
    const language = req.get("Language");
  
    const business = await Business.findOneAndUpdate(
      { user_id: req?.userId },
      {
        $set: {
          services,
        },
      },
      {
        new: true,
        upsert: true,
      }
    );

    await User.findOneAndUpdate(
      { _id: req?.userId },
      {
        $set: {
          services,
        },
      },
      {
        new: true,
      }
    );

    return sendSuccessResponse(
      res,
      { data: business },
      MESSAGES[language].SERVICES_UPDATE,
      201
    );
  } catch (err) {
    sendErrorResponse(res, err.message, 501);
  }
};

exports.addAboutBussiness = async (req, res) => {
  try {
    const { description, skills } = req.body;
    const language = req.get("Language");
   

    await User.findOneAndUpdate(
      { _id: req?.userId },
      {
        $set: {
          description,
          skills,
        },
      },
      {
        new: true,
      }
    );

    return sendSuccessResponse(res, {}, MESSAGES[language].ABOUT_UPDATE, 201);
  } catch (err) {
    sendErrorResponse(res, err.message, 501);
  }
};

exports.updatePersnolIinfo = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      contact,
      countryCode,
      email,
      country_flag_code,
      country,
    } = req.body;

    const userId = req.userId;
    const language = req.get("Language");

    const user_info = await User.findOne({ _id: userId });
    if (!user_info) {
      return sendErrorResponse(res, MESSAGES[language].USER_NOT_FOUND, 404);
    }

    const updateFields = {
      firstName,
      lastName,
      email,
      contact,
      countryCode,
      country_flag_code,
      country,
    };

    if (req.file) {
      updateFields.profilePic = req.file.path;
    }

    let image = updateFields?.profilePic
      ? `${process.env.BACKEND_URL}/${updateFields?.profilePic}`
      : null;

    await User.updateOne({ _id: userId }, { $set: updateFields });

    const updatedUser = await User.findOne({ _id: userId });

    return sendSuccessResponse(
      res,
      { data: updatedUser, profilePic: image },
      MESSAGES[language].ACCOUNT_UPDATE_SUCCESSFULLY,
      201
    );
  } catch (err) {
    sendErrorResponse(res, err.message, 501);
  }
};
