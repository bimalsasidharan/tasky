const {
  createSections,
  GetSections,
  updateSections,
  GetSectionsAdmin,
  getOneRegestrationText,
  getOnesection,
  deleteSections,
  getImages,
  addImage,
  getOneImages,
  forFrontendgetOneImages,
} = require("../controllers/regestration");
const fileUpload = require("../utils/fileUpload");
const router = require("express").Router();
const adminAuthMiddleware = require("../middleware/adminAuth");
router.post(
  "/create-section",
  adminAuthMiddleware,
  createSections
);
router.post(
  "/update-section",
  adminAuthMiddleware,
  updateSections
);
router.delete(
  "/delete-section",
  adminAuthMiddleware,
  deleteSections
);

router.get("/get-section", GetSections);
router.get("/getone/:key/:id", getOneRegestrationText);
router.get("/getone-section/:key/:id", getOnesection);
router.get("/get-section-admin", GetSectionsAdmin);
router.get("/get-section-images-admin", getImages);
router.post("/add-images", fileUpload("homepage").single("image"), addImage);
router.get("/getone-image/:id", getOneImages);
router.get("/getone-image/front/:key", forFrontendgetOneImages);
module.exports = router;
