
const Workspace = require("../models/Workspace");
const User = require("../models/User");
const createActivity = require("../utils/createActivity");

// ADD MEMBER
const addMember = async (req, res) => {
  try {
    const { workspaceId, email } = req.body;

    if (!workspaceId || !email) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID and email are required"
      });
    }

    const workspace = req.workspace;

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User is not registered on WorkSphere"
      });
    }

    const alreadyMember = workspace.members.some(
      member => member.user.toString() === user._id.toString()
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a workspace member"
      });
    }

    workspace.members.push({
      user: user._id,
      role: "member"
    });

    await workspace.save();

    await createActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: "member-added",
      description: `${req.user.name} added ${user.name} to the workspace`,
      targetUser: user._id
    });

    res.status(201).json({
      success: true,
      message: "Member added successfully"
    });
  } catch (error) {
    console.error("Add Member Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while adding member"
    });
  }
};

// GET WORKSPACE MEMBERS
const getWorkspaceMembers = async (req, res) => {
  try {
    const { workspaceId } = req.query;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required"
      });
    }

    const workspace = await Workspace.findById(workspaceId)
      .populate("members.user", "name email avatar");

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found"
      });
    }

    const isMember = workspace.members.some(
      member =>
        member.user &&
        member.user._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this workspace"
      });
    }

    res.status(200).json({
      success: true,
      count: workspace.members.length,
      members: workspace.members
    });
  } catch (error) {
    console.error("Get Members Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while fetching members"
    });
  }
};

// UPDATE MEMBER ROLE
const updateMemberRole = async (req, res) => {
  try {
    const { userId, role } = req.body;

    if (!userId || !role) {
      return res.status(400).json({
        success: false,
        message: "User ID and role are required"
      });
    }

    const allowedRoles = ["admin", "manager", "member"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role"
      });
    }

    const workspace = req.workspace;
    const currentMember = req.workspaceMember;

    const targetMember = workspace.members.find(
      member => member.user.toString() === userId
    );

    if (!targetMember) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    if (targetMember.role === "owner") {
      return res.status(403).json({
        success: false,
        message: "Owner role cannot be changed"
      });
    }

    if (currentMember.role === "admin" && role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admins cannot assign the admin role"
      });
    }

    const previousRole = targetMember.role;
    targetMember.role = role;

    await workspace.save();

    await createActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: "member-role-updated",
      description: `${req.user.name} changed member role from ${previousRole} to ${role}`,
      targetUser: userId
    });

    res.status(200).json({
      success: true,
      message: "Member role updated successfully"
    });
  } catch (error) {
    console.error("Update Member Role Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while updating member role"
    });
  }
};

// REMOVE MEMBER
const removeMember = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    const workspace = req.workspace;
    const currentMember = req.workspaceMember;

    const targetMember = workspace.members.find(
      member => member.user.toString() === userId
    );

    if (!targetMember) {
      return res.status(404).json({
        success: false,
        message: "Member not found"
      });
    }

    if (targetMember.role === "owner") {
      return res.status(403).json({
        success: false,
        message: "Workspace owner cannot be removed"
      });
    }

    if (
      currentMember.role === "admin" &&
      targetMember.role === "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot remove other admins"
      });
    }

    workspace.members = workspace.members.filter(
      member => member.user.toString() !== userId
    );

    await workspace.save();

    await createActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: "member-removed",
      description: `${req.user.name} removed a member from the workspace`,
      targetUser: userId
    });

    res.status(200).json({
      success: true,
      message: "Member removed successfully"
    });
  } catch (error) {
    console.error("Remove Member Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while removing member"
    });
  }
};

module.exports = {
  addMember,
  getWorkspaceMembers,
  updateMemberRole,
  removeMember
};
