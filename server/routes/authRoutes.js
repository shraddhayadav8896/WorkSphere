const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

const {
  getSettings,
  updateProfile,
  updateNotifications,
  updateTheme,
  changePassword
} = require("../controllers/settingsController");

router.post("/register", registerUser);
router.post("/login", loginUser);

// SETTINGS ROUTES
router.get("/settings", protect, getSettings);
router.put("/settings/profile", protect, updateProfile);
router.put("/settings/notifications", protect, updateNotifications);
router.put("/settings/theme", protect, updateTheme);
router.put("/settings/password", protect, changePassword);

module.exports = router;