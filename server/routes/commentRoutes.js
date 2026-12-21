const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createComment,
  getTaskComments,
  updateComment,
  deleteComment
} = require("../controllers/commentController");

// All workspace members can create comments
router.post("/", protect, createComment);

// All workspace members can view comments
router.get("/", protect, getTaskComments);

// Users can edit their own comments (authorization in controller)
router.put("/:commentId", protect, updateComment);

// Users can delete their own comments; Owner/Admin can delete any
router.delete("/:commentId", protect, deleteComment);

module.exports = router;
