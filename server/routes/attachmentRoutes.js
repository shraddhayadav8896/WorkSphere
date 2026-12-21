
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const validateAttachment = require("../middleware/validateAttachment");

const {
  uploadAttachment,
  getTaskAttachments,
  deleteAttachment
} = require("../controllers/attachmentController");

// UPLOAD ATTACHMENT
router.post(
  "/",
  protect,
  upload.single("file"),
  validateAttachment,
  uploadAttachment
);

// GET TASK ATTACHMENTS
router.get("/", protect, getTaskAttachments);

// DELETE ATTACHMENT
router.delete(
  "/:attachmentId",
  protect,
  deleteAttachment
);
module.exports = router;
