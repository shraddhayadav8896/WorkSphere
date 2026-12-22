
const Task = require("../models/Task");
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const User = require("../models/user");

// GET WORKSPACE ANALYTICS
const getWorkspaceAnalytics = async (req, res) => {
  try {
    const { workspaceId } = req.query;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required"
      });
    }

    const workspace = await Workspace.findOne({
      _id: workspaceId,
      "members.user": req.user._id
    });

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "Workspace not found or access denied"
      });
    }

    const projects = await Project.find({
      workspace: workspaceId
    });

    const tasks = await Task.find({
      workspace: workspaceId
    });

    const totalProjects = projects.length;

    const completedProjects = projects.filter(
      (project) => project.status === "completed"
    ).length;

    const inProgressProjects = projects.filter(
      (project) => project.status === "in-progress"
    ).length;

    const planningProjects = projects.filter(
      (project) => project.status === "planning"
    ).length;

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
      (task) => task.status === "completed"
    ).length;

    const pendingTasks = tasks.filter(
      (task) => task.status !== "completed"
    ).length;

    const overdueTasks = tasks.filter(
      (task) =>
        task.dueDate &&
        new Date(task.dueDate) < new Date() &&
        task.status !== "completed"
    ).length;

    const taskStatus = {
      todo: tasks.filter((task) => task.status === "todo").length,
      inProgress: tasks.filter((task) => task.status === "in-progress").length,
      review: tasks.filter((task) => task.status === "review").length,
      completed: completedTasks
    };

    const taskPriority = {
      low: tasks.filter((task) => task.priority === "low").length,
      medium: tasks.filter((task) => task.priority === "medium").length,
      high: tasks.filter((task) => task.priority === "high").length,
      urgent: tasks.filter((task) => task.priority === "urgent").length
    };

    const members = await Workspace.findById(workspaceId)
      .populate("members.user", "name email avatar");

    const teamWorkload = members.members.map((member) => {
      const assignedTasks = tasks.filter(
        (task) =>
          task.assignedTo &&
          task.assignedTo.toString() === member.user._id.toString()
      );

      return {
        user: member.user,
        role: member.role,
        totalTasks: assignedTasks.length,
        completedTasks: assignedTasks.filter(
          (task) => task.status === "completed"
        ).length,
        pendingTasks: assignedTasks.filter(
          (task) => task.status !== "completed"
        ).length
      };
    });

    res.status(200).json({
      success: true,
      analytics: {
        projects: {
          total: totalProjects,
          completed: completedProjects,
          inProgress: inProgressProjects,
          planning: planningProjects
        },
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          pending: pendingTasks,
          overdue: overdueTasks,
          status: taskStatus,
          priority: taskPriority
        },
        teamWorkload
      }
    });

  } catch (error) {
    console.error("Analytics Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while fetching analytics"
    });
  }
};

module.exports = {
  getWorkspaceAnalytics
};
