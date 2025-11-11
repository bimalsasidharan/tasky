const express = require("express");
const { check } = require("express-validator");
const router = express.Router();

const countriesController = require("../controllers/country");

router.get("/get-all-countries", countriesController.getAllCountries);



module.exports = router;
