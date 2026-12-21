
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeProjectRoles = require("../middleware/projectRoleMiddleware");

const {
  createProject,
  getProjects,
  updateProject,
  deleteProject
} = require("../controllers/projectController");

// CREATE PROJECT
router.post(
  "/",
  protect,
  authorizeProjectRoles("owner", "admin", "manager"),
  createProject
);

// GET PROJECTS
router.get("/", protect, getProjects);

// UPDATE PROJECT
router.put(
  "/:projectId",
  protect,
  authorizeProjectRoles("owner", "admin", "manager"),
  updateProject
);

// DELETE PROJECT
router.delete(
  "/:projectId",
  protect,
  authorizeProjectRoles("owner", "admin", "manager"),
  deleteProject
);

module.exports = router;
