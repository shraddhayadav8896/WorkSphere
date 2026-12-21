
const mongoose = require("mongoose");
const Task = require("../models/Task");
const Workspace = require("../models/Workspace");

const authorizeTaskRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      let workspaceId;

      // CREATE TASK
      if (req.body?.workspaceId) {
        workspaceId = req.body.workspaceId;
      }

      // UPDATE OR DELETE TASK
      else if (req.params.taskId) {
        if (!mongoose.Types.ObjectId.isValid(req.params.taskId)) {
          return res.status(400).json({
            success: false,
            message: "Invalid Task ID"
          });
        }

        const task = await Task.findById(req.params.taskId);

        if (!task) {
          return res.status(404).json({
            success: false,
            message: "Task not found"
          });
        }

        workspaceId = task.workspace;
        req.task = task;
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

      // MEMBER CAN UPDATE ONLY THEIR ASSIGNED TASK
      if (
        member.role === "member" &&
        req.method === "PUT" &&
        req.task &&
        req.task.assignedTo &&
        req.task.assignedTo.toString() === req.user._id.toString()
      ) {
        if (req.body?.assignedTo !== undefined) {
          return res.status(403).json({
            success: false,
            message: "Members cannot reassign tasks"
          });
        }

        req.workspace = workspace;
        req.workspaceMember = member;
        return next();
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
      console.error("Task Role Authorization Error:", error);

      return res.status(500).json({
        success: false,
        message: "Task authorization failed"
      });
    }
  };
};

module.exports = authorizeTaskRoles;
