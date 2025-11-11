const router = require("express").Router();
const { check } = require("express-validator");
const controllers = require("../controllers/bussiness");
const commonAuthMiddleware = require("../middleware/authMiddleware");
const fileUpload = require("../utils/fileUpload");
router.post(
  "/add-bussiness-info",
  fileUpload("profile-pictures").single("profilePic"),
  [
    check("businessName").notEmpty().withMessage("businessName is required"),
    check("address").notEmpty().withMessage("address is required"),
    check("countory").notEmpty().withMessage("countory is required"),
    check("city").notEmpty().withMessage("city is required"),
    check("postalcode").notEmpty().withMessage("postalcode is required"),
  ],
  commonAuthMiddleware,
  controllers.addBussinessInformation
);


router.post(
  "/update-persnol-info",
  fileUpload("profile-pictures").single("profilePic"),
  [
    check("lastName").notEmpty().withMessage("lastName is required"),
    check("firstName").notEmpty().withMessage("firstName is required"),
    check("email").notEmpty().withMessage("email is required"),
    check("contact").notEmpty().withMessage("contact is required"),
    check("countryCode").notEmpty().withMessage("countryCode is required"),
  ],
  commonAuthMiddleware,
  controllers.updatePersnolIinfo
);


router.post(
  "/add-about",
  [check("description").notEmpty().withMessage("description is required")],
  commonAuthMiddleware,
  controllers.addAboutBussiness
);

router.post(
  "/add-service",
  [
    check("category").notEmpty().withMessage("category is required"),
    check("subCategory").notEmpty().withMessage("subCategory is required"),
    check("price").notEmpty().withMessage("price is required"),
  ],
  commonAuthMiddleware,
  controllers.addServices
);

router.post(
  "/add-contact-person",
  [
    check("name").notEmpty().withMessage("name is required"),
    check("phone_number").notEmpty().withMessage("phone_number is required"),
  ],
  commonAuthMiddleware,
  controllers.addContactPersonInfo
);

router.get("/get-info", commonAuthMiddleware, controllers.getUserBussinesInfo);
module.exports = router;
