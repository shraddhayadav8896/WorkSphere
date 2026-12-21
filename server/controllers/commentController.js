
const Comment = require("../models/Comment");
const Task = require("../models/Task");
const Workspace = require("../models/Workspace");
const createNotification = require("../utils/createNotification");
const createActivity = require("../utils/createActivity");

// CREATE COMMENT
const createComment = async (req, res) => {
  try {
    const { taskId, text, mentions = [] } = req.body;

    if (!taskId || !text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task ID and comment text are required"
      });
    }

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
        message: "You are not a workspace member"
      });
    }

    const validMentions = workspace.members
      .filter(member =>
        mentions.includes(member.user.toString())
      )
      .map(member => member.user);

    const comment = await Comment.create({
      task: task._id,
      workspace: workspace._id,
      user: req.user._id,
      text: text.trim(),
      mentions: validMentions
    });

    for (const mentionedUser of validMentions) {
      if (mentionedUser.toString() !== req.user._id.toString()) {
        await createNotification({
          recipient: mentionedUser,
          sender: req.user._id,
          workspace: workspace._id,
          type: "mention",
          message: `${req.user.name} mentioned you in a comment`,
          task: task._id
        });
      }
    }

    await createActivity({
      workspace: workspace._id,
      user: req.user._id,
      action: "comment-created",
      description: `${req.user.name} commented on task ${task.title}`,
      project: task.project,
      task: task._id
    });

    res.status(201).json({
      success: true,
      message: "Comment created successfully",
      comment
    });

  } catch (error) {
    console.error("Create Comment Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while creating comment"
    });
  }
};

// GET TASK COMMENTS
const getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.query;

    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: "Task ID is required"
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    const isMember = await Workspace.exists({
      _id: task.workspace,
      "members.user": req.user._id
    });

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const comments = await Comment.find({
      task: taskId,
      workspace: task.workspace
    })
      .populate("user", "name email avatar")
      .populate("mentions", "name email")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      comments
    });

  } catch (error) {
    console.error("Get Comments Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while fetching comments"
    });
  }
};

// UPDATE COMMENT - AUTHOR ONLY
const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required"
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    const isMember = await Workspace.exists({
      _id: comment.workspace,
      "members.user": req.user._id
    });

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own comments"
      });
    }

    comment.text = text.trim();
    await comment.save();

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      comment
    });

  } catch (error) {
    console.error("Update Comment Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while updating comment"
    });
  }
};

// DELETE COMMENT
const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    const workspace = await Workspace.findOne({
      _id: comment.workspace,
      "members.user": req.user._id
    });

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const currentMember = workspace.members.find(
      member =>
        member.user.toString() === req.user._id.toString()
    );

    const isAuthor =
      comment.user.toString() === req.user._id.toString();

    const isAdmin = ["owner", "admin"].includes(currentMember.role);

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this comment"
      });
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully"
    });

  } catch (error) {
    console.error("Delete Comment Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while deleting comment"
    });
  }
};

module.exports = {
  createComment,
  getTaskComments,
  updateComment,
  deleteComment
};
