const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { getWorkspaceAnalytics } = require("../controllers/analyticsController");

router.get("/", protect, getWorkspaceAnalytics);

module.exports = router;
