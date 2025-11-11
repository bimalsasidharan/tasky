const express = require("express");
const { check } = require("express-validator");
const router = express.Router();

const userController = require("../controllers/user");

const adminAuthMiddleware = require("../middleware/adminAuth");
const commonAuthMiddleware = require("../middleware/authMiddleware");
const userAuthMiddleware = require("../middleware/userAuth");
const optionalAuthMiddleware = require("../middleware/optionalAuth");
const checkValidation = require("../middleware/checkValidation");
const fileUpload = require("../utils/fileUpload");
const updateFile = require("../middleware/updateFile");
const { access_video_Call } = require("../controllers/video_Call");

const {
  fetchSubCategoryForSiteUsers,
} = require("../controllers/category/subcategory");
const {
  fetchCategoryForSiteUsers,
  getcategoryUser,
  getOneCategoryForUser,
} = require("../controllers/category/category");
const { getLanguages } = require("../controllers/admin");
const {
  getDynamicData,
  getDynamicFrontData,
} = require("../controllers/home/home");
const { getfooterText } = require("../controllers/footer");
const { getaboutcontentforSite } = require("../controllers/Aboutmanagement");
const {
  get_all_notificationSpesificUser,
} = require("../controllers/notification");
const {
  getAllSubscriptionPlanForSiteUser,
} = require("../controllers/subscription_plan");
const { createSubscription } = require("../controllers/subscriptionHistory");
const {
  getAllPromotionPlanForSiteUser,
} = require("../controllers/promotion_plan");
const {
  create_bank_account,
  setPrimary_or_not_account,
  update_account,
  remove_account,
  getAll_accountForUser,
  ExportBankDetails,
  stripeAccountCreate,
  createAccount_success,
} = require("../controllers/bank_account");
const { assign_job } = require("../controllers/job");
const { stripePayoutApi } = require("../controllers/payout");
const { getAllFrontend } = require("../controllers/how_its_work");
const { getAllBecome_taskerFrontend } = require("../controllers/become_tasker");

router.post(
  "/create",
  adminAuthMiddleware,
  fileUpload("profile-pictures").single("profilePic"),

  userController.create
);

router.get("/all", commonAuthMiddleware, userController.getAll);

router.put("/status", adminAuthMiddleware, userController.changeStatus);

router.get("/latest", adminAuthMiddleware, userController.getLatestUSers);

router.get("/graph", adminAuthMiddleware, userController.getGraphDetails);
router.get(
  "/graph/provider",
  adminAuthMiddleware,
  userController.getGraphDetailsProvider
);

router.get(
  "/graph/transaction",
  adminAuthMiddleware,
  userController.getGraphDetailsTransaction
);

router.put(
  "/",
  adminAuthMiddleware,
  fileUpload("profile-pictures").single("profilePic"),
  userController.updateUser
);

router.delete("/", adminAuthMiddleware, userController.delete);

router.put(
  "/change-password",
  commonAuthMiddleware,
  userController.changePassword
);

router.put(
  "/update-password",
  userAuthMiddleware,
  userController.updatePassword
);

router.post("/send-credentials", adminAuthMiddleware, userController.sendCreds);

router.post(
  "/verify-contact",
  [
    check("userId").notEmpty().withMessage("userId is required"),
    check("otp").notEmpty().withMessage("otp is required"),
  ],
  checkValidation,
  userController.verifyContact
);

router.post("/verify", userController.verifyToken);

router.get("/profile", commonAuthMiddleware, userController.getMyProfile);

router.put("/notification", userController.changeNotification);

router.post("/switch-profile", userController.switchProfile);

router.get(
  "/search-home-options",
  userController.homeSearchBarOptions
);

router.get("/:id", userController.getOne);


router.put(
  "/profile",
  commonAuthMiddleware,
  fileUpload("profile-pictures").single("profilePic"),
  userController.updateUserProfile
);

router.put("/settings", userAuthMiddleware, userController.updateUserSettings);

router.post("/oauth/google", checkValidation, userController.googleLogin);

router.post(
  "/oauth/facebook",
  [
    check("name").notEmpty().withMessage("Name is required."),
    check("id").notEmpty().withMessage("Id is required."),
    check("accessToken").notEmpty().withMessage("AccessToken is required."),
  ],
  checkValidation,
  userController.facebookLogin
);

router.post(
  "/signup",
  [

    check("password").notEmpty().withMessage("password is required"),
    check("role").notEmpty().withMessage("role is required"),
    check("firstName").notEmpty().withMessage("firstName is required"),
    check("lastName").notEmpty().withMessage("lastName is required"),
    check("contact").notEmpty().withMessage("contact is required"),
    check("email").notEmpty().withMessage("email is required"),
    check("countryCode").notEmpty().withMessage("countryCode is required"),
  ],
  checkValidation,
  userController.signup
);

router.post(
  "/login",
  [
    check("password").notEmpty().withMessage("password is required"),
    check("email").notEmpty().withMessage("email is required"),
    check("role").notEmpty().withMessage("role is required"),
  ],
  checkValidation,
  userController.login
);

router.post(
  "/forgot-password",
  [check("email").notEmpty().withMessage("email is required")],
  checkValidation,
  userController.forgotPassword
);

router.post(
  "/resend-otp",
  checkValidation,
  userController.resendOtp
);

router.post(
  "/verify-reset-otp",
  [
    check("otp").notEmpty().withMessage("otp is required"),
  ],
  checkValidation,
  userController.verifyResetOtp
);

router.post(
  "/reset-password",
  [
    check("userId").notEmpty().withMessage("userId is required"),
    check("newPassword").notEmpty().withMessage("newPassword is required"),
    check("newPassword").isLength({ min: 8 }),
  ],
  checkValidation,
  userController.resetPassword
);

router
  .route("/category/fetchSubCategoryForSiteUsers")
  .get(fetchSubCategoryForSiteUsers);
router
  .route("/category/fetchCategoryForSiteUsers")
  .get(fetchCategoryForSiteUsers);

router.route("/category/getcategory").get(getcategoryUser);

router.route("/category/get-one/:slug").get(getOneCategoryForUser);
router.get("/site/languages", getLanguages);
router.get("/site/getDynamicData", getDynamicData);
router.delete(
  "/account-delete",
  commonAuthMiddleware,
  userController.accountDelete
);
router.get("/site/get-site-content", getDynamicFrontData);
router.get("/footer/getfooterText", getfooterText);
router.get("/about/content", getaboutcontentforSite);

router.get(
  "/get-serviceporvider/:slug",
  userController.getServiceProviderUsingSubcategory
);

router.get(
  "/get-one-serviceporvider/:slug",
  userController.getOneServiceProviderUsingSubcategory
);

router.get(
  "/referal/:userid",
  commonAuthMiddleware,
  userController.getReferalsAccounts
);
router.get("/update/all-user-update", userController.alldataupdate);
router.post("/email-edit", userController.editUseremail);
router.get(
  "/get-all/notification",
  commonAuthMiddleware,
  get_all_notificationSpesificUser
);

router.get(
  "/fetch/subscription-plan",
  commonAuthMiddleware,
  getAllSubscriptionPlanForSiteUser
);

router.post(
  "/create-subscription-plan",
  commonAuthMiddleware,
  createSubscription
);

router.get(
  "/fetch/promotion-plan",
  commonAuthMiddleware,
  getAllPromotionPlanForSiteUser
);

router.get(
  "/provider/dashboard-details",
  commonAuthMiddleware,
  userController.providerDashboard_details
);
router.get(
  "/provider/dashboard-graph-details",
  commonAuthMiddleware,
  userController.providerDashboard_Graph_details
);

router.get("/home/feature-provider", userController.get_featured_Provider_data);
router.get(
  "/video_call/access/:room_id",
  commonAuthMiddleware,
  access_video_Call
);
router.get(
  "/notification/count",
  commonAuthMiddleware,
  userController.get_Notification_Count
);

router.post(
  "/create/bank-account",
  commonAuthMiddleware,
  fileUpload("bank_image").single("qr_image"),
  create_bank_account
);
router.post(
  "/primary/bank-account",
  commonAuthMiddleware,
  setPrimary_or_not_account
);
router.post(
  "/update/bank-account",
  commonAuthMiddleware,
  fileUpload("bank_image").single("qr_image"),
  commonAuthMiddleware,
  update_account
);
router.post("/remove/bank-account", commonAuthMiddleware, remove_account);

router.get(
  "/all_accounts/bank-account",
  commonAuthMiddleware,
  getAll_accountForUser
);

router.post(
  "/sub-servicprovider/add",
  commonAuthMiddleware,
  fileUpload("profile-pictures").single("profilePic"),
  userController.add_sub_service_provider
);

router.put(
  "/sub-servicprovider/update",
  commonAuthMiddleware,
  fileUpload("profile-pictures").single("profilePic"),
  userController.update_sub_service_provider
);

router.delete(
  "/sub-servicprovider/delete",
  commonAuthMiddleware,
  userController.delete_sub_service_provider
);

router.get(
  "/sub-servicprovider/:id",
  commonAuthMiddleware,
  userController.get_single_sub_service_provider
);

router.get(
  "/get-all/sub-servicprovider",
  commonAuthMiddleware,
  userController.get_all_sub_service_provider
);

router.post(
  "/change-status/sub-servicprovider",
  commonAuthMiddleware,
  userController.change_Status_sub_service_provider
);

router.get("/card/get-all", commonAuthMiddleware, userController.getUserCards);
router.post("/card/add", commonAuthMiddleware, userController.addUserCard);
router.post("/card/delete", commonAuthMiddleware, userController.deleteCard);
router.post("/take/charge", userController.createCharge);
router.get("/user/exports", userController.exportUsersToExcel);

router.get("/file/media/download", userController.fileDownloadFunction);

router.get(
  "/provider/profile-reach",
  commonAuthMiddleware,
  userController.profile_Reach
);
router.get(
  "/provider/get-all/bid-insight",
  commonAuthMiddleware,
  userController.get_all_bidInsight
);

router.get(
  "/provider/get-single/bid-insight",
  commonAuthMiddleware,
  userController.get_singles_bidInsight
);

router.get(
  "/get/all/category-with-subcategory",
  userController.getAllCategoryWithsubcategory
);

router.put(
  "/admin/user/update/for-admin",
  fileUpload("profile-pictures").single("profilePic"),
  userController.updateUserProfileforadmin
);

router.post("/create/stripe/account", stripeAccountCreate);

router.get("/stripe/account/success", createAccount_success);
router.post("/stripe/payout", stripePayoutApi);
router.get("/how_its_work/getall", getAllFrontend);
router.get("/become_a_tasker/getall", getAllBecome_taskerFrontend);

module.exports = router;
