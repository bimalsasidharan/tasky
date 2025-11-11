const Homepage = require("../../models/home/home");
const Testimonials = require("../../models/testimonials");
const Category = require("../../models/home/category");
const Subcategory = require("../../models/home/subcategory");
const {
  sendErrorResponse,
  sendSuccessResponse,
} = require("../../utils/ResponseHelper");
const Language = require("../../models/language");

const Footer = require("../../models/footer");

exports.createOrUpdateHomeIntroduction = async (req, res) => {
  try {
    const { title, description, language_Id } = req.body;
    let image1, image2, image3;

    if (req.files["image1"] && req.files["image1"].length) {
      image1 = req.files["image1"][0].path;
    }
    if (req.files["image2"] && req.files["image2"].length) {
      image2 = req.files["image2"][0].path;
    }
    if (req.files["image3"] && req.files["image3"].length) {
      image3 = req.files["image3"][0].path;
    }

    const hompage = await Homepage.findOne();
    if (image1?.length) {
      hompage.home_introduction.image1 = image1;
    }
    if (image2?.length) {
      hompage.home_introduction.image2 = image2;
    }
    if (image3?.length) {
      hompage.home_introduction.image3 = image3;
    }

    if (hompage) {
      hompage.home_introduction.content.map((it, i) => {
       
        if (it?.language_Id.toString() == language_Id.toString()) {
          hompage.home_introduction.content[i] = {
            title,
            description,
            language_Id,
          };
        }
      });
      await hompage.save();
    } else {
      await Homepage.create({
        home_introduction: {
          image1,
          image2,
          image3,
          content: [
            {
              title,
              description,
              language_Id,
            },
          ],
        },
      });
    }

    const data = await Homepage.find();

    sendSuccessResponse(
      res,
      data,
      "Home introduction created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getHomePage = async (req, res) => {
  try {
    const data = await Homepage.find();
    sendSuccessResponse(res, data, "da");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};


exports.createOrUpdateWhychooseSection = async (req, res) => {
  try {
    let { payload, index } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    payload = JSON.parse(payload);
    let image = req.file && req.file.path;
    let homepage = await Homepage.findOne({});
    if (homepage) {
      const filtdata = homepage.whyChooseSection.filter((it, i) => {
      
        if (it.language_Id == payload[i]?.language_Id) {
          homepage.whyChooseSection[i].options[index] = {
            name: payload[i]?.name,
            description: payload[i]?.description,
            image: image
              ? image
              : homepage.whyChooseSection[i].options[index].image,
          };

          return it;
        }
      });

    } else {
  
    }

    await homepage.save();
    const data = await Homepage.find();
    sendSuccessResponse(
      res,
      data,
      "Why choose section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.updateWhychooseHeadingAndDescription = async (req, res) => {
  try {
    const { payload } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    let homepage = await Homepage.findOne({});
    if (homepage) {
      const filtdata = homepage.whyChooseSection.filter((it, i) => {
        if (it.language_Id == payload[i]?.language_Id) {
          homepage.whyChooseSection[i].title = payload[i].title;
          homepage.whyChooseSection[i].description = payload[i].description;

          return it;
        }
      });

    } else {
   
    }

    await homepage.save();
    const data = await Homepage.find();
    sendSuccessResponse(
      res,
      data,
      "Why choose section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};


exports.updatehowDoesworkHeadingAndDescription = async (req, res) => {
  try {
    const { payload } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    let homepage = await Homepage.findOne({});
    if (homepage) {
      const filtdata = homepage.howDoes_itwork.filter((it, i) => {
        if (it.language_Id == payload[i]?.language_Id) {
          homepage.howDoes_itwork[i].title = payload[i].title;
          homepage.howDoes_itwork[i].description = payload[i].description;

        }
      });

    } else {
    
    }

    await homepage.save();
    const data = await Homepage.find();
    sendSuccessResponse(
      res,
      data,
      "Why choose section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};



exports.createOrUpdateHowdoesItwork = async (req, res) => {
  try {
    let { payload, index } = req.body;
    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }

    let homepage = await Homepage.findOne({});
    if (homepage) {
      const filtdata = homepage.whyChooseSection.filter((it, i) => {
        
        if (it.language_Id == payload[i]?.language_Id) {
          homepage.howDoes_itwork[i].work[index] = {
            worktitle: payload[i]?.worktitle,
            description: payload[i]?.description,
          };

          return it;
        }
      });

    } else {
    
    }

    await homepage.save();
    const data = await Homepage.find();
    sendSuccessResponse(
      res,
      data,
      "Why choose section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.createOrUpdateReferEarn = async (req, res) => {
  try {
    const { payload } = req.body;
    let image = req.file && req.file.path;

    const hompage = await Homepage.findOne({});
    if (image) {
      hompage.referEarn.image = image;
    }

    if (hompage) {
      (hompage.referEarn.content = JSON.parse(payload)), await hompage.save();
    } else {
      await Homepage.create({
        referEarn: {
          image,
          content: JSON.parse(payload),
        },
      });
    }

    const data = await Homepage.find();
    sendSuccessResponse(
      res,
      data,
      "Refer Earn section created or updated successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.createOrUpdateOurclients = async (req, res) => {
  try {
    const { payload } = req.body;
    let homepage = await Homepage.findOne({});
    if (homepage) {
      homepage.ourClientSection = payload;
      await homepage.save();
    } else {
      await Homepage.create({
        ourClientSection: payload,
      });
    }

    const data = await Homepage.find();
    sendSuccessResponse(res, data, "updated successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.createhomedata = async (req, res) => {
  try {
    const {
      home_introduction,
      whyChooseSection,
      howDoes_itwork,
      referEarn,
      ourClientSection,
    } = req.body;

    const newHomepage = new Homepage({
      home_introduction,
      whyChooseSection,
      howDoes_itwork,
      referEarn,
      ourClientSection,
    });

    const savedHomepage = await newHomepage.save();

    res.status(201).json(savedHomepage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
};

exports.getOneWhychoosedata = async (req, res) => {
  try {
    const { homepage_id, index } = req.body;

    let homepage = await Homepage.findOne({});
    if (homepage) {
      const filtdata = homepage.howDoes_itwork.filter((it, i) => {
        if (it.language_Id == language_Id) {
          homepage.howDoes_itwork[i].work[index] = {
            worktitle,
            description,
          };
          return it;
        }
      });

    } else {
  
    }
    await homepage.save();
    sendSuccessResponse(res, {}, "updated successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getDynamicData = async (req, res) => {
  try {
    let homepage = await Homepage.findOne({});
    const category = await Category.find({ isActive: true });
    const subcategory = await Subcategory.find({
      isActive: true,
      isPopular: true,
    });
    const testimonial = await Testimonials.find({ is_active: true });
    const footerText = await Footer.findOne();

    sendSuccessResponse(
      res,
      { data: { homepage, testimonial, subcategory, category, footerText } },
      "dat fetch successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.getDynamicFrontData = async (req, res) => {
  try {
    let { language } = req.query;
    const findlanguage = await Language.findOne({ code: language });

    let home = await Homepage.findOne({});
    let home_introduction = {
      image1: home.home_introduction.image1,
      image2: home.home_introduction.image2,
      image3: home.home_introduction.image3,
      content: home.home_introduction?.content?.find(
        (item) => item.language_Id.toString() === findlanguage._id.toString()
      ),
    };

    let referEarn = {
      image: home.referEarn.image,
      imageUrl: home.referEarn.image,
      content: home.referEarn?.content?.find(
        (item) => item.language_Id === language
      ),
    };

    let whyChooseSection = home.whyChooseSection?.find(
      (item) => item.language_Id === language
    );

    let howDoes_itwork = home.howDoes_itwork?.find(
      (item) => item.language_Id === language
    );

    let popular_service_head = home.popular_service_head?.find(
      (it) => it.language_Id === language
    );

    let service_head = home.service_head?.find(
      (it) => it.language_Id === language
    );

    let ourClientSection = home.ourClientSection;
    const feature_service = home.feature_service?.find(
      (it) => it.language_Id === language
    );
    const testimonialdata = await Testimonials.find({ is_active: true });
    let testimonial = testimonialdata?.map((it) => {
      return {
        _id: it?._id,
        name: it?.content.find((val) => val.language_Id === language)?.name,
        rating: it?.content.find((val) => val.language_Id === language)?.rating,
        image: it?.image,
        isActive: it?.is_active,
        description: it?.content.find((val) => val.language_Id === language)
          ?.description,
      };
    });
    const categorydata = await Category.find({ isActive: true }).sort({
      order: 1,
    });
    let category = categorydata?.map((it) => {
      return {
        _id: it?._id,
        name: it?.content.find((val) => val.language_Id === language)?.name,
        image: it?.image,
        slug: it?.content.find((val) => val.language_Id === language).slug,
      };
    });
    const subcategorydata = await Subcategory.find({
      isActive: true,
      isPopular: true,
    }).populate("category_id");

    let subcategory = subcategorydata?.map((it) => {
      return {
        _id: it?._id,
        name: it?.content.find((val) => val.language_Id === language)?.name,
        image: it?.image,
        categorySlug: it?.category_id?.content?.find(
          (val) => val.language_Id === language
        ).slug,
        slug: it?.content.find((val) => val.language_Id === language).slug,
      };
    });

    let homepage = {
      home_introduction,
      whyChooseSection,
      referEarn,
      howDoes_itwork,
      popular_service_head,
      service_head,
      feature_service,
      ourClientSection,
    };
    sendSuccessResponse(
      res,
      {
        data: { homepage, testimonial, subcategory, category },
      },
      "dat fetch successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.create_updateServiceHead = async (req, res) => {
  try {
    const { payload } = req.body;

    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    let homepage = await Homepage.findOne({});
    if (homepage) {
      homepage.service_head = payload;
      await homepage.save();
    } else {
      await Homepage.create({
        service_head: payload,
      });
    }

    const data = await Homepage.find();
    sendSuccessResponse(res, data, "updated successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};


exports.create_updatePopularServiceHead = async (req, res) => {
  try {
    const { payload } = req.body;

    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    let homepage = await Homepage.findOne({});
    if (homepage) {
      homepage.popular_service_head = payload;
      await homepage.save();
    } else {
      await Homepage.create({
        popular_service_head: payload,
      });
    }

    const data = await Homepage.find();
    sendSuccessResponse(res, data, "updated successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.create_updateFeatureServiceprovider = async (req, res) => {
  try {
    const { payload } = req.body;

    if (!payload?.length) {
      return sendErrorResponse(res, "Payload Invalid", 501);
    }
    let homepage = await Homepage.findOne({});
    if (homepage) {
      homepage.feature_service = payload;
      await homepage.save();
    } else {
      await Homepage.create({
        feature_service: payload,
      });
    }

    const data = await Homepage.find();
    sendSuccessResponse(res, data, "updated successfully");
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};
