const express = require("express");
const router = express.Router();

const controller = require("../controllers/notification");
const adminAuthMiddleware = require("../middleware/adminAuth");

router.get(
  "/all",
  adminAuthMiddleware,
  controller.get_all_notificationSpesificUser
);

module.exports = router;
