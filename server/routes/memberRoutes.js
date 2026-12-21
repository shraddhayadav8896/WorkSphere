
const express = require("express");
const protect = require("../middleware/authMiddleware");
const authorizeWorkspaceRoles = require("../middleware/roleMiddleware");

const {
  addMember,
  getWorkspaceMembers,
  updateMemberRole,
  removeMember
} = require("../controllers/memberController");

const router = express.Router();

// Add Member - Only Owner and Admin
router.post(
  "/",
  protect,
  authorizeWorkspaceRoles("owner", "admin"),
  addMember
);

// Get Workspace Members - All workspace members
router.get("/", protect, getWorkspaceMembers);

// Update Member Role - Only Owner and Admin
router.put(
  "/role",
  protect,
  authorizeWorkspaceRoles("owner", "admin"),
  updateMemberRole
);

// Remove Member - Only Owner and Admin
router.delete(
  "/",
  protect,
  authorizeWorkspaceRoles("owner", "admin"),
  removeMember
);

module.exports = router;
