const express = require("express");
const {
  deleteCategory,
  isPopularUpdate,
  active_deactvieStatus,
} = require("../controllers/category/subcategory");
const router = express.Router();

router.route("/").delete(deleteCategory);
router.route("/status").put(isPopularUpdate);
router.route("/active-deactive-status").put(active_deactvieStatus);

module.exports = router;
