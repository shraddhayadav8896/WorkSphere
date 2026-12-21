
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const validateNotification = require("../middleware/validateNotification");

const {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification
} = require("../controllers/notificationController");

router.get("/", protect, getNotifications);

router.put("/read-all", protect, markAllNotificationsRead);

router.put(
  "/:notificationId/read",
  protect,
  validateNotification,
  markNotificationRead
);

router.delete(
  "/:notificationId",
  protect,
  validateNotification,
  deleteNotification
);

module.exports = router;
