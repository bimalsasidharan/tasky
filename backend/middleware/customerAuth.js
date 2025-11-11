const jwt = require("jsonwebtoken");
const HttpError = require("../http-error");
const Customer = require("../models/customer");
const ObjectId = require("mongoose").Types.ObjectId;

module.exports = async (req, res, next) => {
  const authHeader = req.get("Authorization");

  const language = req.headers["accept-language"];
  const country = req.headers["accept-country"];

 

  req.customerId = ObjectId(`65cb181901e1bea36414f72c`);


  next();
};
