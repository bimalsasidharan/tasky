const express = require("express");
const { check } = require("express-validator");
const router = express.Router();

const adminController = require("../controllers/admin");
const adminAuthMiddleware = require("../middleware/adminAuth");
const userAuthMiddleware = require("../middleware/userAuth");
const fileUpload = require("../utils/fileUpload");
const {
  get_jobs_for_admin,
  get_Onejobs_for_admin,
  Export_jobs_for_admin,
} = require("../controllers/job");
const {
  getJobsubCategoryForAdmin,
} = require("../controllers/category/subcategory");
const {
  exportReviewsToExcel,
  get_allReviews,
  deleterating,
} = require("../controllers/rating");
const { getBidsForAdmin, getBidsMilestoneForAdmin } = require("../controllers/job_bid");
const { getAllNotification_forAdmin } = require("../controllers/notification");
const {
  create_plan,
  getAllPlan,
  getOnePlan,
  editPlan,
  deleteSubscriptionPlan,
  allSubscriberTakePlan,
  subscription_planchange_status,
  getAllPlanExport,
} = require("../controllers/subscription_plan");
const {
  getAllPromotionPlan,
  createPromotionPlans,
  getOnePromotionPlan,
  deletePromotionPlan,
  editPromotionPlan,
  promotion_planchange_status,
  getAllPromotionPlanExport,
} = require("../controllers/promotion_plan");
const {
  getAll_bank_account,
  change_status_account,
  remove_account,
  ExportBankDetails,
  find_single_account,
  setPrimary_or_not_account,
} = require("../controllers/bank_account");
const {
  get_all_Payouts,
  payoutApproval,
  genratePayout,
  get_single_Payouts,
  get_all_PayoutsExport,
  deletePayout,
} = require("../controllers/payout");
const {
  getAll_transactionForAdminByTransactionId,
} = require("../controllers/transaction");
const { exportUsersToExcel } = require("../controllers/user");
const {
  getAll,
  getOne,
  update,
  create,
} = require("../controllers/how_its_work");
const {
  getAllBecome_tasker,
  createOrUpdateFlexibleWork,
  updateFlexibleHeadingAndDescription,
  updategetting_startedHeadingAndDescription,
  createOrUpdateGettingStarted,
  createOrUpdateBecome_tasker,
  createOrUpdateWhat_tasky,
} = require("../controllers/become_tasker");

router.post(
  "/login",
  [
    check("email")
      .normalizeEmail()
      .isEmail()
      .matches(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/
      ),
    check("password")
      .isLength({ min: 8 })
      .matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/),
  ],
  adminController.login
);

router.post(
  "/signup",
  [
    check("email")
      .normalizeEmail()
      .isEmail()
      .matches(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/
      ),
    check("password")
      .isLength({ min: 8 })
      .matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/),
  ],
  adminController.signup
);

router.post(
  "/forgot-password",
  [
    check("email")
      .normalizeEmail()
      .isEmail()
      .matches(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/
      ),
  ],
  adminController.forgotPassword
);

router.post(
  "/reset-password",
  [
    check("newPassword")
      .isLength({ min: 8 })
      .matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/),
  ],
  adminController.resetPassword
);

router.post(
  "/change-password",
  [
    check("oldPassword")
      .isLength({ min: 8 })
      .matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/),
    check("newPassword")
      .isLength({ min: 8 })
      .matches(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/),
  ],
  adminAuthMiddleware,
  adminController.changePassword
);

router.put("/", adminAuthMiddleware, adminController.updateProfile);

router.get("/languages", adminController.getLanguages);

router.post("/verify", adminController.verifyToken);

router.get("/countries", adminController.getCountries);

router.get("/states/:id", adminController.getStates);

router.get("/categories", adminController.getProfileCategories);

router.get("/app-update", adminController.getAppUpdateSetting);

router.post(
  "/login-user",
  adminAuthMiddleware,
  adminController.loginGenerateToken
);

router.get("/frontend", adminController.frontendData);
router.post(
  "/create-customer",
  adminAuthMiddleware,
  adminController.CreateCustomer
);
router.get("/jobs/get-jobs", adminAuthMiddleware, get_jobs_for_admin);
router.get("/all/jobs/export", Export_jobs_for_admin);
router.get(
  "/subcategory-for-admin",
  adminAuthMiddleware,
  getJobsubCategoryForAdmin
);
router.get("/export/reviews", exportReviewsToExcel);
router.get("/get/reviews", adminAuthMiddleware, get_allReviews);
router.get("/job/get-job-one", adminAuthMiddleware, get_Onejobs_for_admin);
router.delete("/job/review/delete", adminAuthMiddleware, deleterating);
router.get("/job-bid/get-bids", adminAuthMiddleware, getBidsForAdmin);
router.get("/job-bid/get-milestone-task/:type", adminAuthMiddleware, getBidsMilestoneForAdmin);
router.get(
  "/get/all-notification",
  adminAuthMiddleware,
  getAllNotification_forAdmin
);

router.get(
  "/get/find-exprience-point-setting",
  adminAuthMiddleware,
  adminController.findExpriencSetting
);
router.get(
  "/get/find-exprience-point-setting-one/:id",
  adminAuthMiddleware,
  adminController.findOneExpriencSetting
);
router.put(
  "/get/find-exprience-point-setting-one/:id",
  adminAuthMiddleware,
  adminController.editExpriencSetting
);

router.get(
  "/get/find-xp-point-one/:id",
  adminAuthMiddleware,
  adminController.findOneXpPoint
);

router.get(
  "/get/find-xp-point",
  adminAuthMiddleware,
  adminController.findXpPoint
);

router.put(
  "/get/find-xp-point-one/:id",
  adminAuthMiddleware,
  adminController.editxpPoints
);

router.get("/get/all/subscription-plan", adminAuthMiddleware, getAllPlan);
router.get(
  "/get/single/subscription-plan/:id",
  adminAuthMiddleware,
  getOnePlan
);

router.get("/subscripton-plan/export", getAllPlanExport);
router.post(
  "/create/subscription-plan",
  fileUpload("subscription_plan-images").single("image"),
  adminAuthMiddleware,
  create_plan
);
router.post(
  "/edit/subscription-plan/:id",
  fileUpload("subscription_plan-images").single("image"),
  adminAuthMiddleware,
  editPlan
);
router.delete(
  "/delete/subscription-plan/:id",

  adminAuthMiddleware,
  deleteSubscriptionPlan
);

router.get("/get/all/promotion-plan", adminAuthMiddleware, getAllPromotionPlan);
router.get(
  "/get/all/promotion-plan/export",

  getAllPromotionPlanExport
);

router.get(
  "/get/single/promotion-plan/:id",
  adminAuthMiddleware,
  getOnePromotionPlan
);
router.post(
  "/create/promotion-plan",
  adminAuthMiddleware,
  createPromotionPlans
);
router.post("/edit/promotion-plan/:id", adminAuthMiddleware, editPromotionPlan);
router.delete(
  "/delete/promotion-plan/:id",

  adminAuthMiddleware,
  deletePromotionPlan
);

router.get(
  "/transaction/get-all",
  adminAuthMiddleware,
  adminController.getAll_transactionForAdmin
);

router.get(
  "/transaction/get-all/payout",
  adminAuthMiddleware,
  getAll_transactionForAdminByTransactionId
);

router.get(
  "/transaction/get-one/:id",
  adminAuthMiddleware,
  adminController.getSingle_transactionForAdmin
);

router.put(
  "/transaction/amount-refund/:id",
  adminAuthMiddleware,
  adminController.amountRefund
);
router.get(
  "/transaction/export",

  adminController.ExportTransactionForAdmin
);

router.get(
  "/transaction/export/payout",

  adminController.ExportTransactionForAdminTransactionIds
);

router.get(
  "/planinfo/allSubscriberTakePlan",
  adminAuthMiddleware,
  allSubscriberTakePlan
);

router.put(
  "/subscription/planchange_status/:id",
  adminAuthMiddleware,
  subscription_planchange_status
);
router.put(
  "/promotion/planchange_status/:id",
  adminAuthMiddleware,
  promotion_planchange_status
);

router.get("/fetch/bank-accounts", adminAuthMiddleware, getAll_bank_account);
router.put(
  "/change-status/bank-account",
  adminAuthMiddleware,
  change_status_account
);
router.get("/export/bank-details", ExportBankDetails);
router.get(
  "/getsingle/bank-account/:id",
  adminAuthMiddleware,
  find_single_account
);
router.patch(
  "/primary/bank-account",
  adminAuthMiddleware,
  setPrimary_or_not_account
);
router.delete("/delete/bank-account", adminAuthMiddleware, remove_account);
router.get("/all-payouts", adminAuthMiddleware, get_all_Payouts);
router.get("/export/all-payout", get_all_PayoutsExport);
router.get("/payouts/genrate", adminAuthMiddleware, genratePayout);
router.get("/get-payouts/:id", adminAuthMiddleware, get_single_Payouts);
router.put("/payouts/status-change", adminAuthMiddleware, payoutApproval);
router.get("/all/user/exports", exportUsersToExcel);

router.post(
  "/stripe/amoun/refund",
  adminAuthMiddleware,
  adminController.stripe_refund
);

router.post("/2fa/enbale", adminAuthMiddleware, adminController.setupFa);
router.post(
  "/2fa/token/verify",
  adminAuthMiddleware,
  adminController.verify2fa
);
router.post("/2fa/verfify/for-login", adminController.verify2faForLogin);

router.delete("/payout/delete", deletePayout);
router.get("/how_it_works/getall", getAll);
router.get("/how_it_works/get_single/:id", getOne);
router.put(
  "/how_it_works/update",
  fileUpload("homepage").single("image"),
  update
);
router.post(
  "/how_it_works/create",
  fileUpload("homepage").single("image"),
  create
);

router.get(
  "/become_tasker/get_all",

  getAllBecome_tasker
);

router.post(
  "/become_tasker/flexible-update",

  fileUpload("homepage").single("image"),
  createOrUpdateFlexibleWork
);

router.post(
  "/become_tasker/flexible-update/heading-data",

  updateFlexibleHeadingAndDescription
);
router.post(
  "/become_tasker/getting-started-update",

  fileUpload("homepage").single("image"),
  createOrUpdateGettingStarted
);

router.post(
  "/become_tasker/getting-started-update/heading-data",
  updategetting_startedHeadingAndDescription
);

router.post(
  "/become_tasker/update",
  fileUpload("homepage").single("image"),
  createOrUpdateBecome_tasker
);
router.post(
  "/become_tasker/what_tasky",
  fileUpload("homepage").single("image"),
  createOrUpdateWhat_tasky
);

module.exports = router;
