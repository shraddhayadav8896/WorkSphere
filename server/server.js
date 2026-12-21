
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const workspaceRoutes = require("./routes/workspaceRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const memberRoutes = require("./routes/memberRoutes");
const commentRoutes = require("./routes/commentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const activityRoutes = require("./routes/activityRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const reportRoutes = require("./routes/reportRoutes");
const attachmentRoutes = require("./routes/attachmentRoutes");  
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WorkSphere Backend is running!"
  });
});

// Authentication
app.use("/api/auth", authRoutes);

// Protected Routes
app.use("/api/protected", protectedRoutes);

// Workspace Routes
app.use("/api/workspaces", workspaceRoutes);

// Project Routes
app.use("/api/projects", projectRoutes);

// Task Routes
app.use("/api/tasks", taskRoutes);

//Members Routes
app.use("/api/members", memberRoutes);

// Comment Routes
app.use("/api/comments", commentRoutes);

// Notification Routes
app.use("/api/notifications", notificationRoutes);
const PORT = process.env.PORT || 5000;

// Activity Routes
app.use("/api/activities", activityRoutes);

// Analytics Routes
app.use("/api/analytics", analyticsRoutes);

// Reports Routes
app.use("/api/reports", reportRoutes);

// Attachments
app.use("/api/attachments", attachmentRoutes);

// CENTRAL ERROR HANDLING
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`WorkSphere server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
