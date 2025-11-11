const express = require("express");
const router = express.Router();

const Controller = require("../controllers/enquiry");
const adminAuthMiddleware = require("../middleware/adminAuth");

router.get("/all", adminAuthMiddleware, Controller.getAll);
router.get("/:id",adminAuthMiddleware,  Controller.getOne);
router.get("/replies/:id",adminAuthMiddleware,  Controller.getRepliesByEnquiryId);
router.post("/create-enquiry-reply",adminAuthMiddleware,  Controller.createEnquiryReply);

module.exports = router;