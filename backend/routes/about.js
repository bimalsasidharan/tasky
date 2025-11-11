const express = require("express");

const fileUpload = require("../utils/fileUpload");
const {
  addAboutcontent,
  editAboutcontent,
  getaboutcontent,
  getaboutcontentOne,
} = require("../controllers/Aboutmanagement");

const router = express.Router();
router.post(
  "/add-content",
  fileUpload("about").single("image"),
  addAboutcontent
);

router.post(
  "/edit-content",
  fileUpload("about").single("image"),
  editAboutcontent
);

router.get("/get-content", getaboutcontent);

router.get("/get-one/:id", getaboutcontentOne);

module.exports = router;
