const express = require("express");
const router = express.Router();

const Controller = require("../controllers/contactUs");
const adminAuthMiddleware = require("../middleware/adminAuth");

router.get("/all", adminAuthMiddleware, Controller.getAll);



router.post("/contactus",Controller.contactUs)

router.get("/getcontactdetail",Controller.getContact)
router.get("/:id", adminAuthMiddleware, Controller.getOne);

module.exports = router;
