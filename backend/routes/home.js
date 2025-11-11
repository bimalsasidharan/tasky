const express = require("express");
const {
  getHomePage,
  createOrUpdateHomeIntroduction,
  createOrUpdateHowdoesItwork,
  createOrUpdateReferEarn,
  createOrUpdateOurclients,
  createOrUpdateWhychooseSection,
  createhomedata,
  updateWhychooseHeadingAndDescription,
  updatehowDoesworkHeadingAndDescription,
  create_updatePopularServiceHead,
  getDynamicFrontData,
  create_updateServiceHead,
  create_updateFeatureServiceprovider,
} = require("../controllers/home/home");
const fileUpload = require("../utils/fileUpload");

const router = express.Router();

router.route("/get-home-page").get(getHomePage);
router.route("/home-introduction").post(
  fileUpload("homepage").fields([
    { name: "image1", maxCount: 1 },
    { name: "image2", maxCount: 1 },
    { name: "image3", maxCount: 1 },
  ]),
  createOrUpdateHomeIntroduction
);
router.route("/howdoes-itwork").post(createOrUpdateHowdoesItwork);
router
  .route("/why-choose")
  .post(fileUpload("homepage").single("image"), createOrUpdateWhychooseSection);

router
  .route("/why-choose/update-title-description")
  .post(updateWhychooseHeadingAndDescription);
router
  .route("/how-does/update-title-description")
  .post(updatehowDoesworkHeadingAndDescription);

router
  .route("/refer-earn")
  .post(fileUpload("homepage").single("image"), createOrUpdateReferEarn);
router.route("/our-client").post(createOrUpdateOurclients);

router.post("/create", createhomedata);
router.post("/popular-service", create_updatePopularServiceHead);
router.post("/service", create_updateServiceHead);
router.post("/feature-service-provider", create_updateFeatureServiceprovider);
module.exports = router;
