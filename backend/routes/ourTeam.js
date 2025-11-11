const express = require("express");
const fileUpload = require("../utils/fileUpload");
const { check } = require("express-validator");
const {
  createOurTeam,
  editOurTeam,
  getAllTeam,
  getOneTeam,
  deleteTeam,
  changeStatus,
  getforsiteAllTeam,
} = require("../controllers/ourTeam");
const router = express.Router();

router
  .route("/create-team")
  .post(fileUpload("/team-image").single("image"), createOurTeam);
  
router
  .route("/edit-team")
  .put(fileUpload("/team-image").single("image"), editOurTeam);
router.route("/get-allteam").get(getAllTeam);
router.route("/get-allteam-forsite").get(getforsiteAllTeam);
router.route("/get-oneteam/:id").get(getOneTeam);
router.route("/update-status").put(changeStatus);
router.route("/delete-team/:id").delete(deleteTeam);

module.exports = router;
