
const mongoose = require("mongoose");

const validateAttachment = (req, res, next) => {
  const { taskId } = req.body;
  const { attachmentId } = req.params;

  // Validate task ID during upload
  if (req.method === "POST") {
    if (!taskId || !mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Valid Task ID is required"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file"
      });
    }
  }

  // Validate attachment ID during deletion
  if (
    req.method === "DELETE" &&
    !mongoose.Types.ObjectId.isValid(attachmentId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid Attachment ID"
    });
  }

  next();
};

module.exports = validateAttachment;
