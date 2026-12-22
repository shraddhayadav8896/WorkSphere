
const Task = require("../models/Task");
const Project = require("../models/project");
const Workspace = require("../models/Workspace");
const createNotification = require("../utils/createNotification");
const createActivity = require("../utils/createActivity");

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      workspaceId,
      projectId,
      assignedTo,
      status,
      priority,
      dueDate
    } = req.body;

    if (!title || !title.trim() || !workspaceId || !projectId) {
      return res.status(400).json({
        success: false,
        message: "Title, workspace and project are required"
      });
    }

    const workspace = await Workspace.findOne({
      _id: workspaceId,
      "members.user": req.user._id
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found or access denied"
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      workspace: workspaceId
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found in this workspace"
      });
    }

    if (assignedTo) {
      const memberExists = workspace.members.some(
        (member) => member.user.toString() === assignedTo
      );

      if (!memberExists) {
        return res.status(400).json({
          success: false,
          message: "Assigned user is not a workspace member"
        });
      }
    }

    const task = await Task.create({
      title: title.trim(),
      description,
      workspace: workspaceId,
      project: projectId,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,  
      status,
      priority,
      dueDate: dueDate || null
    });

    // TASK ASSIGNMENT NOTIFICATION
    if (
      task.assignedTo &&
      task.assignedTo.toString() !== req.user._id.toString()
    ) {
      await createNotification({
        recipient: task.assignedTo,
        sender: req.user._id,
        workspace: task.workspace,
        type: "task-assigned",
        message: `${req.user.name} assigned you a new task: ${task.title}`,
        task: task._id
      });
    }

    // CREATE ACTIVITY
    await createActivity({
      workspace: task.workspace,
      user: req.user._id,
      action: "task-created",
      description: `${req.user.name} created task ${task.title}`,
      project: task.project,
      task: task._id,
      targetUser: task.assignedTo
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task
    });

  } catch (error) {
    console.error("Create Task Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while creating task"
    });
  }
};

// GET TASKS
const getTasks = async (req, res) => {
  try {
    const { workspaceId, projectId } = req.query;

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
      return res.status(404).json({
        success: false,
        message: "Workspace not found or access denied"
      });
    }

    const filter = { workspace: workspaceId };

    if (projectId) {
      filter.project = projectId;
    }

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("project", "name status")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });

  } catch (error) {
    console.error("Get Tasks Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while fetching tasks"
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    const workspace = req.workspace;

if (!workspace || workspace._id.toString() !== task.workspace.toString()) {
  return res.status(403).json({
    success: false,
    message: "Access denied"
  });
}

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    // STORE PREVIOUS ASSIGNEE
    const previousAssignee = task.assignedTo
      ? task.assignedTo.toString()
      : null;

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "dueDate"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    // UPDATE ASSIGNEE
    if (req.body.assignedTo !== undefined) {
      if (req.body.assignedTo === null || req.body.assignedTo === "") {
        task.assignedTo = null;
      } else {
        const memberExists = workspace.members.some(
          (member) =>
            member.user.toString() === req.body.assignedTo
        );

        if (!memberExists) {
          return res.status(400).json({
            success: false,
            message: "Assigned user is not a workspace member"
          });
        }

        task.assignedTo = req.body.assignedTo;
      }
    }

    await task.save();

    const newAssignee = task.assignedTo
      ? task.assignedTo.toString()
      : null;

    // NOTIFY NEW ASSIGNEE
    if (
      newAssignee &&
      newAssignee !== previousAssignee &&
      newAssignee !== req.user._id.toString()
    ) {
      await createNotification({
        recipient: newAssignee,
        sender: req.user._id,
        workspace: task.workspace,
        type: "task-assigned",
        message: `${req.user.name} assigned you a task: ${task.title}`,
        task: task._id
      });
    }

    // CREATE TASK UPDATE ACTIVITY
    await createActivity({
      workspace: task.workspace,
      user: req.user._id,
      action: "task-updated",
      description: `${req.user.name} updated task ${task.title}`,
      project: task.project,
      task: task._id,
      targetUser: task.assignedTo
    });

    // CREATE ASSIGNMENT ACTIVITY
    if (newAssignee && newAssignee !== previousAssignee) {
      await createActivity({
        workspace: task.workspace,
        user: req.user._id,
        action: "task-assigned",
        description: `${req.user.name} assigned task ${task.title} to a member`,
        project: task.project,
        task: task._id,
        targetUser: task.assignedTo
      });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task
    });

  } catch (error) {
    console.error("Update Task Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while updating task"
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    const workspace = await Workspace.findOne({
      _id: task.workspace,
      "members.user": req.user._id
    });

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    // CREATE ACTIVITY BEFORE DELETING TASK
    await createActivity({
      workspace: task.workspace,
      user: req.user._id,
      action: "task-deleted",
      description: `${req.user.name} deleted task ${task.title}`,
      project: task.project
    });

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });

  } catch (error) {
    console.error("Delete Task Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while deleting task"
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask
};
