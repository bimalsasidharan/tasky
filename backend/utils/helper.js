const nodemailer = require("nodemailer");
const moment = require("moment");
const axios = require("axios");
const User = require("../models/user");
const ObjectId = require("mongoose").Types.ObjectId;
const jwt = require("jsonwebtoken");
const fs = require("fs");
const { promises: promiseFS } = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const NodeGeocoder = require("node-geocoder");
const http = require("http");
const https = require("https");
const imageDownloader = require("image-downloader");
const parser = require("xml2json");
const FCM = require("fcm-node");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const htmlPdf = require("html-pdf");

const EmailLog = require("../models/emailLog");
const Customer = require("../models/customer");
const HttpError = require("../http-error");
const MasterDescription = require("../models/masterDescription");
const EmailTemplate = require("../models/emailTemplate");
const Setting = require("../models/setting");
const NotificationTemplate = require("../models/notificationTemplate");
const DeviceId = require("../models/deviceId");

const enLang = require("../locales/en/translation.json");
const arLang = require("../locales/ar/translation.json");
const trLang = require("../locales/tr/translation.json");

const generateToken = require("./generateToken");
const { LOOKUP_CATEGORY } = require("./aggregate");
const { MESSAGES } = require("./multilanguageConstant");
const PointHistory = require("../models/pointsHistory");
const AWS = require("aws-sdk");

const PORT = process.env.PORT;
const FCM_SERVER_KEY = process.env.FCM_SERVER_KEY;

let MONGODB_URI;

const geoOptions = {
  provider: "google",

  apiKey: "AIzaSyB72Nrng-_q3STWQuss1Lj7hLnNEmC6350", // for Mapquest, OpenCage, Google Premier
  formatter: null, // 'gpx', 
};

const geocoder = NodeGeocoder(geoOptions);

const decodeEntities = (encodedString) => {
  var translate_re = /&(nbsp|amp|quot|lt|gt);/g;
  var translate = {
    nbsp: " ",
    amp: "&",
    quot: '"',
    lt: "<",
    gt: ">",
  };
  return encodedString
    .replace(translate_re, function (match, entity) {
      return translate[entity];
    })
    .replace(/&#(\d+);/gi, function (match, numStr) {
      var num = parseInt(numStr, 10);
      return String.fromCharCode(num);
    });
};

AWS.config.update({
  region: process.env.AWS_REGION || "eu-north-1",
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

const emailSend = (
  res,
  next,
  to,
  subject,
  html,
  dataToSend,
  mailDataObj = {},
  message
) => {
  const transporter = nodemailer.createTransport({
    SES: new AWS.SES({ apiVersion: "2010-12-01" }),
  });



  if (to) {
    const mailOptions = {
      from: process.env.AWS_SES_SENDER || "info@tasky.ae",
      to,
      subject,
      html,
      attachDataUrls: true,
      ...mailDataObj,
    };

    transporter.sendMail(mailOptions, async (err, info) => {
      let emailSent = true;
      if (err) {
        console.error("Email sending failed:", err);
        emailSent = false;
     
      }
      const emailLog = new EmailLog({
        from: process.env.AWS_SES_SENDER || "info@tasky.ae",
        to,
        subject,
        body: html,
        status: emailSent ? "sent" : "failed",
      });

      try {
        await emailLog.save();
      } catch (err) {
        console.error("Logging email failed check:", err);
        const error = new HttpError(
          { get: () => {} },
          new Error().stack.split("at ")[1].trim(),
          "Something went wrong while logging email.",
          500
        );
        return next(error);
      }

      if (mailDataObj?.attachments?.[0]?.path) {
        removeFile(mailDataObj.attachments[0].path);
      }

      return res.status(200).json({
        status: true,
        message: message
          ? message
          : MESSAGES[dataToSend?.language ?? "en"].MAIL_SEND_MESSAGE.replace(
              "${to}",
              to
            ),
        ...dataToSend,
      });
    });
  } else {
    return res.status(200).json({
      status: true,
      message: MESSAGES[dataToSend?.language ?? "en"].MAIL_SEND_MESSAGE.replace(
        "${to}",
        to
      ),
      ...dataToSend,
    });
  }
};

module.exports = emailSend;


const emailSignupSend = async (
  to,
  subject,
  html,
  mailDataObj = {}
) => {
  try {
    const transporter = nodemailer.createTransport({
      SES: new AWS.SES({ apiVersion: "2010-12-01" }),
    });

    if (!to) {
      console.warn("No recipient provided for emailSend");
      return;
    }

    const mailOptions = {
      from: process.env.AWS_SES_SENDER || "info@tasky.ae",
      to,
      subject,
      html,
      attachDataUrls: true,
      ...mailDataObj,
    };

    const info = await transporter.sendMail(mailOptions);

    const emailLog = new EmailLog({
      from: process.env.AWS_SES_SENDER || "info@tasky.ae",
      to,
      subject,
      body: html,
    });
    await emailLog.save();

    if (mailDataObj?.attachments?.[0]?.path) {
      removeFile(mailDataObj.attachments[0].path);
    }

  } catch (err) {
    console.error("Email jdklsjkdjf sending/logging failed:", err.message);
  }
};


const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: 587,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },
});


const emailSendNew = (to, subject, html, dataToSend, mailDataObj = {}) => {
  const transporter = nodemailer.createTransport({
    SES: new AWS.SES({ apiVersion: "2010-12-01" }),
  });

  if (to) {
    const mailOptions = {
      from: process.env.AWS_SES_SENDER || "info@tasky.ae",
      to,
      subject,
      html,
      attachDataUrls: true,
      ...mailDataObj,
    };

    transporter.sendMail(mailOptions, async (err, info) => {
      if (err) {
        return;
      }

      const emailLog = new EmailLog({
        from: process.env.AWS_SES_SENDER || "info@tasky.ae",
        to,
        subject,
        body: html,
      });

      try {
        await emailLog.save();
      } catch (err) {
      }

      if (mailDataObj?.attachments?.[0]?.path) {
        removeFile(mailDataObj.attachments[0].path);
      }
    });
  }
};



const emailSendInLoop = async (next, to, subject, html, mailDataObj = {}) => {
  const transporter = nodemailer.createTransport({
    SES: new AWS.SES({ apiVersion: "2010-12-01" }),
  });

  const mailOptions = {
    from: process.env.AWS_SES_SENDER || "info@tasky.ae",
    to,
    subject,
    html,
    attachDataUrls: true,
    ...mailDataObj,
  };

  transporter.sendMail(mailOptions, async (err, info) => {
    if (err) {
      return;
    }

    const emailLog = new EmailLog({
      from: process.env.AWS_SES_SENDER || "info@tasky.ae",
      to,
      subject,
      body: html,
    });

    try {
      await emailLog.save();
    } catch (err) {
    }

    if (mailDataObj?.attachments?.[0]?.path) {
      removeFile(mailDataObj.attachments[0].path);
    }
  });
};


const fileUpload = (file, folderName) => {
  if (file == undefined) {
    return "";
  } else {
    var img = file;
    var fileName = img.name.split(".");
    var ext = fileName.pop();
    var splitName = fileName.join("");
    var uniqueName = (splitName + "-" + Date.now() + "." + ext)
      .split(" ")
      .join("_");
    var filePath = "uploads/images/" + folderName + "/" + uniqueName;

    img.mv(filePath, (err) => {
      if (err) {
        return false;
      }
    });
    return filePath;
  }
};
const checkExistEmailOrContact = async (email, contact, Modals) => {
  let promises = [];
  let Resolve;
  const searchArr = [];

  if (email) {
    searchArr.push({ email });
  }

  if (contact) {
    searchArr.push({ contact });
  }
  if (searchArr.length) {
    try {
      Modals.forEach((data) =>
        promises.push(
          data
            .findOne({ $or: searchArr })
            .select({ email: 1, contact: 1 })
            .lean()
        )
      );

      Resolve = await Promise.all(promises);
    } catch (err) {
      return { status: true, message: "Something went wrong" };
    }

    let existingUser = Resolve.filter((data) => data != null);
    if (existingUser.length != 0) {
      if (existingUser[0].email == email) {
        return {
          status: true,
          message: "Email id already exists.",
        };
      } else if (existingUser[0].contact == contact) {
        return {
          status: true,
          message: "Contact already exists.",
        };
      }
    } else {
      return { status: false };
    }
  }

  return { status: false };
};

const reduxSettingData = [
  "Reading.records_per_page",
  "Reading.date_format",
  "Reading.date_time_format",
  "Site.title",
];

const HttpErrorResponse = (message, errors, otherData = {}) => {
  return {
    status: false,
    data: {},
    message,
    errors,
    ...otherData,
  };
};

const translate = (lang, message) => {
  if (lang === "ar") {
    return arLang[message] ?? message;
  } else if (lang === "tr") {
    return trLang[message] ?? message;
  } else {
    return enLang[message] ?? message;
  }
};

const translateHelper = (req, message) => {
  let language = "en";

  if (req) {
    language = req.get("Accept-Language") ?? "en";
  }

  const translatedMessage = translate(language, message);

  if (message == translatedMessage) {
  }
  return translatedMessage;
};

const ErrorMessageHandler = (Err = [], language) => {
  const Errors = {};
  let message = "";
  Err.forEach((el, index) => {
    if (!Errors[el.param]) {
      Errors[el.param] = [translate(language, el.msg)];
      message += `${translate(language, el.msg)} ${
        Err.length - 1 !== index ? ", " : ""
      }`;
    }
  });
  return { Errors, message };
};

const defaultProfileImage = "uploads/images/profile-pictures/no.jpeg";

const languages = [
  {
    name: "English",
    code: "en",
    default: true,
    image: "uploads/images/language_images/english.svg",
    required: true,
  },
  {
    name: "Arabic",
    code: "ar",
    default: false,
    image: "uploads/images/language_images/english.svg",
    required: true,
  },

];

const newTokenHandler = (res, id) => {
  const token = generateToken(id, true);

  res.set("Access-Control-Expose-Headers", "Access-Token");
  res.set("Access-Token", token);
};

const findKeyPath = (obj, string, key) => {
  const isObject = typeof obj === "object" && !Array.isArray(obj);

  if (!isObject) {
    return null;
  }

  const keys = Object.keys(obj);

  if (keys.includes(key)) {
    string += `${key}`;
    return { data: obj[key], string };
  }

  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];

    string += `${k},`;
    const data = findKeyPath(obj[k], string, key);

    if (Array.isArray(data?.data)) {
      return data;
    } else if (data?.data && typeof data.data === "object") {
      return { ...data, data: [data.data] };
    }
  }

  return null;
};

function arrayMoveMutable(array, fromIndex, toIndex) {
  const startIndex = fromIndex < 0 ? array.length + fromIndex : fromIndex;

  if (startIndex >= 0 && startIndex < array.length) {
    const endIndex = toIndex < 0 ? array.length + toIndex : toIndex;

    const [item] = array.splice(fromIndex, 1);
    array.splice(endIndex, 0, item);
  }
}

const parseIp = (req) =>
  (typeof req.headers["x-forwarded-for"] === "string" &&
    req.headers["x-forwarded-for"].split(",").shift()) ||
  req.connection.remoteAddress ||
  req.socket.remoteAddress ||
  req.connection.socket.remoteAddress;

const currencyExchangeRateHandler = async () => {
  let currencies;

  try {
    currencies = await Currency.aggregate([
      {
        $match: {
          exchangeType: "Automatic",
          isDeleted: false,
          code: {
            $ne: "USD",
          },
        },
      },
    ]);
  } catch (err) {
    return;
  }

  if (currencies.length > 0) {
    let data;

    try {
      const response = await axios.get(
        "https://v6.exchangerate-api.com/v6/a8f29586dab97953a4df8386/latest/USD"
      );

      data = response.data;
    } catch (err) {
      return;
    }

    if (data.result !== "success") {
      return;
    }

    const rates = data.conversion_rates;

    const promises = [];

    currencies.forEach((currency) => {
      const rate = rates[currency.code];

      if (rate) {
        promises.push(
          Currency.findByIdAndUpdate(currency._id, {
            $set: {
              exchangeRate: +rate.toFixed(2),
            },
          })
        );
      }
    });

    try {
      await Promise.all(promises);
    } catch (err) {
    }
  }
};


const getAllCategories = async () => {
 
  let categories;

  try {
    categories = await ProductCategory.aggregate([
      {
        $match: {
          parentId: {
            $exists: false,
          },
          isDeleted: false,
        },
      },
      {
        $sort: {
          order: 1,
        },
      },
      {
        $graphLookup: {
          from: "productcategories",
          startWith: "$_id",
          connectFromField: "_id",
          connectToField: "parentId",
          as: "subCategories",
          depthField: "level",
          restrictSearchWithMatch: {
            isDeleted: false,
          },
        },
      },
      {
        $unwind: {
          path: "$subCategories",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {
          "subCategories.level": -1,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          order: 1,
          subCategories: {
            _id: 1,
            name: 1,
            order: 1,
            level: 1,
            parentId: 1,
          },
        },
      },
      {
        $group: {
          _id: "$_id",
          name: {
            $first: "$name",
          },
          order: {
            $first: "$order",
          },
          subCategories: {
            $push: "$subCategories",
          },
        },
      },
      {
        $addFields: {
          subCategories: {
            $reduce: {
              input: "$subCategories",
              initialValue: {
                level: -1,
                presentChild: [],
                prevChild: [],
              },
              in: {
                $let: {
                  vars: {
                    prev: {
                      $cond: [
                        {
                          $eq: ["$$value.level", "$$this.level"],
                        },
                        "$$value.prevChild",
                        "$$value.presentChild",
                      ],
                    },
                    current: {
                      $cond: [
                        {
                          $eq: ["$$value.level", "$$this.level"],
                        },
                        "$$value.presentChild",
                        [],
                      ],
                    },
                  },
                  in: {
                    level: "$$this.level",
                    prevChild: "$$prev",
                    presentChild: {
                      $concatArrays: [
                        "$$current",
                        [
                          {
                            $mergeObjects: [
                              "$$this",
                              {
                                subCategories: {
                                  $filter: {
                                    input: "$$prev",
                                    as: "e",
                                    cond: {
                                      $eq: ["$$e.parentId", "$$this._id"],
                                    },
                                  },
                                },
                              },
                            ],
                          },
                        ],
                      ],
                    },
                  },
                },
              },
            },
          },
        },
      },
      {
        $addFields: {
          subCategories: "$subCategories.presentChild",
        },
      },
      {
        $sort: {
          order: 1,
        },
      },
    ]);
  } catch (err) {
    return [];
  }

  const categoriesArr = [];

  const categoryHelper = (categories, namesString) => {
    for (let i = 0; i < categories.length; i++) {
      const category = categories[i];
      let label;
      if (namesString) {
        label = `${namesString} ${category.name}`;
      } else {
        label = category.name;
      }
      categoriesArr.push({ value: category._id, label });
    
      if (category.subCategories.length > 0) {
        categoryHelper(category.subCategories, label + " >");
      }
    }
  };

  categoryHelper(categories, "");

  return categoriesArr;
};

const importFileDeleteHandler = async () => {
  const directoryPath = path.resolve(
    __dirname,
    "..",
    "uploads",
    "images",
    "product-files"
  );

  let allFiles;

  try {
    allFiles = await promiseFS.readdir(directoryPath);
  } catch (e) {
    return;
  }

  for (let i = 0; i < allFiles.length; i++) {
    let newPath = directoryPath + "/" + allFiles[i];

    const stats = fs.statSync(newPath);
    const mtime = stats.mtime;

    if (moment(mtime).isSameOrBefore(moment().subtract(24, "hours"))) {
      fs.unlink(newPath, (err) => {
        if (!err) {
        }
      });
    }
  }
};

const mediaDownloadHandler = async (media) => {
  const fileName =
    new Date().toISOString().replace(/:/g, "-") + "-" + path.basename(media);

  const localFilePath = path.resolve(
    __dirname,
    "..",
    "uploads",
    "images",
    "product",
    fileName
  );

  const options = {
    url: media,
    dest: localFilePath,
  };

  try {
    downloadResult = await imageDownloader.image(options);
  } catch (e) {
  }

  return fileName;
};

const syncProductLinks = async () => {
  let syncList;
  try {
    syncList = await ProductSync.find({
      isAdmin: true,
      isActive: true,
      isDeleted: false,
    }).lean();
  } catch (err) {
    return;
  }

  for (let sl = 0; sl < syncList.length; sl++) {
    const syncObj = syncList[sl];
    const newSyncedAt = moment(syncObj.lastSyncedAt).add(
      syncList.hours,
      "hours"
    );


    const isTime = moment().isAfter(moment(newSyncedAt));

    if (!isTime) {
      continue;
    }

    const { link, containers, mappedObj, fieldsToSync } = syncObj;

    const fileName = `${
      new Date().toISOString().replace(/:/g, "-") + "-"
    }-file.xml`;

    const directoryPath = path.resolve(
      __dirname,
      "..",
      "uploads",
      "images",
      "product-files",
      fileName
    );

    let localFile = fs.createWriteStream(directoryPath);
    const url = new URL(link);
    let client = http;

    client = url.protocol == "https:" ? https : client;

    client.get(link, function (response) {
      response.on("end", function () {
        fs.readFile(directoryPath, async function (err, data) {
          if (err) {
            return;
          }

          let json;

          try {
            json = parser.toJson(data);
          } catch (err) {
            return;
          }

          json = JSON.parse(json);

    

          let result = JSON.parse(JSON.stringify(json));

          containers.forEach((c) => {
            result = result?.[c];
          });

          if (!result || !Array.isArray(result)) {
            return;
          }

          let products = result;

          const keys = Object.keys(mappedObj);
          const mapKeys = {};

          products = products.map((product, index) => {
            const objToReturn = {
              id: index,
              errors: "",
            };

            keys.forEach((key) => {
              if (key !== "subCategoryId") {
                let obj = mappedObj[key];

                if (obj.value === "subCategoryId") {
                  obj.value = key;
                }

                mapKeys[obj.value] = key;
                objToReturn[obj.value] =
                  typeof product[key] === "object" && obj.value !== "media"
                    ? ""
                    : product[key];
              }
            });

            return objToReturn;
          });

          let barcodes = products.map((p) => p.barCode);

          let onlyCopyids = await Product.aggregate([
            {
              $match: {
                barCode: {
                  $in: barcodes,
                },
                isDeleted: false,
              },
            },
            {
              $project: {
                _id: 1,
                barCode: 1,
              },
            },
          ]);

          const barCodesAvailable = onlyCopyids.map((a) => a.barCode);

          products = products.map((p) => {
            if (barCodesAvailable.includes(p.barCode)) {
              p.isAlreadyAdded = true;
              p.addedId = onlyCopyids.find(
                (obj) => obj.barCode == p.barCode
              )._id;
              return p;
            }
            return p;
          });

          const digitsKeys = [
            "height",
            "weight",
            "width",
            "length",
            "buyingPrice",
          ];

          let isError = false;

          for (let i = 0; i < digitsKeys.length; i++) {
            if (!mapKeys[digitsKeys[i]]) {
              continue;
            }

            products.forEach((product) => {
              if (
                !product.isAlreadyAdded ||
                (product.isAlreadyAdded &&
                  fieldsToSync.includes(mapKeys[digitsKeys[i]]))
              ) {
                const value = product[digitsKeys[i]];

                if (!/^[0-9]{0,5}\.[0-9]{0,2}$|^[0-9]{0,5}$/.test(+value)) {
                  isError = true;
                }
              }
            });
          }

          if (isError) {
            return;
          }

          const existInDbArr = [
            {
              value: "masterCategoryId",
              model: ProductCategory,
            },
            {
              value: "unitId",
              model: Unit,
            },
            {
              value: "brandId",
              model: Brand,
            },
          ];


          for (let i = 0; i < existInDbArr.length; i++) {
            const existInDb = existInDbArr[i];

            if (!mapKeys[existInDb.value]) {
              continue;
            }

            const allData = {};

            products.forEach((product) => {
              if (
                !product.isAlreadyAdded ||
                (product.isAlreadyAdded &&
                  fieldsToSync.includes(mapKeys[existInDb.value]))
              ) {
                const value = product[existInDb.value];

                if (allData[value]) {
                  allData[value] = [...allData[value], product.id];
                } else {
                  allData[value] = [product.id];
                }
              }
            });

            const values = Object.keys(allData);

            for (let j = 0; j < values.length; j++) {
              const isExist = await existInDb.model
                .findOne({ name: values[j], isDeleted: false })
                .select("_id")
                .lean();

              if (isExist) {
                allData[values[j]].forEach((id) => {
                  const idx = products.findIndex((p) => p.id == id);
                  products[idx][existInDb.value] = isExist._id;
                });

                if (existInDb.value === "masterCategoryId") {
                }
              } else {
                let insertedId;

                try {
                  switch (existInDb.value) {
                    case "masterCategoryId":
                      {
                        const [sortData] = await ProductCategory.aggregate(
                          LOOKUP_ORDER({})
                        );

                        let nextOrder;

                        if (!sortData) {
                          nextOrder = 1;
                        } else {
                          nextOrder = sortData.order + 1;
                        }

                        const newProductCategory = new ProductCategory({
                          name: values[j],
                          order: nextOrder,
                        });

                        const promises = [newProductCategory.save()];

                        for (let i = 0; i < languages.length; i++) {
                          const code = languages[i].code;

                          let obj = new ProductCategoryDescriptions({
                            languageCode: code,
                            name: `${values[j]} ${code !== "en" ? code : ""}`,
                            productCategoryId: newProductCategory._id,
                          });

                          promises.push(obj.save());
                        }

                        await Promise.all(promises);

                        insertedId = newProductCategory._id;

                      }
                      break;
                    case "unitId":
                      {
                        const newUnit = new Unit({
                          name: values[j],
                        });

                        const promises = [await newUnit.save()];

                        for (let i = 0; i < languages.length; i++) {
                          const code = languages[i].code;

                          let obj = new MasterDescription({
                            languageCode: code,
                            name: `${values[j]} ${code !== "en" ? code : ""}`,
                            mainPage: newUnit._id,
                            key: "unit",
                          });

                          promises.push(obj.save());
                        }

                        await Promise.all(promises);

                        insertedId = newUnit._id;
                      }
                      break;
                    case "brandId":
                      {
                        const newBrand = new Brand({
                          name: values[j],
                        });

                        const promises = [await newBrand.save()];

                        for (let i = 0; i < languages.length; i++) {
                          const code = languages[i].code;

                          let obj = new MasterDescription({
                            languageCode: code,
                            name: `${values[j]} ${code !== "en" ? code : ""}`,
                            mainPage: newBrand._id,
                            key: "brand",
                          });

                          promises.push(obj.save());
                        }

                        await Promise.all(promises);

                        insertedId = newBrand._id;
                      }
                      break;
                    default: {
                    }
                  }
                } catch (err) {
                  return;
                }

                if (insertedId) {
                  allData[values[j]].forEach((id) => {
                    const idx = products.findIndex((p) => p.id == id);
                    products[idx][existInDb.value] = insertedId;
                  });
                }
              }
            }
          }

          let originalCategoryId = "masterCategoryId";

          if (keys.includes("subCategoryId")) {
            let subCategoryKeys = Object.keys(mappedObj.subCategoryId);

            if (subCategoryKeys.length > 0) {
              let arrChanged = subCategoryKeys.map((s) => ({
                key: s,
                value: mappedObj.subCategoryId[s].value,
              }));

              arrChanged = arrChanged.sort((a, b) => a.value - b.value);

              for (let i = 0; i < arrChanged.length; i++) {
                const key = arrChanged[i].key;
                originalCategoryId = key;

                for (let k = 0; k < products.length; k++) {
                  const product = products[k];

                  if (product.isAlreadyAdded) {
                    continue;
                  }

                  const value = product[key];

                  let parent;

                  if (i == 0) {
                    parent = product.masterCategoryId;
                  } else {
                    parent = product[arrChanged[i - 1].key];
                  }

                  const isExist = await ProductCategory.findOne({
                    name: value,
                    parentId: ObjectId(parent),
                    isDeleted: false,
                  })
                    .select("_id")
                    .lean();

                  if (isExist) {
                    product[key] = isExist._id;
                  } else {
                    const [sortData] = await ProductCategory.aggregate(
                      LOOKUP_ORDER({ parentId: ObjectId(parent) })
                    );

                    let nextOrder;

                    if (!sortData) {
                      nextOrder = 1;
                    } else {
                      nextOrder = sortData.order + 1;
                    }

                    const newProductCategory = new ProductCategory({
                      name: value,
                      order: nextOrder,
                      parentId: ObjectId(parent),
                    });

                    const promises = [newProductCategory.save()];

                    for (let i = 0; i < languages.length; i++) {
                      const code = languages[i].code;

                      let obj = new ProductCategoryDescriptions({
                        languageCode: code,
                        name: `${value} ${code !== "en" ? code : ""}`,
                        productCategoryId: newProductCategory._id,
                      });

                      promises.push(obj.save());
                    }

                    await Promise.all(promises);

                    product[key] = newProductCategory._id;
                  }
                }
              }
            }
          }

          for (let i = 0; i < products.length; i++) {
            let product = products[i];
            let id;

            if (product.isAlreadyAdded) {
              const newProductObj = {};
              id = product.addedId;

              fieldsToSync.forEach((field) => {
                if (product[field]) {
                  newProductObj[field] = product[field];
                }
              });

              product = newProductObj;
            }

            if (product.media) {
              if (!Array.isArray(product.media.img_item)) {
                let media = product.media.img_item;
                const mediaUrl = await mediaDownloadHandler(media);

                product.media = [
                  {
                    src: `uploads/images/product/${mediaUrl}`,
                    isImage: true,
                  },
                ];

                product.coverImage = `uploads/images/product/${mediaUrl}`;
              } else {
                let medias = product.media.img_item;
                const mediaUrls = [];
                for (let j = 0; j < medias.length; j++) {
                  const media = await mediaDownloadHandler(medias[j]);
                  mediaUrls.push(media);
                }

                product.media = mediaUrls.map((mediaUrl, idx) => ({
                  src: `uploads/images/product/${mediaUrl}`,
                  isImage: true,
                }));

                product.coverImage = product.media[0]?.src;
              }
            }

            if (id) {
              await Product.findByIdAndUpdate(id, {
                $set: product,
              });

              const keysThatNeedUpdate = [
                "name",
                "shortDescription",
                "longDescription",
              ];

              const metaKeysThatNeedUpdate = [
                "metaDataTitle",
                "metaDataTitle",
                "metaDataAuthor",
                "metaDataKeywords",
              ];

              const langObj = {};

              for (let j = 0; j < keysThatNeedUpdate.length; j++) {
                const key = keysThatNeedUpdate[j];
                if (product[key]) {
                  langObj[key] = product[key];
                }
              }

              for (let j = 0; j < metaKeysThatNeedUpdate.length; j++) {
                const key = metaKeysThatNeedUpdate[j];
                if (product[key]) {
                  langObj[`metaData.${key}`] = product[key];
                }
              }

              if (Object.keys(langObj).length > 0) {
                await ProductDescription.findOneAndUpdate(
                  {
                    productId: id,
                    languageCode: "en",
                  },
                  {
                    $set: langObj,
                  }
                );
              }
            } else {
              const newProduct = new Product({
                featureTitle: "Features",
                height: 0,
                weight: 0,
                width: 0,
                length: 0,
                ...product,
                categoryId: product[originalCategoryId],
                isPublished: false,
                isApproved: true,
              });

              await newProduct.save();

              const langPromise = [];

              const valueHandler = (code, key) => {
                return code == "en" ? product[key] ?? " " : " ";
              };

              for (let i = 0; i < languages.length; i++) {
                let code = languages[i].code;

                obj = new ProductDescription({
                  productId: newProduct._id,
                  languageCode: code,
                  name: product.name,
                  shortDescription: valueHandler(code, "shortDescription"),
                  longDescription: valueHandler(code, "longDescription"),
                  metaData: {
                    title: valueHandler(code, "metaDataTitle"),
                    description: valueHandler(code, "metaDataDescription"),
                    author: valueHandler(code, "metaDataAuthor"),
                    keywords: valueHandler(code, "metaDataKeywords"),
                  },
                });

                langPromise.push(obj.save());
              }

              await Promise.all(langPromise);
            }
          }

          const oldProductsCount = barCodesAvailable.length;
          const newProductsCount = products.length - barCodesAvailable.length;

          const newProductSyncHistory = new ProductSyncHistory({
            productSyncId: syncObj._id,
            oldProductsCount,
            newProductsCount,
            syncedAt: new Date(),
          });

          Promise.all([
            newProductSyncHistory.save(),
            ProductSync.findByIdAndUpdate(syncObj._id, {
              $set: {
                lastSyncedAt: new Date(),
              },
            }),
          ]);
        });
      });

      response.pipe(localFile);
    });
  }
};

const currentAndUSDCurrencyData = async (countryId) => {
  let currentCurrency, usdCurrency;

  try {
    currentCurrency = Country.aggregate([
      {
        $match: {
          $or: [{ _id: new ObjectId(countryId) }, { name: "Saudi Arabia" }],
        },
      },
      {
        $lookup: {
          from: "currencies",
          localField: "currency",
          foreignField: "_id",
          as: "currencyData",
        },
      },
      {
        $unwind: {
          path: "$currencyData",
        },
      },
      {
        $replaceRoot: {
          newRoot: "$currencyData",
        },
      },
    ]);

    usdCurrency = Currency.aggregate([
      {
        $match: {
          sign: "$",
        },
      },
      {
        $limit: 1,
      },
    ]);

    [[currentCurrency], [usdCurrency]] = await Promise.all([
      currentCurrency,
      usdCurrency,
    ]);
  } catch (err) {
    return {
      status: false,
    };
  }

  return {
    status: true,
    currentCurrency,
    usdCurrency,
  };
};

const countryNameFromLatLng = async (coordinates) => {
  if (!coordinates || !Array.isArray(coordinates)) {
    return null;
  }

  let res;

  try {
    res = await geocoder.reverse({
      lat: coordinates[1],
      lon: coordinates[0],
    });
  } catch (err) {
    return null;
  }

  if (res.length == 0) {
    return null;
  }

  return res[0].country || null;
};

const isParentCategoriesActive = async (parentId) => {
 

  let categories;

  try {
    [categories] = await ProductCategory.aggregate([
      {
        $match: {
          isDeleted: false,
          isActive: true,
          _id: new ObjectId(parentId),
        },
      },
      {
        $graphLookup: {
          from: "productcategories",
          startWith: "$parentId",
          connectFromField: "parentId",
          connectToField: "_id",
          as: "subCategories",
          depthField: "level",
          restrictSearchWithMatch: {
            isDeleted: false,
          },
        },
      },
      {
        $project: {
          _id: 1,
          isActive: 1,
          subCategories: {
            _id: 1,
            isActive: 1,
          },
        },
      },
    ]);
  } catch (err) {
    return false;
  }

  if (!categories) {
    return false;
  }

  for (let i = 0; i < categories.subCategories.length; i++) {
    if (!categories.subCategories[i].isActive) {
      return false;
    }
  }

  return true;
};

const getChildCategories = async (id) => {
  /*
    const getCategoriesHandler = async (id, ids) => {
      const categories = await ProductCategory.aggregate([
        {
          $match: {
            isDeleted: false,
            isActive: true,
            parentId: ObjectId(id),
          },
        },
      ]);

      for (let i = 0; i < categories.length; i++) {
        ids.push(categories[i]._id);
        await getCategoriesHandler(categories[i]._id, ids);
      }
    };

    const categories = await ProductCategory.aggregate([
      {
        $match: {
          isDeleted: false,
          isActive: true,
          parentId: ObjectId(id),
        },
      },
    ]);

    const ids = [];

    for (let i = 0; i < categories.length; i++) {
      ids.push(categories[i]._id);
      await getCategoriesHandler(categories[i]._id, ids);
    }

    return ids;
  */
  /*
    const getCategoriesHandler = (initialCategories, ids) => {
      for (let i = 0; i < initialCategories.length; i++) {
        ids.push(initialCategories[i]._id);
        getCategoriesHandler(initialCategories[i].subCategories, ids);
      }
    };

    const categories = await ProductCategory.aggregate([
      {
        $match: {
          isDeleted: false,
          isActive: true,
          parentId: new ObjectId(id),
        },
      },
      {
        $graphLookup: {
          from: "productcategories",
          startWith: "$_id",
          connectFromField: "_id",
          connectToField: "parentId",
          as: "subCategories",
          depthField: "level",
          restrictSearchWithMatch: {
            isDeleted: false,
            isActive: true,
          },
        },
      },
      {
        $unwind: {
          path: "$subCategories",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {
          "subCategories.level": -1,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          order: 1,
          subCategories: {
            _id: 1,
            name: 1,
            order: 1,
            level: 1,
            parentId: 1,
          },
        },
      },
      {
        $group: {
          _id: "$_id",
          name: {
            $first: "$name",
          },
          order: {
            $first: "$order",
          },
          subCategories: {
            $push: "$subCategories",
          },
        },
      },
      {
        $addFields: {
          subCategories: {
            $reduce: {
              input: "$subCategories",
              initialValue: {
                level: -1,
                presentChild: [],
                prevChild: [],
              },
              in: {
                $let: {
                  vars: {
                    prev: {
                      $cond: [
                        {
                          $eq: ["$$value.level", "$$this.level"],
                        },
                        "$$value.prevChild",
                        "$$value.presentChild",
                      ],
                    },
                    current: {
                      $cond: [
                        {
                          $eq: ["$$value.level", "$$this.level"],
                        },
                        "$$value.presentChild",
                        [],
                      ],
                    },
                  },
                  in: {
                    level: "$$this.level",
                    prevChild: "$$prev",
                    presentChild: {
                      $concatArrays: [
                        "$$current",
                        [
                          {
                            $mergeObjects: [
                              "$$this",
                              {
                                subCategories: {
                                  $filter: {
                                    input: "$$prev",
                                    as: "e",
                                    cond: {
                                      $eq: ["$$e.parentId", "$$this._id"],
                                    },
                                  },
                                },
                              },
                            ],
                          },
                        ],
                      ],
                    },
                  },
                },
              },
            },
          },
        },
      },
      {
        $addFields: {
          subCategories: "$subCategories.presentChild",
        },
      },
    ]);

    const ids = [];

    for (let i = 0; i < categories.length; i++) {
      ids.push(categories[i]._id);
      getCategoriesHandler(categories[i].subCategories, ids);
    }

    return ids;
  */

  const categories = await ProductCategory.aggregate([
    {
      $match: {
        isDeleted: false,
        isActive: true,
        parentId: new ObjectId(id),
      },
    },
    {
      $graphLookup: {
        from: "productcategories",
        startWith: "$_id",
        connectFromField: "_id",
        connectToField: "parentId",
        as: "subCategories",
        depthField: "level",
        restrictSearchWithMatch: {
          isDeleted: false,
          isActive: true,
        },
      },
    },
    {
      $project: {
        _id: 1,
        subCategories: {
          _id: 1,
        },
      },
    },
    {
      $unwind: {
        path: "$subCategories",
        preserveNullAndEmptyArrays: true,
      },
    },
  ]);

  const ids = new Set([]);

  for (let i = 0; i < categories.length; i++) {
    ids.add(categories[i]._id);
    categories[i].subCategories && ids.add(categories[i].subCategories._id);
  }

  return [...ids];
};

const getCurrencyDataByCode = async (code) => {
  let currency;

  try {
    [currency] = await Currency.aggregate([
      {
        $match: {
          code,
          isDeleted: false,
        },
      },
    ]);
  } catch (err) {
    return {
      status: false,
      message: "Something went wrong",
    };
  }

  if (!currency) {
    return {
      status: false,
      message: "No currency found",
    };
  }

  return {
    status: true,
    currency,
  };
};

const sendNotification = async ({
  templateName,
  data,
  actions,
  notificationTemplateName,
  notificationTemplateData, 
  mailData = {},
}) => {
  let user;

  try {
    if (data.role === "customer") {
      user = await Customer.findById(data.userId).lean();
      if (!data["USER_NAME"] && actions.find((a) => a == "USER_NAME")) {
        data["USER_NAME"] = `${user.firstName} ${user.lastName}`;
      }

      if (!data.to) {
        data.to = user.email;
      }
    } else if (data.role === "vendor") {
      user = await Vendor.findById(data.userId).lean();
      if (!data["USER_NAME"] && actions.find((a) => a == "USER_NAME")) {
        data["USER_NAME"] = user.businessName;
      }
      if (!data.to) {
        data.to = user.businessEmail;
      }
    } else if (data.role == "admin") {
    } else {
    }


    let emailTemplate = await EmailTemplate.findOne({ name: templateName });

    if (false && emailTemplate) {
      let message = emailTemplate.body;

      for (let i = 0; i < actions.length; i++) {
        message = message.replace(`{${actions[i]}}`, data[actions[i]]);
      }

      const subject = emailTemplate.subject;

      await emailSendInLoop(null, data.to, subject, message, mailData);
    }

    if (notificationTemplateName) {
      let template = await NotificationTemplate.findOne({
        name: notificationTemplateName,
      });

      if (template) {
        const subject = template.subject;

        let message = template.body;

        for (let i = 0; i < actions.length; i++) {
          message = message.replace(`{${actions[i]}}`, data[actions[i]]);
        }

        await sendTextNotification({
          userId: data.userId,
          text: message,
          subject,
          ...notificationTemplateData,
        });
      }
    }
  } catch (err) {
    return false;
  }
};

const sendTextNotification = async (data) => {
  const newNotification = new Notification(data);

  const { userId, subject, text, actionId } = data;

  let [devices] = await Promise.all([
    DeviceId.find({ userId: ObjectId(userId) }).lean(),
    newNotification.save(),
  ]);



  for (let i = 0; i < devices.length; i++) {
    const device = devices[i];

    pushNotificationHelper({
      to: device.deviceId,
      device: device.type,
      collapse_key: data.actionFor,
      notification: { title: subject, body: text },
      data: {
        id: actionId,
      },
      _id: device._id,
    });
  }
};

const allStatusObj = {
  placed: "Order Placed",
  confirmed: "Order Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  return_requested: "Return Requested",
  return_accepted: "Return Accepted",
  return_rejected: "Return Rejected",
  out_for_pickup: "Out For Pickup",
  return_completed: "Return Completed",
  cancelled: "Cancelled",
};

const orderStatuses = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  null,
  "return_requested",
  "return_accepted",
  "out_for_pickup",
  "return_completed",
];

const activeStatusMap = new Map([

  ["placed", "Order Placed"],
  ["packed", "Packed"],
  ["shipped", "Shipped"],
  ["out_for_delivery", "Out for delivery"],
  ["delivered", "Delivered"],
]);

const returnStatusMap = new Map([
  ["return_requested", "Return Requested"],
  ["out_for_pickup", "Out For Pickup"],
  ["return_completed", "Return Completed"],
]);

const orderStatusNotificationHandler = async (
  itemId,
  type,
  customerId,
  vendorId,
  reason
) => {
  let emailContent = OrderItem.aggregate([
    {
      $match: {
        _id: new ObjectId(itemId),
      },
    },
    {
      $lookup: {
        from: "orders",
        let: {
          id: "$orderId",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$$id", "$_id"],
              },
            },
          },
        ],
        as: "orderData",
      },
    },
    {
      $lookup: {
        from: "vendorproducts",
        let: {
          id: "$itemId",
          itemSubType: "$itemSubType",
          quantity: "$quantity",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", "$$id"],
              },
              $and: [
                {
                  $expr: {
                    $eq: ["main", "$$itemSubType"],
                  },
                },
              ],
            },
          },
          {
            $lookup: {
              from: "products",
              let: {
                id: "$productId",
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$_id", "$$id"],
                    },
                  },
                },
                {
                  $project: {
                    coverImage: 1,
                    categoryId: 1,
                  },
                },
              ],
              as: "productData",
            },
          },
          {
            $lookup: {
              from: "productdescriptions",
              let: {
                id: "$productId",
              },
              pipeline: [
                {
                  $match: {
                    $and: [
                      {
                        $expr: {
                          $eq: ["$productId", "$$id"],
                        },
                        languageCode: "en",
                      },
                    ],
                  },
                },
                {
                  $project: {
                    _id: 0,
                    name: 1,
                    slug: 1,
                    shortDescription: 1,
                  },
                },
              ],
              as: "langData",
            },
          },
          {
            $lookup: {
              from: "vendors",
              let: {
                id: "$vendorId",
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$_id", "$$id"],
                    },
                  },
                },
                {
                  $project: {
                    _id: 0,
                    businessName: 1,
                  },
                },
              ],
              as: "vendorData",
            },
          },
          {
            $unwind: {
              path: "$productData",
            },
          },
          {
            $unwind: {
              path: "$langData",
            },
          },
          {
            $unwind: {
              path: "$vendorData",
            },
          },
          {
            $project: {
              _id: "$productData._id",
              idForCart: "$_id",
              typeForCart: "main",
              vendorId: 1,
              media: "$productData.coverImage",
              name: "$langData.name",
              slug: "$langData.slug",
              vendorName: "$vendorData.businessName",
              categoryId: "$productData.categoryId",
              shortDescription: "$langData.shortDescription",
            },
          },
        ],
        as: "vendorProduct",
      },
    },
    {
      $lookup: {
        from: "vendorproductvariants",
        let: {
          id: "$itemId",
          itemSubType: "$itemSubType",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", "$$id"],
              },
              $and: [
                {
                  $expr: {
                    $eq: ["variant", "$$itemSubType"],
                  },
                },
              ],
            },
          },
          {
            $lookup: {
              from: "products",
              let: {
                id: "$mainProductId",
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$_id", "$$id"],
                    },
                  },
                },
                {
                  $project: {
                    coverImage: 1,
                    categoryId: 1,
                  },
                },
              ],
              as: "productData",
            },
          },
          {
            $lookup: {
              from: "vendors",
              let: {
                id: "$vendorId",
              },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$_id", "$$id"],
                    },
                  },
                },
                {
                  $project: {
                    _id: 0,
                    businessName: 1,
                  },
                },
              ],
              as: "vendorData",
            },
          },
          {
            $unwind: {
              path: "$productData",
            },
          },
          {
            $unwind: {
              path: "$vendorData",
            },
          },
          {
            $lookup: {
              from: "productvariants",
              let: {
                id: "$mainProductId",
                productVariantId: "$productVariantId",
              },
              pipeline: [
                {
                  $match: {
                    $and: [
                      {
                        $expr: {
                          $eq: ["$mainProductId", "$$id"],
                        },
                      },
                      {
                        $expr: {
                          $eq: ["$_id", "$$productVariantId"],
                        },
                      },
                    ],
                  },
                },
                {
                  $lookup: {
                    from: "productvariantdescriptions",
                    let: {
                      productVariantId: "$_id",
                    },
                    pipeline: [
                      {
                        $match: {
                          $and: [
                            {
                              $expr: {
                                $eq: [
                                  "$productVariantId",
                                  "$$productVariantId",
                                ],
                              },
                              languageCode: "en",
                            },
                          ],
                        },
                      },
                      {
                        $project: {
                          name: 1,
                          slug: 1,
                          shortDescription: 1,
                        },
                      },
                    ],
                    as: "langData",
                  },
                },
                {
                  $unwind: {
                    path: "$langData",
                  },
                },
              ],
              as: "variantData",
            },
          },
          {
            $unwind: {
              path: "$variantData",
            },
          },
          {
            $project: {
              _id: "$productData._id",
              idForCart: "$_id",
              typeForCart: "variant",
              vendorId: 1,
              media: "$productData.coverImage",
              name: "$langData.name",
              slug: "$langData.slug",
              vendorName: "$vendorData.businessName",
              firstVariantName: "$variantData.firstVariantName",
              secondVariantName: "$variantData.secondVariantName",
              firstSubVariantName: "$variantData.firstSubVariantName",
              secondSubVariantName: "$variantData.secondSubVariantName",
              slug: "$variantData.langData.slug",
              name: "$variantData.langData.name",
              categoryId: "$productData.categoryId",
              shortDescription: "$langData.shortDescription",
            },
          },
        ],
        as: "vendorProductVariant",
      },
    },
    {
      $addFields: {
        product: {
          $concatArrays: ["$vendorProduct", "$vendorProductVariant"],
        },
      },
    },
    {
      $addFields: {
        product: {
          $arrayElemAt: ["$product", 0],
        },
        orderData: {
          $arrayElemAt: ["$orderData", 0],
        },
      },
    },
    {
      $project: {
        _id: 0,
        ORDER_NUMBER: "$orderData.customId",
        ORDER_DATE: "$orderData.createdAt",
        CUSTOMER_NAME: "$orderData.address.name",
        CUSTOMER_PHONE_NUMBER: "$orderData.address.contact",
        CUSTOMER_HOUSE_NO: "$orderData.address.houseNo",
        CUSTOMER_ADDRESS: "$orderData.address.street",
        CUSTOMER_LANDMARK: "$orderData.address.landmark",
        CUSTOMER_ADDRESS_POSTAL_CODE: "$orderData.address.pinCode",
        PRODUCT_NAME: "$product.name",
        PRODUCT_QUANTITY: "$product.quantity",
        VENDOR_NAME: "$product.vendorName",
      },
    },
  ]);

  let adminSetting = Setting.findOne({ key: "Site.orderEmail" }).lean();

  [[emailContent], adminSetting] = await Promise.all([
    emailContent,
    adminSetting,
  ]);

  const emailSendData = [];

  switch (type) {
    case "packed": {
      emailSendData.push({
        template: "Order Packed (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: [],
        notificationTemplateName: "Order Packed (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "shipped": {
      emailSendData.push({
        template: "Order Shipped (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: [],
        notificationTemplateName: "Order Shipped (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "out_for_delivery": {
      emailSendData.push({
        template: "Order Out For Delivery (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: [],
        notificationTemplateName: "Order Out For Delivery (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "delivered": {
      emailSendData.push({
        template: "Order Delivered (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: [],
        notificationTemplateName: "Order Delivered (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "return_requested": {
      emailSendData.push({
        template: "Order Return Requested (Email to Vendor)",
        role: "vendor",
        toUserId: vendorId,
        extraActions: ["REASON"],
        notificationTemplateName: "Order Return Requested (Vendor)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "return_accepted": {
      emailSendData.push({
        template: "Order Return Accepted (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: [],
        notificationTemplateName: "Order Return Accepted (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "return_rejected": {
      emailSendData.push({
        template: "Order Return Rejected (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: ["REASON"],
        notificationTemplateName: "Order Return Rejected (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "out_for_pickup": {
      emailSendData.push({
        template: "Order Return Out For Pickup (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: [],
        notificationTemplateName: "Order Return Out For Pickup (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "return_completed": {
      emailSendData.push({
        template: "Order Return Completed (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: [],
        notificationTemplateName: "Order Return Completed (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      emailSendData.push({
        template: "Order Return Completed (Email to Vendor)",
        role: "vendor",
        toUserId: vendorId,
        extraActions: [],
        notificationTemplateName: "Order Return Completed (Vendor)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      break;
    }
    case "cancelled": {
      emailSendData.push({
        template: "Order Cancelled (Email to Customer)",
        role: "customer",
        toUserId: customerId,
        extraActions: ["REASON"],
        notificationTemplateName: "Order Cancelled (Customer)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      emailSendData.push({
        template: "Order Cancelled (Email to Vendor)",
        role: "vendor",
        toUserId: vendorId,
        extraActions: ["REASON"],
        notificationTemplateName: "Order Cancelled (Vendor)",
        notificationTemplateData: {
          ctaType: "link",
          actionFor: "order",
          actionId: itemId,
          purpose: "other",
          extras: {},
        },
      });
      emailSendData.push({
        template: "Order Cancelled (Email to Admin)",
        role: "admin",
        to: adminSetting.value,
        extraActions: ["REASON"],
      });
    }
  }

  for (let i = 0; i < emailSendData.length; i++) {
    const emailSendObj = emailSendData[i];

    await sendNotification({
      templateName: emailSendObj.template,
      data: {
        role: emailSendObj.role,
        REASON: reason,
        userId: emailSendObj.toUserId,
        to: emailSendObj.to,
        ...emailContent,
      },
      actions: [
        "USER_NAME",
        "ORDER_NUMBER",
        "ORDER_DATE",
        "CUSTOMER_NAME",
        "CUSTOMER_PHONE_NUMBER",
        "CUSTOMER_HOUSE_NO",
        "CUSTOMER_ADDRESS",
        "CUSTOMER_LANDMARK",
        "CUSTOMER_ADDRESS_POSTAL_CODE",
        "PRODUCT_NAME",
        "PRODUCT_QUANTITY",
        "VENDOR_NAME",
        ...emailSendObj.extraActions,
      ],
      notificationTemplateName: emailSendObj.notificationTemplateName,
      notificationTemplateData: emailSendObj.notificationTemplateData,
    });
  }
};


const removeFile = (filePath) => {
  fs.unlink(filePath, (err) => {
    if (err) {
      return;
    }
    return;
  });
};

const pushNotificationHelper = ({
  to,
  device,
  collapse_key,
  notification,
  data,
  _id,
}) => {
  const fcm = new FCM(FCM_SERVER_KEY);

  const iOSfields = {
    content_available: true,
    mutable_content: true,
  };

  let message = {
    to,
    collapse_key,
    notification,
    data,
  };

  if (device == "iOS") {
    message = { ...message, ...iOSfields };
  }

  fcm.send(message, function (err, response) {
    if (err) {
    } else {
    }
  });
};

const userCartCounter = async (userId) => {
  let cartTotal = 0;

  try {
    cartTotal = await Cart.countDocuments({ customerId: userId });
  } catch (err) {}

  return cartTotal;
};

const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000);
};

const groupByFirstWord = (data) => {
  const groupedData = {};

  data.forEach((item) => {
    const key = item.key.split(".")[0]; 
    if (!groupedData[key]) {
      groupedData[key] = [];
    }
    groupedData[key].push(item);
  });

  return groupedData;
};

function generateReferralCode(name) {
  const generateRandomNumbers = (length) => {
    let result = "";
    for (let i = 0; i < length; i++) {
      result += Math.floor(Math.random() * 10);
    }
    return result;
  };

  const nameWords = name.trim().split(/\s+/);

  const firstTwoWords = nameWords.slice(0, 2).join("");

  const randomNumberSequence = generateRandomNumbers(8);

  const referralCode = firstTwoWords + randomNumberSequence;

  return referralCode;
}

function generateUniqueSlug(baseSlug, existingSlugs) {
  let slug = baseSlug;
  let count = 1;

  while (existingSlugs.includes(slug)) {
    const match = slug.match(/_(\d+)$/);
    if (match) {
      const num = parseInt(match[1]);
      slug = slug.replace(/_\d+$/, `_${num + 1}`);
    } else {
      slug = `${slug}_${count}`;
    }
    count++;
  }

  return slug;
}

function generateRandomId() {
  const randomNumber = Math.floor(Math.random() * 900000) + 100000;
  return `#${randomNumber}`;
}

async function getJobEmailTemplate(name, findJob, find_job) {
  let emailTemplate;
  let job_alert_provider_template;

  try {
    emailTemplate = await EmailTemplate.findOne({
      name,
    });
  } catch (err) {
    const error = new HttpError(
      req,
      new Error().stack.split("at ")[1].trim(),
      "Something went wrong #b",
      500
    );
    return false;
  }

  let job_alert_message = emailTemplate.body;

  job_alert_message = job_alert_message.replace(
    /\{JOB_Number\}/g,
    findJob[0]?.job_id
  );
  job_alert_message = job_alert_message.replace(
    /\{PROVIDER_EMAIL\}/g,
    find_job.award_provider.email
  );
  job_alert_message = job_alert_message.replace(
    /\{PROVIDER_NAME\}/g,
    find_job.award_provider.firstName + " " + find_job.award_provider.lastName
  );
  job_alert_message = job_alert_message.replace(
    /\{CUSTOMER_NAME\}/g,
    findJob[0]?.user[0]?.firstName + " " + findJob[0].user[0]?.lastName
  );
  job_alert_message = job_alert_message.replace(
    /\{CUSTOMER_EMAIL\}/g,
    findJob[0]?.user[0]?.email
  );

  job_alert_message = job_alert_message.replace(
    /\{TITLE\}/g,
    findJob[0]?.title
  );
  job_alert_message = job_alert_message.replace(
    /\{STREET_NAME\}/g,
    findJob[0]?.street_name
  );
 
  if (
    findJob[0]?.subcategorycontent.length &&
    findJob[0]?.subcategorycontent[0]?.name
  ) {
    job_alert_message = job_alert_message.replace(
      /\{SUBCATEGORY\}/g,
      findJob[0]?.subcategorycontent[0]?.name
    );
  }
  if (
    findJob[0]?.categoryContent?.length &&
    findJob[0]?.categoryContent[0]?.name
  ) {
    job_alert_message = job_alert_message.replace(
      /\{CATEGORY\}/g,
      findJob[0]?.categoryContent[0]?.name
    );
  }
  job_alert_message = job_alert_message.replace(
    /\{JOB_QUOTE\}/g,
    findJob[0]?.job_quote
  );
  job_alert_message = job_alert_message.replace(
    /\{TIME\}/g,
    findJob[0]?.time
      ? findJob[0]?.time?.days + "days"
      : findJob[0]?.time?.minutes
      ? findJob[0]?.time?.minutes + "minutes"
      : findJob[0]?.time?.hours
      ? findJob[0]?.time?.hours + "hours"
      : ""
  );
  job_alert_message = job_alert_message.replace(
    /\{JOB_LOCATION\}/g,
    findJob[0]?.job_location
  );
  job_alert_message = job_alert_message.replace(
    /\{COUNTRY\}/g,
    findJob[0]?.country
  );
  job_alert_message = job_alert_message.replace(/\{CITY\}/g, findJob[0]?.city);
  job_alert_message = job_alert_message.replace(
    /\{POSTAL_CODE\}/g,
    findJob[0]?.postal_code
  );
  job_alert_message = job_alert_message.replace(
    /\{DESCRIPTION\}/g,
    findJob[0]?.description
  );
  job_alert_message = job_alert_message.replace(
    /\{BUDGET\}/g,
    findJob[0]?.budget
  );
  job_alert_message = decodeEntities(job_alert_message);
  let job_alert_subject = emailTemplate.subject;
  return {
    subject: job_alert_subject,
    message: job_alert_message,
  };
}

const createPointHistory = async (
  user_id,
  xp_point_id,
  point,
  referred_user
) => {
  const create_history = await PointHistory.create({
    user_id,
    xp_point_id,
    point,
    referred_user,
  });
  if (create_history) {
    return true;
  } else {
    return false;
  }
};
const generateCustomInvoiceId = (length = 8) => {
  const prefix = "INV";
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomPart = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    randomPart += characters[randomIndex];
  }

  return `${prefix}-${randomPart}`;
};

const addCard = async (user_id, stripe_token) => {
  let userData = await User.findOne({ _id: user_id });
  let response1;

  try {
    if (
      userData?.stripe_customer_id !== null &&
      userData?.stripe_customer_id !== "" &&
      userData?.stripe_customer_id !== undefined
    ) {
      response1 = await stripe.customers.createSource(
        userData.stripe_customer_id,
        {
          source: stripe_token,
        }
      );
    } else {
      const customer = await stripe.customers.create({
        source: stripe_token,
        email: userData.email,
        name: userData.first_name,
      });


      userData.stripe_customer_id = customer.id;
      await userData.save();
    }

    return {
      status: true,
      message: "Card has been saved successfully.",
      data: response1,
    };
  } catch (error) {
    return { status: false, message: error.message };
  }
};

const getAllCards = async (user_id) => {
  let userData = await User.findOne({ _id: user_id });

  if (
    userData.stripe_customer_id === null ||
    userData.stripe_customer_id === ""
  ) {
    return { allSources: [], defaultCard: 0 };
  }

  try {
    let customer = await stripe.customers.retrieve(userData.stripe_customer_id);
    let defaultCard = customer.default_source ? customer.default_source : 0;
    let allSources = await stripe.customers.listSources(
      userData.stripe_customer_id,
      { object: "card" }
    );
    return { allSources: allSources.data, defaultCard: defaultCard };
  } catch (error) {
    console.error("Error retrieving customer details:", error);
    return { allSources: [], defaultCard: 0 };
  }
};

const createStripCharge = async (
  amount_to_be_charge,
  stripe_customerId,
  card_id
) => {
  try {
    // var paidamt = Number(amount_to_be_charge) * 100;
    const paidamt = Math.round(Number(amount_to_be_charge) * 100);

    let response = await stripe.charges.create({
      amount: paidamt,
      currency: "aed",
      source: card_id,
      customer: stripe_customerId,
    });

    return response;
  } catch (error) {
    console.log(error)
    return null;
  }
};

const createStripRefund = async (amount, charge_id) => {
  try {
    var paidamt = Number(amount) * 100;

    let response = await stripe.refunds.create({
      amount: paidamt,
      charge: charge_id,
    });

    return response;
  } catch (error) {
    return null;
  }
};

async function createBankAccountToken(
  country,
  currency,
  routing_number,
  account_number,
  account_holder_name,
  account_holder_type
) {
  const url = `${process.env.PAYMENT_GATEWAY_API_BASEURL}/v1/tokens`;

  const secretKey = process.env.STRIPE_SECRET_KEY;


  const data = new URLSearchParams();
  data.append("bank_account[country]", country);
  data.append("bank_account[currency]", currency);
  data.append("bank_account[routing_number]", routing_number);
  data.append("bank_account[account_number]", account_number);
  data.append("bank_account[account_holder_name]", account_holder_name);
  data.append("bank_account[account_holder_type]", account_holder_type);

  const headers = {
    Authorization: `Bearer ${secretKey}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };


  try {
    const response = await axios.post(url, data, { headers });
    return response.data;
  } catch (error) {
    if (error.response) {
      const stripeError = error.response.data;
      console.error("Stripe API Error:", stripeError);
      throw new Error(
        `Stripe Error: ${stripeError["error"]?.message || "Unknown error"}`
      );
    } else {
      console.error("Network or other error:", error.message);
      throw new Error(`Network Error: ${error.message || "Unknown error"}`);
    }
  }
}

async function createStripeAccount(email, userDetails) {
  try {
    const account = await stripe.accounts.create({
      type: "express",
      country: "AE",
      email: email,
      capabilities: {
        transfers: { requested: true },
      },
    });

    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `${process.env.BACKEND_URL}/reauth`,
      return_url: `${process.env.BACKEND_URL}/user/stripe/account/success?accountId=${account.id}&id=${userDetails._id}`,
      type: "account_onboarding",
    });

    return accountLink;
  } catch (error) {
  }
}

async function stripAccountRetrive(accountId) {
  try {
    const account = await stripe.accounts.retrieve(accountId);

    if (account?.capabilities?.transfers != "active") {
      return false;
    }
    return account;
  } catch (error) {
    console;
  }
}

async function stripePayout(accountId, amount) {
  try {
    const payout = await stripe.payouts.create(
      {
        amount: amount, 
        currency: "AED",
      },
      {
        stripeAccount: accountId, 
      }
    );

    return payout;
  } catch (error) {
  }
}

function addTimeToDate(days, hours, minutes) {
  let currentDate = new Date();

  currentDate.setDate(currentDate.getDate() + days);
  currentDate.setHours(currentDate.getHours() + hours);
  currentDate.setMinutes(currentDate.getMinutes() + minutes);

  return currentDate;
}
module.exports = {
  generateRandomId,
  stripePayout,
  createStripeAccount,
  stripAccountRetrive,
  generateOTP,
  addCard,
  createBankAccountToken,
  createStripRefund,
  getAllCards,
  createStripCharge,
  emailSendNew,
  generateReferralCode,
  generateUniqueSlug,
  emailSend,
  decodeEntities,
  reduxSettingData,
  fileUpload,
  MONGODB_URI,
  checkExistEmailOrContact,
  ErrorMessageHandler,
  emailSendInLoop,
  translateHelper,
  HttpErrorResponse,
  parseIp,
  languages,
  newTokenHandler,
  findKeyPath,
  arrayMoveMutable,
  currencyExchangeRateHandler,
  getAllCategories,
  importFileDeleteHandler,
  mediaDownloadHandler,
  syncProductLinks,
  currentAndUSDCurrencyData,
  countryNameFromLatLng,
  isParentCategoriesActive,
  getChildCategories,
  getCurrencyDataByCode,
  sendNotification,

  orderStatusNotificationHandler,

  pushNotificationHelper,
  userCartCounter,
  groupByFirstWord,
  getJobEmailTemplate,
  createPointHistory,
  generateCustomInvoiceId,
  addTimeToDate,
  emailSignupSend
};
