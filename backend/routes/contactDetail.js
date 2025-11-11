const express = require("express");
const fileUpload = require("../utils/fileUpload");
const { check } = require("express-validator");
const { getContactDetail, createContactDetail, editContactDetail, deleteContactDetail } = require("../controllers/contactDetail");
const router = express.Router();

router
  .route("/create-contact-detail")
  .post(fileUpload("contact-images").single("image"), createContactDetail);

router.route("/get-contact-detail").get(getContactDetail);


router
  .route("/edit-contact-detail")
  .put(fileUpload("contact-images").single("image"), editContactDetail);


router.route("/delete-contact-detail").delete(deleteContactDetail);


module.exports = router;
