
const mongoose = require("mongoose");
const Workspace = require("../models/Workspace");

const authorizeWorkspaceRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const workspaceId =
        req.params.workspaceId ||
        req.body.workspaceId ||
        req.query.workspaceId;

      // CHECK WORKSPACE ID
      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: "Workspace ID is required"
        });
      }

      // VALIDATE MONGODB OBJECT ID
      if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Workspace ID"
        });
      }

      // FIND WORKSPACE
      const workspace = await Workspace.findById(workspaceId);

      if (!workspace) {
        return res.status(404).json({
          success: false,
          message: "Workspace not found"
        });
      }

      // CHECK MEMBERSHIP
      const member = workspace.members.find(
        (item) =>
          item.user.toString() === req.user._id.toString()
      );

      if (!member) {
        return res.status(403).json({
          success: false,
          message: "You are not a workspace member"
        });
      }

      // CHECK ROLE PERMISSION
      if (!allowedRoles.includes(member.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action"
        });
      }

      req.workspace = workspace;
      req.workspaceMember = member;

      next();

    } catch (error) {
      console.error("Role Authorization Error:", error);

      return res.status(500).json({
        success: false,
        message: "Authorization failed"
      });
    }
  };
};

module.exports = authorizeWorkspaceRoles;
