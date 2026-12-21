const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { getWorkspaceReports } = require("../controllers/reportController");

router.get("/", protect, getWorkspaceReports);

module.exports = router;
