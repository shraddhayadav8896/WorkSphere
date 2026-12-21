
const { Readable } = require("stream");
const cloudinary = require("../config/cloudinary");
const Attachment = require("../models/Attachment");
const Task = require("../models/Task");
const Workspace = require("../models/Workspace");

// UPLOAD ATTACHMENT
const uploadAttachment = async (req, res) => {
  try {
    const { taskId } = req.body || {};

    if (!taskId || !req.file) {
      return res.status(400).json({
        success: false,
        message: "Task ID and file are required"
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

    const resourceType = req.file.mimetype.startsWith("image/")
      ? "image"
      : "raw";

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "WorkSphere/attachments",
          resource_type: resourceType
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    const attachment = await Attachment.create({
      task: task._id,
      workspace: task.workspace,
      uploadedBy: req.user._id,
      fileName: req.file.originalname,
      fileUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      resourceType: uploadResult.resource_type,
      mimeType: req.file.mimetype,
      fileSize: req.file.size
    });

    return res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      attachment
    });
  } catch (error) {
    console.error("Upload Attachment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload attachment",
      error: error.message
    });
  }
};

// DELETE ATTACHMENT
const deleteAttachment = async (req, res) => {
  try {
    const { attachmentId } = req.params;

    const attachment = await Attachment.findById(attachmentId);

    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found"
      });
    }

    const workspace = await Workspace.findOne({
      _id: attachment.workspace,
      "members.user": req.user._id
    });

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "You are not a workspace member"
      });
    }

    // Only uploader or workspace owner/admin can delete
    const member = workspace.members.find(
      (item) => item.user.toString() === req.user._id.toString()
    );

    const isUploader =
      attachment.uploadedBy.toString() === req.user._id.toString();

    const canDelete =
      isUploader || ["owner", "admin"].includes(member.role);

    if (!canDelete) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this attachment"
      });
    }

    await cloudinary.uploader.destroy(attachment.publicId, {
      resource_type: attachment.resourceType
    });

    await attachment.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Attachment deleted successfully"
    });
  } catch (error) {
    console.error("Delete Attachment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete attachment",
      error: error.message
    });
  }
};

// GET TASK ATTACHMENTS
const getTaskAttachments = async (req, res) => {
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

    const attachments = await Attachment.find({
      task: taskId,
      workspace: task.workspace
    })
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: attachments.length,
      attachments
    });
  } catch (error) {
    console.error("Get Attachments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attachments",
      error: error.message
    });
  }
};

module.exports = {
  uploadAttachment,
  getTaskAttachments,
  deleteAttachment
};