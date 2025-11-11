const {
  getJobCategory,
  getJobsubCategory,
  createJobPost,
  editJobPost,
  deleteJopPost,
  getJobPost,
  getSingleJobPost,
  getJobPostForProvider,
  getdetailsJobPost,
  getSingleJobPostFor_Provider,
  reject_job,
  getJobsubCategoryForfilter,
  getJobCategoryForfilter,
  job_mark_completed,
  create_add_more_Task,
  update_add_more_Task,
  deleteTaskFromJob,
  updateTaskStatus,
  payment_funded,
  getSingleJobPostForChat,
  request_for_payment_fund,
  release_payment,
  get_all_sub_service_providerForJob,
  assign_job,
} = require("../controllers/job");
const fileUpload = require("../utils/fileUpload");
const commonAuthMiddleware = require("../middleware/authMiddleware");
const router = require("express").Router();
const path = require("path");
const fs = require("fs");
const {
  create_job_bid,
  accept_reject_job_bid,
  editjob_bid,
  createMileStone,
  update_milestone_status,
  update_all_job_bids,
} = require("../controllers/job_bid");
const {
  createRating,
  getratingByRatingNumber,
} = require("../controllers/rating");

router.get("/category", getJobCategory);
router.get("/sub-category", getJobsubCategory);
router.get(
  "/category-for-filter",
  commonAuthMiddleware,
  getJobCategoryForfilter
);

router.get(
  "/subcategorycategory-for-filter",
  commonAuthMiddleware,
  getJobsubCategoryForfilter
);
router.post(
  "/create",
  commonAuthMiddleware,
  fileUpload("job_Images").array("media"),
  createJobPost
);
router.put(
  "/edit",
  commonAuthMiddleware,
  fileUpload("job_Images").array("media"),
  editJobPost
);

router.get("/get", commonAuthMiddleware, getJobPost);
router.get("/get-single", commonAuthMiddleware, getSingleJobPost);
router.get(
  "/get-single/for-chat",
  commonAuthMiddleware,
  getSingleJobPostForChat
);
router.get("/get-details/:id", commonAuthMiddleware, getdetailsJobPost);
router.delete("/delete", commonAuthMiddleware, deleteJopPost);
router.get(
  "/get-job-for-provider",
  commonAuthMiddleware,
  getJobPostForProvider
);

router.get(
  "/get-single-job-for-provider",
  commonAuthMiddleware,
  getSingleJobPostFor_Provider
);

router.get("/download/:filename", (req, res) => {
  const filePath = path.join(
    __dirname,
    "../uploads/images/job_Images",
    req.params.filename
  );

  if (fs.existsSync(filePath)) {
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=" + req.params.filename
    );
    res.setHeader("Content-Type", "application/octet-stream");

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } else {
    res.status(404).send("File not found!");
  }
});

router.get("/bid/download/:filename", (req, res) => {
  const filePath = path.join(
    __dirname,
    "../uploads/images/job_bid_files",
    req.params.filename
  );

  if (fs.existsSync(filePath)) {
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=" + req.params.filename
    );
    res.setHeader("Content-Type", "application/octet-stream");

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } else {
    res.status(404).send("File not found!");
  }
});

router.post(
  "/bid-submit",
  commonAuthMiddleware,
  fileUpload("job_bid_files").fields([
    { name: "attachment", maxCount: 100 },
    { name: "nda_file", maxCount: 1 },
  ]),
  create_job_bid
);
router.post("/reject", commonAuthMiddleware, reject_job);
router.post("/bid-accept-reject", commonAuthMiddleware, accept_reject_job_bid);
router.put(
  "/bid/edit",
  commonAuthMiddleware,
  fileUpload("job_bid_files").fields([
    { name: "attachment", maxCount: 100 },
    { name: "nda_file", maxCount: 1 },
  ]),
  editjob_bid
);

router.post("/create-review", commonAuthMiddleware, createRating);

router.post("/job-cancel-complete", commonAuthMiddleware, job_mark_completed);

router.post("/create-milestone", commonAuthMiddleware, createMileStone);
router.post(
  "/update-milestone-status",
  commonAuthMiddleware,
  update_milestone_status
);

router.get("/update-all-job-bid", update_all_job_bids);

router.post(
  "/create-add-more-task",
  commonAuthMiddleware,
  fileUpload("job_Images").array("media"),
  create_add_more_Task
);

router.post(
  "/edit-add-more-task",
  commonAuthMiddleware,
  fileUpload("job_Images").array("media"),
  update_add_more_Task
);

router.post("/delete-add-more-task", commonAuthMiddleware, deleteTaskFromJob);
router.post("/update-task-status", commonAuthMiddleware, updateTaskStatus);

router.post("/amount-funded", commonAuthMiddleware, payment_funded);
router.post("/request/fund", commonAuthMiddleware, request_for_payment_fund);
router.post("/payment/release", commonAuthMiddleware, release_payment);
router.get(
  "/sub-service-provider/get-all",
  commonAuthMiddleware,
  get_all_sub_service_providerForJob
);

router.post("/job-assign", commonAuthMiddleware, assign_job);

router.get("/ger-review/by/rating-number", getratingByRatingNumber);
module.exports = router;
