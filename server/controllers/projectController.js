
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const createActivity = require("../utils/createActivity");

// CREATE PROJECT
const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      workspaceId,
      status,
      priority,
      category,
      startDate,
      dueDate
    } = req.body;

    if (!name || !name.trim() || !workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Project name and workspace are required"
      });
    }

    const workspace = req.workspace;

    if (!workspace || workspace._id.toString() !== workspaceId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Invalid workspace access"
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description || "",
      category: category || "General",
      workspace: workspace._id,
      owner: req.user._id,
      status: status || "planning",
      priority: priority || "medium",
      startDate: startDate || null,
      dueDate: dueDate || null
    });

    await createActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: "project-created",
      description: `${req.user.name} created project ${project.name}`,
      project: project._id
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project
    });

  } catch (error) {
    console.error("Create Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating project"
    });
  }
};

// GET PROJECTS
const getProjects = async (req, res) => {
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
      return res.status(404).json({
        success: false,
        message: "Workspace not found or access denied"
      });
    }

    const projects = await Project.find({
      workspace: workspaceId
    })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects
    });

  } catch (error) {
    console.error("Get Projects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching projects"
    });
  }
};

// UPDATE PROJECT
const updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    if (
      !req.workspace ||
      project.workspace.toString() !== req.workspace._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const allowedFields = [
      "name",
      "description",
      "category",
      "status",
      "priority",
      "startDate",
      "dueDate"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    });

    await project.save();

    await createActivity({
      workspace: project.workspace,
      user: req.user._id,
      action: "project-updated",
      description: `${req.user.name} updated project ${project.name}`,
      project: project._id
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project
    });

  } catch (error) {
    console.error("Update Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating project"
    });
  }
};

// DELETE PROJECT
const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    if (
      !req.workspace ||
      project.workspace.toString() !== req.workspace._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    await createActivity({
      workspace: project.workspace,
      user: req.user._id,
      action: "project-deleted",
      description: `${req.user.name} deleted project ${project.name}`,
      project: project._id
    });

    await project.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully"
    });

  } catch (error) {
    console.error("Delete Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting project"
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject
};
