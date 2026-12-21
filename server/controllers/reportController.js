
const Task = require("../models/Task");
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");

// GET WORKSPACE REPORTS
const getWorkspaceReports = async (req, res) => {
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

    // FETCH PROJECTS AND TASKS
    const projects = await Project.find({
      workspace: workspaceId
    }).select("name status priority dueDate");

    const tasks = await Task.find({
      workspace: workspaceId
    })
      .populate("assignedTo", "name email")
      .populate("project", "name")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    // PROJECT-WISE REPORT
    const projectReports = projects.map((project) => {
      const projectTasks = tasks.filter(
        (task) =>
          task.project &&
          task.project._id.toString() === project._id.toString()
      );

      const completed = projectTasks.filter(
        (task) => task.status === "completed"
      ).length;

      return {
        projectId: project._id,
        projectName: project.name,
        projectStatus: project.status,
        totalTasks: projectTasks.length,
        completedTasks: completed,
        pendingTasks: projectTasks.length - completed,
        progress: projectTasks.length
          ? Math.round((completed / projectTasks.length) * 100)
          : 0
      };
    });

    // OVERDUE TASK REPORT
    const overdueTasks = tasks.filter(
      (task) =>
        task.dueDate &&
        new Date(task.dueDate) < new Date() &&
        task.status !== "completed"
    );

    // MEMBER-WISE REPORT
    const memberReports = workspace.members.map((member) => {
      const memberTasks = tasks.filter(
        (task) =>
          task.assignedTo &&
          task.assignedTo._id.toString() === member.user.toString()
      );

      const completed = memberTasks.filter(
        (task) => task.status === "completed"
      ).length;

      return {
        userId: member.user,
        role: member.role,
        totalTasks: memberTasks.length,
        completedTasks: completed,
        pendingTasks: memberTasks.length - completed
      };
    });

    // PRIORITY-WISE REPORT
    const priorityReports = {
      low: tasks.filter((task) => task.priority === "low").length,
      medium: tasks.filter((task) => task.priority === "medium").length,
      high: tasks.filter((task) => task.priority === "high").length,
      urgent: tasks.filter((task) => task.priority === "urgent").length
    };

    // STATUS-WISE REPORT
    const statusReports = {
      todo: tasks.filter((task) => task.status === "todo").length,
      inProgress: tasks.filter((task) => task.status === "in-progress").length,
      review: tasks.filter((task) => task.status === "review").length,
      completed: tasks.filter((task) => task.status === "completed").length
    };

    res.status(200).json({
      success: true,
      message: "Workspace reports generated successfully",
      reports: {
        summary: {
          totalProjects: projects.length,
          totalTasks: tasks.length,
          completedTasks: statusReports.completed,
          pendingTasks: tasks.length - statusReports.completed,
          overdueTasks: overdueTasks.length
        },
        projectReports,
        memberReports,
        priorityReports,
        statusReports,
        overdueTasks
      }
    });

  } catch (error) {
    console.error("Workspace Reports Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while generating reports"
    });
  }
};

module.exports = {
  getWorkspaceReports
};
