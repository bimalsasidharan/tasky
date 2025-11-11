const express = require("express");

const router = express.Router();
const { check } = require("express-validator");
const addressController = require("../controllers/address");
const checkValidationMiddleware = require("../middleware/checkValidation");
const customerAuth = require("../middleware/customerAuth");
const userAuth = require('../middleware/userAuth')

router.post(
  "/",
  [
    check("street").notEmpty().withMessage("Street is required."),
    check("city").notEmpty().withMessage("City is required."),
    check("state").notEmpty().withMessage("State is required."),
    check("type").notEmpty().withMessage("Type is required."),
    check("houseNo").notEmpty().withMessage("House no is required."),
    check("pinCode").notEmpty().withMessage("pincode is required."),
    check("location").notEmpty().withMessage("location is required."),
    check("countryId").notEmpty().withMessage("country is required."),
  ],
  checkValidationMiddleware,
     userAuth,
  addressController.create
);

router.get("/", 
userAuth,
 addressController.getAll);

router.put("/", 
userAuth,
 addressController.update);

router.post(
  "/default-address",
  userAuth,
  addressController.changeDeafultAddress
);

router.delete("/", 
userAuth,
 addressController.delete);

router.get("/:id", 
userAuth,
 addressController.getOne);

module.exports = router;
