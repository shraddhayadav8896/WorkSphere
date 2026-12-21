
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getWorkspaceActivities
} = require("../controllers/activityController");

// GET workspace activities
router.get("/", protect, getWorkspaceActivities);

module.exports = router;
