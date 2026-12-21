
import { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import API from "../api/axios";
import {
  UserRound, Building2, Bell, Palette, ShieldCheck,
  Camera, Save, LockKeyhole, Moon, Sun,
  CheckCircle2, LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Settings.css";

function Settings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const authUser = useSelector((state) => state.auth.user);
  const workspaces = useSelector((state) => state.workspaces.workspaces);
  const activeWorkspaceId = useSelector(
    (state) => state.workspaces.activeWorkspaceId
  );

  const activeWorkspace = workspaces.find(
    (workspace) => workspace._id === activeWorkspaceId
  );

  const [activeTab, setActiveTab] = useState("Profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    bio: "",
    avatar: ""
  });

  const [workspace, setWorkspace] = useState({
    name: "",
    description: ""
  });

  const [notifications, setNotifications] = useState({
    email: true,
    task: true,
    project: false,
    mentions: true
  });

  const [theme, setTheme] = useState("Light");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const tabs = [
    { name: "Profile", icon: UserRound },
    { name: "Workspace", icon: Building2 },
    { name: "Notifications", icon: Bell },
    { name: "Appearance", icon: Palette },
    { name: "Security", icon: ShieldCheck }
  ];

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (activeWorkspace) {
      setWorkspace({
        name: activeWorkspace.name || "",
        description: activeWorkspace.description || ""
      });
    }
  }, [activeWorkspaceId, workspaces]);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme.toLowerCase()
    );
  }, [theme]);

  const loadSettings = async () => {
    try {
      setLoading(true);

      const response = await API.get("/auth/settings");
      const user = response.data.user;

      setProfile({
        name: user.name || "",
        email: user.email || "",
        bio: user.bio || "",
        avatar: user.avatar || ""
      });

      setNotifications({
        email: user.preferences?.notifications?.email ?? true,
        task: user.preferences?.notifications?.task ?? true,
        project: user.preferences?.notifications?.project ?? false,
        mentions: user.preferences?.notifications?.mentions ?? true
      });

      setTheme(user.preferences?.theme || "Light");

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load settings"
      );
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text) => {
    setMessage(text);
    setError("");
  };

  const showError = (text) => {
    setError(text);
    setMessage("");
  };

  // PROFILE SAVE
  const handleProfileSave = async () => {
    try {
      if (!profile.name.trim()) {
        return showError("Name is required");
      }

      if (!profile.email.trim()) {
        return showError("Email is required");
      }

      setSaving(true);

      const response = await API.put(
        "/auth/settings/profile",
        {
          name: profile.name.trim(),
          email: profile.email.trim().toLowerCase(),
          bio: profile.bio,
          avatar: profile.avatar
        }
      );

      const updatedUser = response.data.user;

      const updatedAuthUser = {
        ...authUser,
        id: updatedUser._id || authUser?.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        avatar: updatedUser.avatar
      };

      localStorage.setItem(
        "user",
        JSON.stringify(updatedAuthUser)
      );

      setProfile({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        bio: updatedUser.bio || "",
        avatar: updatedUser.avatar || ""
      });

      window.dispatchEvent(new Event("profilePhotoUpdated"));

      showMessage("Profile updated successfully!");

    } catch (err) {
      showError(
        err.response?.data?.message || "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  // PROFILE PHOTO
  const handlePhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError("Please select a valid image");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showError("Image size must be below 2MB");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setProfile((prev) => ({
        ...prev,
        avatar: reader.result
      }));
    };

    reader.readAsDataURL(file);
  };

  // WORKSPACE SAVE
  const handleWorkspaceSave = async () => {
    if (!activeWorkspaceId) {
      return showError("No active workspace selected");
    }

    try {
      setSaving(true);

      await API.put(
        `/workspaces/${activeWorkspaceId}`,
        workspace
      );

      showMessage("Workspace updated successfully!");

    } catch (err) {
      showError(
        err.response?.data?.message || "Workspace update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  // NOTIFICATION SAVE
  const handleNotificationsSave = async () => {
    try {
      setSaving(true);

      await API.put(
        "/auth/settings/notifications",
        notifications
      );

      showMessage("Notification preferences saved!");

    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to save notifications"
      );
    } finally {
      setSaving(false);
    }
  };

  // THEME SAVE
  const handleThemeSave = async (selectedTheme) => {
    try {
      setSaving(true);

      await API.put(
        "/auth/settings/theme",
        { theme: selectedTheme }
      );

      setTheme(selectedTheme);

      showMessage("Appearance preference saved!");

    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to save theme"
      );
    } finally {
      setSaving(false);
    }
  };

  // PASSWORD CHANGE
  const handlePasswordChange = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      const response = await API.put(
        "/auth/settings/password",
        passwords
      );

      showMessage(response.data.message);

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      dispatch(logout());
      navigate("/login");

    } catch (err) {
      showError(
        err.response?.data?.message || "Password change failed"
      );
    } finally {
      setSaving(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="settings-loading">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="settings-page">

      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and workspace preferences.</p>
        </div>
      </div>

      {message && (
        <div className="settings-alert success">
          <CheckCircle2 size={17} /> {message}
        </div>
      )}

      {error && (
        <div className="settings-alert error">
          {error}
        </div>
      )}

      <div className="settings-layout">

        <aside className="settings-sidebar">

          {tabs.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`settings-tab ${
                activeTab === name ? "active" : ""
              }`}
              onClick={() => {
                setActiveTab(name);
                setMessage("");
                setError("");
              }}
            >
              <Icon size={18} />
              <span>{name}</span>
            </button>
          ))}

          <button
            className="settings-tab logout-tab"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </aside>

        <main className="settings-content">

          {/* PROFILE */}

          {activeTab === "Profile" && (
            <section>

              <div className="settings-section-heading">
                <h2>Profile Information</h2>
                <p>Update your personal account details.</p>
              </div>

              <div className="settings-avatar-area">

                <div className="settings-avatar">
                  {profile.avatar ? (
                    <img src={profile.avatar} alt="Profile" />
                  ) : (
                    <UserRound size={35} />
                  )}
                </div>

                <div>
                  <button
                    className="settings-secondary-btn"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Camera size={16} /> Change Photo
                  </button>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handlePhoto}
                  />

                  <p>Image must be under 2MB.</p>
                </div>

              </div>

              <div className="settings-form-grid">

                <label>
                  Full Name
                  <input
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        name: e.target.value
                      })
                    }
                    placeholder="Your name"
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        email: e.target.value
                      })
                    }
                    placeholder="Your email address"
                    required
                  />
                </label>

                <label className="full-width">
                  Bio
                  <textarea
                    rows="4"
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        bio: e.target.value
                      })
                    }
                    placeholder="Write something about yourself..."
                  />
                </label>

                <label>
                  Account Role
                  <input
                    value={authUser?.role || "Member"}
                    disabled
                  />
                </label>

              </div>

              <button
                className="settings-primary-btn"
                onClick={handleProfileSave}
                disabled={saving}
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

            </section>
          )}

          {/* WORKSPACE */}

          {activeTab === "Workspace" && (
            <section>

              <div className="settings-section-heading">
                <h2>Workspace Settings</h2>
                <p>Manage your active workspace information.</p>
              </div>

              <div className="settings-form-grid">

                <label className="full-width">
                  Workspace Name
                  <input
                    value={workspace.name}
                    onChange={(e) =>
                      setWorkspace({
                        ...workspace,
                        name: e.target.value
                      })
                    }
                    placeholder="Workspace name"
                  />
                </label>

                <label className="full-width">
                  Description
                  <textarea
                    rows="4"
                    value={workspace.description}
                    onChange={(e) =>
                      setWorkspace({
                        ...workspace,
                        description: e.target.value
                      })
                    }
                    placeholder="Workspace description"
                  />
                </label>

                <label className="full-width">
                  Active Workspace ID
                  <input
                    value={activeWorkspaceId || "No workspace"}
                    disabled
                  />
                </label>

              </div>

              <button
                className="settings-primary-btn"
                onClick={handleWorkspaceSave}
                disabled={saving || !activeWorkspaceId}
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <p className="settings-note">
                Only workspace owners can update workspace details.
              </p>

            </section>
          )}

          {/* NOTIFICATIONS */}

          {activeTab === "Notifications" && (
            <section>

              <div className="settings-section-heading">
                <h2>Notification Preferences</h2>
                <p>Choose which notifications you want to receive.</p>
              </div>

              {[
                ["email", "Email Notifications", "Receive updates through email."],
                ["task", "Task Updates", "Get notified about task assignments and changes."],
                ["project", "Project Updates", "Receive project activity notifications."],
                ["mentions", "Mentions & Comments", "Get notified when someone mentions you."]
              ].map(([key, title, description]) => (
                <div className="settings-toggle-row" key={key}>

                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>

                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={notifications[key]}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          [key]: e.target.checked
                        })
                      }
                    />
                    <span />
                  </label>

                </div>
              ))}

              <button
                className="settings-primary-btn"
                onClick={handleNotificationsSave}
                disabled={saving}
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Preferences"}
              </button>

            </section>
          )}

          {/* APPEARANCE */}

          {activeTab === "Appearance" && (
            <section>

              <div className="settings-section-heading">
                <h2>Appearance</h2>
                <p>Choose how WorkSphere looks on your device.</p>
              </div>

              <div className="settings-theme-options">

                <button
                  className={`settings-theme-card ${
                    theme === "Light" ? "selected" : ""
                  }`}
                  onClick={() => handleThemeSave("Light")}
                >
                  <Sun size={25} />
                  <strong>Light Mode</strong>
                  <span>Clean and bright interface</span>
                </button>

                <button
                  className={`settings-theme-card ${
                    theme === "Dark" ? "selected" : ""
                  }`}
                  onClick={() => handleThemeSave("Dark")}
                >
                  <Moon size={25} />
                  <strong>Dark Mode</strong>
                  <span>Comfortable low-light interface</span>
                </button>

              </div>

            </section>
          )}

          {/* SECURITY */}

          {activeTab === "Security" && (
            <section>

              <div className="settings-section-heading">
                <h2>Security</h2>
                <p>Change your password to keep your account secure.</p>
              </div>

              <form onSubmit={handlePasswordChange}>

                <div className="settings-form-grid">

                  <label className="full-width">
                    <span>
                      <LockKeyhole size={15} /> Current Password
                    </span>
                    <input
                      type="password"
                      required
                      value={passwords.currentPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          currentPassword: e.target.value
                        })
                      }
                      placeholder="Enter current password"
                    />
                  </label>

                  <label className="full-width">
                    New Password
                    <input
                      type="password"
                      required
                      minLength="6"
                      value={passwords.newPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          newPassword: e.target.value
                        })
                      }
                      placeholder="Enter new password"
                    />
                  </label>

                  <label className="full-width">
                    Confirm New Password
                    <input
                      type="password"
                      required
                      value={passwords.confirmPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          confirmPassword: e.target.value
                        })
                      }
                      placeholder="Confirm new password"
                    />
                  </label>

                </div>

                <button
                  type="submit"
                  className="settings-primary-btn"
                  disabled={saving}
                >
                  <ShieldCheck size={16} />
                  {saving ? "Updating..." : "Change Password"}
                </button>

              </form>

            </section>
          )}

        </main>
      </div>
    </div>
  );
}

export default Settings;
