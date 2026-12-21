
const Workspace = require("../models/Workspace");
const createActivity = require("../utils/createActivity");

// CREATE WORKSPACE
const createWorkspace = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Workspace name is required"
      });
    }

    const workspace = await Workspace.create({
      name: name.trim(),
      description: description || "",
      owner: req.user._id,
      members: [
        {
          user: req.user._id,
          role: "owner"
        }
      ]
    });

    await createActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: "workspace-created",
      description: `${req.user.name} created workspace ${workspace.name}`
    });

    return res.status(201).json({
      success: true,
      message: "Workspace created successfully",
      workspace
    });
  } catch (error) {
    console.error("Create Workspace Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating workspace"
    });
  }
};

// GET USER WORKSPACES
const getWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      "members.user": req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: workspaces.length,
      workspaces
    });
  } catch (error) {
    console.error("Get Workspaces Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching workspaces"
    });
  }
};

// UPDATE WORKSPACE
const updateWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const { name, description } = req.body;

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found"
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Workspace name cannot be empty"
        });
      }
      workspace.name = name.trim();
    }

    if (description !== undefined) {
      workspace.description = description;
    }

    await workspace.save();

    return res.status(200).json({
      success: true,
      message: "Workspace updated successfully",
      workspace
    });
  } catch (error) {
    console.error("Update Workspace Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update workspace"
    });
  }
};

// DELETE WORKSPACE
const deleteWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found"
      });
    }

    await workspace.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Workspace deleted successfully"
    });
  } catch (error) {
    console.error("Delete Workspace Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete workspace"
    });
  }
};

module.exports = {
  createWorkspace,
  getWorkspaces,
  updateWorkspace,
  deleteWorkspace
};
