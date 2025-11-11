const express = require("express");
const {
  getCategory,
  createCategory,
  deleteCategory,
  changeStatus,
  getOneCategory,
  updateCategory,
  updateOrder,
  exportsCategory,
} = require("../controllers/category/category");
const {
  getSubcategory,
  createSubCategory,
  getOneSubcategory,
  updateSubCategory,
  exportssubCategory,
} = require("../controllers/category/subcategory");
const fileUpload = require("../utils/fileUpload");
const { check } = require("express-validator");
const router = express.Router();

router.route("/create-category").post(
  fileUpload("category-images").fields([
    { name: "icon", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  createCategory
);

router.route("/update-category").post(
  fileUpload("category-images").fields([
    { name: "icon", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  updateCategory
);
router.route("/get-category").get(getCategory);
router.route("/export").get(exportsCategory);

router.route("/getOne-category/:id").get(getOneCategory);

router
  .route("/create-subcategory")
  .post(fileUpload("category-images").single("image"), createSubCategory);
router.route("/get-subcategory").get(getSubcategory);
router.route("/subcategory/export").get(exportssubCategory);
router
  .route("/update-sub-category")
  .post(fileUpload("category-images").single("image"), updateSubCategory);

router.route("/getOne-subcategory/:id").get(getOneSubcategory);

router.route("/").delete(deleteCategory);
router.route("/status").put(changeStatus);

router.post("/update-order", updateOrder);

module.exports = router;
