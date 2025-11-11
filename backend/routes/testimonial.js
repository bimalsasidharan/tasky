const express = require("express");
const {
  getAllTestimonials,
  getTestimonialById,
  updateTestimonial,
  createTestimonial,
  deleteTestimonial,
} = require("../controllers/testimonials");
const fileUpload = require("../utils/fileUpload");


const router = express.Router();

router.route("/all").get(getAllTestimonials);
router.route("/:id").get(getTestimonialById);
router
  .route("/update/:id")
  .put(fileUpload("homepage").single("image"), updateTestimonial);
router
  .route("/create")
  .post(fileUpload("homepage").single("image"), createTestimonial);
router.route("/delete/:id").delete(deleteTestimonial);

module.exports = router;
