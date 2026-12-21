
const mongoose = require("mongoose");

const validateNotification = (req, res, next) => {
  const { notificationId } = req.params;

  if (
    notificationId &&
    !mongoose.Types.ObjectId.isValid(notificationId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid Notification ID"
    });
  }

  next();
};

module.exports = validateNotification;
