const Testimonials = require("../models/testimonials");
const {
  sendSuccessResponse,
  sendErrorResponse,
} = require("../utils/ResponseHelper");

exports.createTestimonial = async (req, res) => {
  try {
    const { content, is_active, rating } = req.body;

    const file = req.file ? req.file.path : "";

    const newTestimonial = new Testimonials({
      content: JSON.parse(content),
      rating,
      image: file,
      is_active,
    });
    await newTestimonial.save();
    sendSuccessResponse(
      res,
      newTestimonial,
      "Testimonial created successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message);
  }
};

exports.getAllTestimonials = async (req, res) => {
  try {
    const { page, limit, name } = req.query;
    let filter = {};
    if (name) {
      filter["content.name"] = name;
    }
    const skip = (page - 1) * limit;
    const testimonials = await Testimonials.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const count = await Testimonials.countDocuments(filter);
    sendSuccessResponse(
      res,
      { data: testimonials, totalDocuments: count },
      "Testimonial Fetch successfully"
    );
  } catch (error) {
    sendErrorResponse(res, error.message);
  }
};

exports.getTestimonialById = async (req, res) => {
  const { id } = req.params;
  try {
    const testimonial = await Testimonials.findById(id);

    sendSuccessResponse(res, { testimonial }, "Testimonial Fetch successfully");
  } catch (error) {
    sendErrorResponse(res, error.message);
  }
};


exports.updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    let { payload, rating, is_active } = req.body;
    const find_data = await Testimonials.findOne({ _id: id });
    let image = req.file && req.file.path;
    payload = JSON.parse(payload);
    if (!payload.length) {
      return sendSuccessResponse(res, {}, "payload Invalid", 501);
    }
    if (!find_data) {
      return sendSuccessResponse(res, {}, "data not found", 201);
    }
    find_data.content = payload;
    find_data.is_active = is_active;
    find_data.rating = rating;

  
    if (image) {
      find_data.image = image;
    }

    await find_data.save();

    sendSuccessResponse(res, find_data, "Update successfully", 201);
  } catch (error) {
    sendErrorResponse(res, error.message, 501);
  }
};

exports.deleteTestimonial = async (req, res) => {
  const { id } = req.params;
  try {
    const deletedTestimonial = await Testimonials.findByIdAndDelete(id);
    if (!deletedTestimonial) {
      return res.status(404).json({ message: "Testimonial not found" });
    }
    res.json({
      message: "Testimonial deleted successfully",
      data: deletedTestimonial,
    });
  } catch (error) {
    sendErrorResponse(res, error.message);
  }
};
