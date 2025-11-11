const router = require("express").Router();
const { check } = require("express-validator");
const controllers = require("../controllers/bussiness");
const commonAuthMiddleware = require("../middleware/authMiddleware");
const fileUpload = require("../utils/fileUpload");
const {
  addCard,
  get_all_transactionOfuser,
  get_all_EarningOfuser,
  get_all_upcommingPayouts,
  get_all_upcommingPayoutsExport,
  get_all_transactionOfuserExport,
  get_all_EarningOfuserExport,
} = require("../controllers/transaction");
const {
  get_all_PayoutsForUser,
  get_all_PayoutsForUserExpots,
} = require("../controllers/payout");

router.post("/add-card", addCard);
router.get(
  "/get-all-transaction",
  commonAuthMiddleware,
  get_all_transactionOfuser
);

router.get("/get-all-transaction/export", get_all_transactionOfuserExport);

router.get("/get-all-earnings", commonAuthMiddleware, get_all_EarningOfuser);

router.get("/get-all-earnings/exports", get_all_EarningOfuserExport);

router.get(
  "/get-all-upcommint-payouts",
  commonAuthMiddleware,
  get_all_upcommingPayouts
);

router.get(
  "/get-all-upcommint-payouts/export",

  get_all_upcommingPayoutsExport
);

router.get("/all-payouts", commonAuthMiddleware, get_all_PayoutsForUser);

router.get("/all-payouts/export", get_all_PayoutsForUserExpots);

module.exports = router;
