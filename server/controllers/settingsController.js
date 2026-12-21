const User = require("../models/User");
const bcrypt = require("bcryptjs");

// GET PROFILE AND PREFERENCES
const getSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch settings"
    });
  }
};

// UPDATE PROFILE

const updateProfile = async (req, res) => {
  try {
    const { name, email, bio, avatar } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already registered"
        });
      }

      user.email = normalizedEmail;
    }

    if (name !== undefined) user.name = name.trim();
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.code === 11000
        ? "This email is already registered"
        : error.message
    });
  }
};

// UPDATE NOTIFICATION PREFERENCES
const updateNotifications = async (req, res) => {
  try {
    const { email, task, project, mentions } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          "preferences.notifications": {
            email: Boolean(email),
            task: Boolean(task),
            project: Boolean(project),
            mentions: Boolean(mentions)
          }
        }
      },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Notification preferences saved",
      preferences: user.preferences
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to save notification preferences"
    });
  }
};

// UPDATE THEME
const updateTheme = async (req, res) => {
  try {
    const { theme } = req.body;

    if (!["Light", "Dark"].includes(theme)) {
      return res.status(400).json({ message: "Invalid theme" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { "preferences.theme": theme } },
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Theme updated",
      theme: user.preferences.theme
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update theme"
    });
  }
};

// CHANGE PASSWORD
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Please fill all password fields"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must contain at least 6 characters"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New password and confirm password do not match"
      });
    }

    const user = await User.findById(req.user._id);

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect"
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again."
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to change password"
    });
  }
};

module.exports = {
  getSettings,
  updateProfile,
  updateNotifications,
  updateTheme,
  changePassword
};