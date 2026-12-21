
const Activity = require("../models/Activity");

const createActivity = async ({
  workspace,
  user,
  action,
  description,
  project = null,
  task = null,
  targetUser = null
}) => {
  try {
    if (!workspace || !user || !action || !description) {
      throw new Error("Required activity details are missing");
    }

    const activity = await Activity.create({
      workspace,
      user,
      action,
      description,
      project,
      task,
      targetUser
    });

    return activity;

  } catch (error) {
    console.error("Create Activity Error:", error.message);
    throw error;
  }
};

module.exports = createActivity;
