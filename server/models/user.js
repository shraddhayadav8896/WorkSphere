const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ["owner", "admin", "manager", "member"],
      default: "member"
    },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "" },

    preferences: {
      notifications: {
        email: { type: Boolean, default: true },
        task: { type: Boolean, default: true },
        project: { type: Boolean, default: false },
        mentions: { type: Boolean, default: true }
      },
      theme: {
        type: String,
        enum: ["Light", "Dark"],
        default: "Light"
      }
    }
  },
  { timestamps: true }
);
module.exports = mongoose.models.User || mongoose.model("User", userSchema);


