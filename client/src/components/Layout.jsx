import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  BarChart3,
  Settings,
  Search,
  Bell,
  Zap,
  ChevronDown,
  Plus,
  Check,
  Building2,
  MoreHorizontal,
  X,
  CheckCheck,
  Trash2,
  MessageSquare,
  Menu,
  ArrowRight
} from "lucide-react";

import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification
} from "../features/notifications/notificationSlice";

import {
  fetchWorkspaces,
  createWorkspace,
  setActiveWorkspace
} from "../features/workspaces/workspaceSlice";

import "./Layout.css";
import "../App.css";

const navItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Projects", path: "/projects", icon: FolderKanban },
  { name: "My Tasks", path: "/tasks", icon: CheckSquare },
  { name: "Team Members", path: "/team", icon: Users },
  { name: "Analytics", path: "/analytics", icon: BarChart3 }
];

function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const projects = useSelector(state => state.projects);
  const tasks = useSelector(state => state.tasks);
  const members = useSelector(state => state.team);

  const notifications = useSelector(
    state => state.notifications?.notifications || []
  );

  const unreadCount = useSelector(
    state => state.notifications?.unreadCount || 0
  );

  const notificationLoading = useSelector(
    state => state.notifications?.loading || false
  );

  const notificationError = useSelector(
    state => state.notifications?.error
  );

  const workspaces = useSelector(
    state => state.workspaces?.workspaces || []
  );

  const activeWorkspaceId = useSelector(
    state => state.workspaces?.activeWorkspaceId
  );

  const workspaceLoading = useSelector(
    state => state.workspaces?.loading || false
  );

  const activeWorkspace = workspaces.find(
    workspace => workspace._id === activeWorkspaceId
  );

  const [profilePhoto, setProfilePhoto] = useState(
    () => localStorage.getItem("worksphereProfilePhoto") || null
  );

  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [showCreateWorkspaceModal, setShowCreateWorkspaceModal] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceDescription, setWorkspaceDescription] = useState("");
  const [workspaceCreateError, setWorkspaceCreateError] = useState("");
  const [workspaceCreateLoading, setWorkspaceCreateLoading] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const searchInputRef = useRef(null);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  useEffect(() => {
    if (notificationOpen) {
      dispatch(fetchNotifications());
    }
  }, [notificationOpen, dispatch]);

  useEffect(() => {
    dispatch(fetchWorkspaces());
  }, [dispatch]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const openCreateWorkspaceModal = () => {
    setWorkspaceName("");
    setWorkspaceDescription("");
    setWorkspaceCreateError("");
    setWorkspaceOpen(false);
    setShowCreateWorkspaceModal(true);
  };

  const handleCreateWorkspace = async event => {
    event.preventDefault();

    const name = workspaceName.trim();

    if (!name) {
      setWorkspaceCreateError("Please enter a workspace name.");
      return;
    }

    try {
      setWorkspaceCreateLoading(true);
      setWorkspaceCreateError("");

      await dispatch(
        createWorkspace({
          name,
          description: workspaceDescription.trim()
        })
      ).unwrap();

      setShowCreateWorkspaceModal(false);
      setWorkspaceName("");
      setWorkspaceDescription("");
    } catch (error) {
      setWorkspaceCreateError(
        typeof error === "string"
          ? error
          : "Unable to create workspace. Please try again."
      );
    } finally {
      setWorkspaceCreateLoading(false);
    }
  };

  useEffect(() => {
    const updateProfilePhoto = () => {
      setProfilePhoto(
        localStorage.getItem("worksphereProfilePhoto")
      );
    };

    window.addEventListener("profilePhotoUpdated", updateProfilePhoto);

    return () => {
      window.removeEventListener("profilePhotoUpdated", updateProfilePhoto);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = event => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setSearchOpen(true);

        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 0);
      }

      if (event.key === "Escape") {
        setSearchOpen(false);
        setSearch("");
        setMobileMenuOpen(false);
        setNotificationOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const searchResults = [];

  if (search.trim()) {
    const query = search.trim().toLowerCase();

    projects
      .filter(project =>
        project.name?.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query) ||
        project.category?.toLowerCase().includes(query)
      )
      .forEach(project => {
        searchResults.push({
          id: `project-${project.id}`,
          title: project.name,
          subtitle: project.category || "Project",
          type: "Project",
          icon: FolderKanban,
          path: "/projects"
        });
      });

    tasks
      .filter(task =>
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.project?.toLowerCase().includes(query)
      )
      .forEach(task => {
        searchResults.push({
          id: `task-${task.id}`,
          title: task.title,
          subtitle: task.project || task.status || "Task",
          type: "Task",
          icon: CheckSquare,
          path: "/tasks"
        });
      });

    members
      .filter(member =>
        member.name?.toLowerCase().includes(query) ||
        member.email?.toLowerCase().includes(query) ||
        member.department?.toLowerCase().includes(query) ||
        member.role?.toLowerCase().includes(query)
      )
      .forEach(member => {
        searchResults.push({
          id: `member-${member.id}`,
          title: member.name,
          subtitle: member.email,
          type: "Team Member",
          icon: Users,
          path: "/team"
        });
      });
  }

  const visibleResults = searchResults.slice(0, 8);

  function openSearchResult(result) {
    navigate(result.path);
    setSearch("");
    setSearchOpen(false);
    closeMobileMenu();
  }

  const markAsRead = id => {
    dispatch(markNotificationRead(id));
  };

  const markAllAsRead = () => {
    dispatch(markAllNotificationsRead());
  };

  const removeNotification = id => {
    dispatch(deleteNotification(id));
  };

  const getNotificationIcon = type => {
    switch (type) {
      case "task-assigned":
        return <CheckSquare size={18} />;
      case "mention":
        return <Users size={18} />;
      case "comment":
        return <MessageSquare size={18} />;
      default:
        return <Bell size={18} />;
    }
  };

  return (
    <div className="app-layout">

      <aside className={`sidebar ${mobileMenuOpen ? "mobile-menu-open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <Zap size={22} fill="white" />
          </div>
          <span>WorkSphere</span>
        </div>

        <div className="workspace-dropdown-wrapper">

          <button
            className="workspace-select"
            onClick={() => setWorkspaceOpen(!workspaceOpen)}
          >
            <div className="workspace-avatar">W</div>

            <div className="workspace-info">
              <strong>Workspace</strong>
              <span>
                {activeWorkspace?.name || "Select Workspace"}
              </span>
            </div>

            <ChevronDown
              size={17}
              style={{
                transform: workspaceOpen ? "rotate(180deg)" : "rotate(0deg)",
                transition: "0.2s"
              }}
            />
          </button>

          {workspaceOpen && (
            <div className="workspace-dropdown">

              <p className="workspace-dropdown-title">
                YOUR WORKSPACES
              </p>

              {workspaceLoading ? (
                <p>Loading workspaces...</p>
              ) : workspaces.length > 0 ? (
                workspaces.map(workspace => (
                  <button
                    key={workspace._id}
                    onClick={() => {
                      dispatch(setActiveWorkspace(workspace._id));
                      setWorkspaceOpen(false);
                    }}
                  >
                    <Building2 size={17} />
                    {workspace.name}

                    {activeWorkspaceId === workspace._id && (
                      <Check size={16} />
                    )}
                  </button>
                ))
              ) : (
                <p>No workspaces found.</p>
              )}

              <div className="workspace-dropdown-divider" />

              <button onClick={openCreateWorkspaceModal}>
                <Plus size={17} />
                Create New Workspace
              </button>

              <button
                onClick={() => {
                  setWorkspaceOpen(false);
                  navigate("/settings");
                  closeMobileMenu();
                }}
              >
                <Settings size={17} />
                Workspace Settings
              </button>

            </div>
          )}

        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {navItems.map(item => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="nav-label tools-label">PREFERENCES</div>

        <NavLink
          to="/settings"
          onClick={closeMobileMenu}
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <div className="sidebar-bottom">

          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Zap size={18} />
            </div>
            <strong>Upgrade your workspace</strong>
            <p>Unlock advanced collaboration tools.</p>
            <button>Explore Plans ↗</button>
          </div>

          <div className="profile">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="Profile"
                className="profile-avatar"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <div className="profile-avatar">SY</div>
            )}

            <div className="profile-info">
              <strong>Shraddha Yadav</strong>
              <span>Administrator</span>
            </div>

            <MoreHorizontal size={19} />
          </div>

        </div>
      </aside>
            {/* CREATE WORKSPACE MODAL */}
      {showCreateWorkspaceModal && (
        <div
          role="presentation"
          onClick={() => {
            if (!workspaceCreateLoading) setShowCreateWorkspaceModal(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(15, 23, 42, 0.48)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px"
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-workspace-title"
            onClick={event => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "440px",
              background: "#ffffff",
              borderRadius: "16px",
              padding: "26px",
              boxShadow: "0 24px 70px rgba(15, 23, 42, 0.22)"
            }}
          >
            <div style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "16px",
              marginBottom: "22px"
            }}>
              <div>
                <h2 id="create-workspace-title" style={{
                  margin: 0,
                  color: "#172033",
                  fontSize: "21px",
                  fontWeight: 700
                }}>Create workspace</h2>
                <p style={{
                  margin: "7px 0 0",
                  color: "#64748b",
                  fontSize: "13px"
                }}>Create a space to organize your projects and team.</p>
              </div>

              <button
                type="button"
                aria-label="Close"
                disabled={workspaceCreateLoading}
                onClick={() => setShowCreateWorkspaceModal(false)}
                style={{
                  border: 0,
                  background: "transparent",
                  color: "#64748b",
                  cursor: "pointer",
                  padding: "3px"
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateWorkspace}>
              <label htmlFor="workspace-name" style={{
                display: "block",
                marginBottom: "7px",
                color: "#334155",
                fontSize: "13px",
                fontWeight: 600
              }}>
                Workspace name *
              </label>

              <input
                id="workspace-name"
                type="text"
                autoFocus
                maxLength={80}
                placeholder="e.g. My Organization"
                value={workspaceName}
                onChange={event => setWorkspaceName(event.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 13px",
                  border: "1px solid #dbe2ea",
                  borderRadius: "9px",
                  outlineColor: "#6366f1",
                  color: "#172033",
                  fontSize: "14px",
                  marginBottom: "17px"
                }}
              />

              <label htmlFor="workspace-description" style={{
                display: "block",
                marginBottom: "7px",
                color: "#334155",
                fontSize: "13px",
                fontWeight: 600
              }}>
                Description
              </label>

              <textarea
                id="workspace-description"
                rows={3}
                maxLength={300}
                placeholder="What is this workspace for? (optional)"
                value={workspaceDescription}
                onChange={event => setWorkspaceDescription(event.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 13px",
                  border: "1px solid #dbe2ea",
                  borderRadius: "9px",
                  outlineColor: "#6366f1",
                  color: "#172033",
                  fontSize: "14px",
                  resize: "vertical",
                  marginBottom: "12px"
                }}
              />

              {workspaceCreateError && (
                <p role="alert" style={{
                  margin: "0 0 12px",
                  color: "#dc2626",
                  fontSize: "13px"
                }}>
                  {workspaceCreateError}
                </p>
              )}

              <div style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "8px"
              }}>
                <button
                  type="button"
                  disabled={workspaceCreateLoading}
                  onClick={() => setShowCreateWorkspaceModal(false)}
                  style={{
                    padding: "10px 16px",
                    border: "1px solid #dbe2ea",
                    borderRadius: "9px",
                    background: "#ffffff",
                    color: "#475569",
                    fontWeight: 600,
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={workspaceCreateLoading || !workspaceName.trim()}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "10px 16px",
                    border: 0,
                    borderRadius: "9px",
                    background: "#4f46e5",
                    color: "#ffffff",
                    fontWeight: 600,
                    cursor: workspaceCreateLoading ? "wait" : "pointer",
                    opacity: workspaceCreateLoading || !workspaceName.trim() ? 0.65 : 1
                  }}
                >
                  <Plus size={16} />
                  {workspaceCreateLoading ? "Creating..." : "Create Workspace"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MOBILE OVERLAY */}
      {mobileMenuOpen && (
        <div
          className="mobile-sidebar-overlay"
          onClick={closeMobileMenu}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>Work Area</strong>
          </div>

          <div className="topbar-actions">

            {/* GLOBAL SEARCH */}
            <div className="search-box">
              <Search size={17} />

              <input
                ref={searchInputRef}
                placeholder="Search anything..."
                value={search}
                onFocus={() => setSearchOpen(true)}
                onChange={e => {
                  setSearch(e.target.value);
                  setSearchOpen(true);
                }}
              />

              {search ? (
                <button
                  className="search-clear-btn"
                  onClick={() => {
                    setSearch("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              ) : (
                <kbd>Ctrl K</kbd>
              )}

              {searchOpen && search.trim() && (
                <div className="global-search-results">

                  <div className="global-search-heading">
                    <span>SEARCH RESULTS</span>
                    <span>{searchResults.length} found</span>
                  </div>

                  {visibleResults.length > 0 ? (
                    visibleResults.map(result => {
                      const Icon = result.icon;

                      return (
                        <button
                          className="global-search-result"
                          key={result.id}
                          onClick={() => openSearchResult(result)}
                        >
                          <div className="global-search-result-icon">
                            <Icon size={17} />
                          </div>

                          <div className="global-search-result-info">
                            <strong>{result.title}</strong>
                            <span>{result.subtitle}</span>
                          </div>

                          <div className="global-search-result-type">
                            {result.type}
                          </div>

                          <ArrowRight size={15} />
                        </button>
                      );
                    })
                  ) : (
                    <div className="global-search-empty">
                      <Search size={25} />
                      <strong>No results found</strong>
                      <span>Try another name or keyword.</span>
                    </div>
                  )}

                  {searchResults.length > 8 && (
                    <div className="global-search-footer">
                      Showing first 8 results
                    </div>
                  )}

                </div>
              )}
            </div>

            {/* NOTIFICATIONS */}
            <div className="notification-wrapper">

              <button
                className="notification-btn"
                onClick={() => setNotificationOpen(!notificationOpen)}
                aria-label="Notifications"
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="notification-panel">

                  <div className="notification-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>{unreadCount} unread notifications</p>
                    </div>

                    <button
                      className="notification-close"
                      onClick={() => setNotificationOpen(false)}
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="notification-actions">
                    <button
                      onClick={markAllAsRead}
                      disabled={unreadCount === 0}
                    >
                      <CheckCheck size={15} />
                      Mark all as read
                    </button>
                  </div>

                  <div className="notification-list">

                    {notificationLoading ? (
                      <div className="notification-empty">
                        <Bell size={30} />
                        <strong>Loading notifications...</strong>
                      </div>
                    ) : notificationError ? (
                      <div className="notification-empty">
                        <Bell size={30} />
                        <strong>Unable to load notifications</strong>
                        <p>{notificationError}</p>
                        <button onClick={() => dispatch(fetchNotifications())}>
                          Try again
                        </button>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="notification-empty">
                        <Bell size={30} />
                        <strong>All caught up!</strong>
                        <p>You have no notifications.</p>
                      </div>
                    ) : (
                      notifications.map(item => (
                        <div
                          className={`notification-item ${
                            !item.read ? "unread" : ""
                          }`}
                          key={item.id}
                          onClick={() => {
                            if (!item.read) markAsRead(item.id);
                          }}
                        >
                          <div className="notification-icon">
                            {getNotificationIcon(item.type)}
                          </div>

                          <div className="notification-details">
                            <strong>{item.title}</strong>
                            <p>{item.message}</p>
                            <span>{item.time}</span>
                          </div>

                          {!item.read && (
                            <span className="notification-unread-dot" />
                          )}

                          <button
                            type="button"
                            title="Delete notification"
                            aria-label="Delete notification"
                            onClick={event => {
                              event.stopPropagation();
                              removeNotification(item.id);
                            }}
                            style={{
                              border: "none",
                              background: "transparent",
                              cursor: "pointer",
                              padding: "5px",
                              color: "#888",
                              flexShrink: 0
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))
                    )}

                  </div>

                  <div className="notification-footer">
                    WorkSphere Notifications
                  </div>

                </div>
              )}

            </div>

          </div>
        </header>

        <Outlet />

      </main>
    </div>
  );
}

export default Layout;