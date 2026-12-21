
const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  sender,
  workspace,
  type,
  message,
  task = null,
  comment = null
}) => {
  try {
    if (!recipient || !workspace || !type || !message) {
      throw new Error("Required notification details are missing");
    }

    // Don't notify a user about their own action
    if (sender && recipient.toString() === sender.toString()) {
      return null;
    }

    const notification = await Notification.create({
      recipient,
      sender: sender || null,
      workspace,
      type,
      message,
      task,
      comment
    });

    return notification;

  } catch (error) {
    console.error("Create Notification Error:", error.message);
    throw error;
  }
};

module.exports = createNotification;
