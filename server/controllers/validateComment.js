
const validateObjectId = require("../utils/validateObjectId");

const validateComment = (req, res, next) => {
  const { taskId, text } = req.body;

  if (req.method === "POST") {
    if (!taskId || !validateObjectId(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Valid Task ID is required"
      });
    }

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required"
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 2000 characters"
      });
    }
  }

  if (req.method === "PUT") {
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required"
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 2000 characters"
      });
    }

    if (!validateObjectId(req.params.commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Comment ID"
      });
    }
  }

  next();
};

module.exports = validateComment;
