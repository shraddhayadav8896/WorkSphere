
const Activity = require("../models/Activity");
const Workspace = require("../models/Workspace");

// GET WORKSPACE ACTIVITIES
const getWorkspaceActivities = async (req, res) => {
  try {
    const { workspaceId } = req.query;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required"
      });
    }

    const isMember = await Workspace.exists({
      _id: workspaceId,
      "members.user": req.user._id
    });

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this workspace"
      });
    }

    const activities = await Activity.find({
      workspace: workspaceId
    })
      .populate("user", "name email avatar")
      .populate("project", "name")
      .populate("task", "title")
      .populate("targetUser", "name email")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: activities.length,
      activities
    });

  } catch (error) {
    console.error("Get Activities Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while fetching activities"
    });
  }
};

module.exports = {
  getWorkspaceActivities
};
