
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeTaskRoles = require("../middleware/taskRoleMiddleware");

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask
} = require("../controllers/taskController");

// CREATE TASK
router.post(
  "/",
  protect,
  authorizeTaskRoles("owner", "admin", "manager"),
  createTask
);

// GET TASKS
router.get("/", protect, getTasks);

// UPDATE TASK
router.put(
  "/:taskId",
  protect,
  authorizeTaskRoles("owner", "admin", "manager"),
  updateTask
);

// DELETE TASK
router.delete(
  "/:taskId",
  protect,
  authorizeTaskRoles("owner", "admin", "manager"),
  deleteTask
);

module.exports = router;
