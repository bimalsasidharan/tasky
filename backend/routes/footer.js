const express = require("express");
const fileUpload = require("../utils/fileUpload");
const { check } = require("express-validator");
const {
  createFooterLinks,
  updateFooterLinks,
  getFooterLinks,
  deleteFooterLink,
  getOne,
  createFooterText,
} = require("../controllers/footer");
const router = express.Router();

router
  .route("/add-footerlink")
  .post(fileUpload("footer-image").single("icon"), createFooterLinks);
router
  .route("/edit-footerlink")
  .put(fileUpload("footer-image").single("icon"), updateFooterLinks);
router.route("/get-footerlink").get(getFooterLinks);
router.route("/getOne-footerlink").get(getOne);
router.route("/delete-footerlink").delete(deleteFooterLink);
router
  .route("/create-footertext")
  .post(fileUpload("homepage").single("image"), createFooterText);

module.exports = router;
