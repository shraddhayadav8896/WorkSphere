
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeWorkspaceRoles = require("../middleware/roleMiddleware");

const {
  createWorkspace,
  getWorkspaces,
  updateWorkspace,
  deleteWorkspace
} = require("../controllers/workspaceController");

// CREATE WORKSPACE
router.post("/", protect, createWorkspace);

// GET USER WORKSPACES
router.get("/", protect, getWorkspaces);

// UPDATE WORKSPACE - OWNER ONLY
router.put(
  "/:workspaceId",
  protect,
  authorizeWorkspaceRoles("owner"),
  updateWorkspace
);

// DELETE WORKSPACE - OWNER ONLY
router.delete(
  "/:workspaceId",
  protect,
  authorizeWorkspaceRoles("owner"),
  deleteWorkspace
);

module.exports = router;
