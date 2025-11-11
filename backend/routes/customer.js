const express = require("express");
const { check } = require("express-validator");
const router = express.Router();

const customerController = require("../controllers/customer");

const adminAuthMiddleware = require("../middleware/adminAuth");
const commonAuthMiddleware = require("../middleware/authMiddleware");
const userAuthMiddleware = require("../middleware/userAuth");
const optionalAuthMiddleware = require("../middleware/optionalAuth");
const fileUpload = require("../utils/fileUpload");
const updateFile = require("../middleware/updateFile");

router.post(
  "/create",
  adminAuthMiddleware,
  fileUpload("profile-pictures").single("profilePic"),
  [

    check("firstName").notEmpty(),
    check("lastName").notEmpty(),
  ],
  customerController.create
);

router.get("/get-all-customers", customerController.getAllCustomers);

router.post("/forgot-password", customerController.forgotPassword);

router.post("/resend-otp", customerController.resendOtp);

router.post("/verify-reset-otp", customerController.verifyResetOtp);

router.post(
  "/reset-password",
  [
    check("newPassword")
      .isLength({ min: 8 })
      .matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/),
  ],
  customerController.resetPassword
);

router.get("/all", commonAuthMiddleware, customerController.getAll);

router.put("/status", adminAuthMiddleware, customerController.changeStatus);

router.get(
  "/latest",
  adminAuthMiddleware,
  customerController.getLatestStudents
);

router.get("/graph", adminAuthMiddleware, customerController.getGraphDetails);

router.put(
  "/",
  adminAuthMiddleware,
  fileUpload("profile-pictures").single("profilePic"),
  customerController.updateUser
);

router.delete("/", adminAuthMiddleware, customerController.delete);

router.put(
  "/change-password",
  commonAuthMiddleware,
  customerController.changePassword
);

router.put(
  "/update-password",
  userAuthMiddleware,
  customerController.updatePassword
);

router.post(
  "/send-credentials",
  adminAuthMiddleware,
  customerController.sendCreds
);

router.post("/verify-email", customerController.verifyEmail);

router.post("/verify", customerController.verifyToken);

router.get("/:id", customerController.getOne);

module.exports = router;
