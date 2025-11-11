const express = require("express");
const fileUpload = require("../utils/fileUpload");
const { check } = require("express-validator");
const {
  createChat,
  getChatUserList,
  get_messages,
  getOnlineuser,
  blockUser,
} = require("../controllers/chat");
const commonAuthMiddleware = require("../middleware/authMiddleware");
const { check_processCall } = require("../controllers/video_Call");

const router = express.Router();

router
  .route("/create-message")
  .post(
    commonAuthMiddleware,
    fileUpload("chatimage").array("media", 5),
    createChat
  );

router.get("/get-friend-list", commonAuthMiddleware, getChatUserList);
router.get("/get-messages", commonAuthMiddleware, get_messages);
router.get("/get-online-user", getOnlineuser);
router.get("/check/process-call", check_processCall);
router.post("/block/user", commonAuthMiddleware, blockUser);
module.exports = router;
