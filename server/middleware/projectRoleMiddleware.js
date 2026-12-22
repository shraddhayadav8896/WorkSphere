
const mongoose = require("mongoose");
const Project = require("../models/project");
const Workspace = require("../models/Workspace");

const authorizeProjectRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      let workspaceId;

      // CREATE PROJECT
      if (req.body?.workspaceId) {
        workspaceId = req.body.workspaceId;
      }

      // UPDATE OR DELETE PROJECT
      else if (req.params.projectId) {
        if (!mongoose.Types.ObjectId.isValid(req.params.projectId)) {
          return res.status(400).json({
            success: false,
            message: "Invalid Project ID"
          });
        }

        const project = await Project.findById(req.params.projectId);

        if (!project) {
          return res.status(404).json({
            success: false,
            message: "Project not found"
          });
        }

        workspaceId = project.workspace;
      }

      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: "Workspace ID is required"
        });
      }

      if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Workspace ID"
        });
      }

      const workspace = await Workspace.findById(workspaceId);

      if (!workspace) {
        return res.status(404).json({
          success: false,
          message: "Workspace not found"
        });
      }

      const member = workspace.members.find(
        item => item.user.toString() === req.user._id.toString()
      );

      if (!member) {
        return res.status(403).json({
          success: false,
          message: "You are not a workspace member"
        });
      }

      if (!allowedRoles.includes(member.role)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission"
        });
      }

      req.workspace = workspace;
      req.workspaceMember = member;

      next();

    } catch (error) {
      console.error("Project Role Authorization Error:", error);

      return res.status(500).json({
        success: false,
        message: "Project authorization failed"
      });
    }
  };
};

module.exports = authorizeProjectRoles;
