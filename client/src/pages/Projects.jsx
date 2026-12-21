
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import {
  fetchProjects,
  createProjectAPI,
  updateProjectAPI,
  deleteProjectAPI
} from "../features/projects/projectSlice";

import API from "../api/axios";

import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  MoreHorizontal,
  Users,
  X,
  Pencil,
  Trash2
} from "lucide-react";

function Projects() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const projects = useSelector((state) => state.projects);

  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(
    localStorage.getItem("activeWorkspaceId") || ""
  );

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Development",
    due: ""
  });

  // LOAD WORKSPACES
  useEffect(() => {
    const loadWorkspaces = async () => {
      try {
        const response = await API.get("/workspaces");
        const list = response.data.workspaces || [];

        setWorkspaces(list);

        if (list.length === 0) {
          setActiveWorkspaceId("");
          localStorage.removeItem("activeWorkspaceId");
          return;
        }

        const savedId = localStorage.getItem("activeWorkspaceId");

        const selectedWorkspace = list.find(
          (workspace) => workspace._id === savedId
        );

        const workspaceId = selectedWorkspace
          ? selectedWorkspace._id
          : list[0]._id;

        setActiveWorkspaceId(workspaceId);
        localStorage.setItem("activeWorkspaceId", workspaceId);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load workspaces"
        );
      }
    };

    loadWorkspaces();
  }, []);

  // LOAD PROJECTS FOR SELECTED WORKSPACE
  useEffect(() => {
    if (!activeWorkspaceId) return;

    const loadProjects = async () => {
      setLoading(true);
      setError("");

      try {
        await dispatch(fetchProjects(activeWorkspaceId)).unwrap();
      } catch (err) {
        setError(err || "Unable to load projects");
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, [activeWorkspaceId, dispatch]);

  function openAddModal() {
    setEditingProject(null);

    setFormData({
      name: "",
      description: "",
      category: "Development",
      due: ""
    });

    setError("");
    setShowModal(true);
  }

  // OPEN MODAL FROM DASHBOARD
  useEffect(() => {
    if (location.state?.openCreateProject) {
      openAddModal();

      navigate(location.pathname, {
        replace: true,
        state: null
      });
    }
  }, [location.key]);

  const filteredProjects = projects.filter((project) => {
    const text = search.toLowerCase();

    const matchesSearch =
      (project.name || "").toLowerCase().includes(text) ||
      (project.description || "").toLowerCase().includes(text) ||
      (project.category || "").toLowerCase().includes(text);

    const matchesFilter =
      filter === "All" || project.status === filter;

    return matchesSearch && matchesFilter;
  });

  const activeCount = projects.filter(
    (project) => project.status === "In Progress"
  ).length;

  const completedCount = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  function handleInputChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  function openEditModal(project) {
    setEditingProject(project);

    let dateValue = "";

    if (project.due && project.due !== "Not set") {
      const parsedDate = new Date(project.due);

      if (!isNaN(parsedDate.getTime())) {
        dateValue = [
          parsedDate.getFullYear(),
          String(parsedDate.getMonth() + 1).padStart(2, "0"),
          String(parsedDate.getDate()).padStart(2, "0")
        ].join("-");
      }
    }

    setFormData({
      name: project.name,
      description: project.description || "",
      category: project.category || "Development",
      due: dateValue
    });

    setError("");
    setActiveMenu(null);
    setShowModal(true);
  }

  // CREATE / UPDATE PROJECT
  async function handleSubmit(e) {
    e.preventDefault();

    if (!activeWorkspaceId) {
      setError("Please create or select a workspace first.");
      return;
    }

    const projectData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: formData.category,
      dueDate: formData.due || null
    };

    setSaving(true);
    setError("");

    try {
      if (editingProject) {
        await dispatch(
          updateProjectAPI({
            projectId: editingProject._id || editingProject.id,
            workspaceId: activeWorkspaceId,
            projectData: {
              ...projectData,
              status:
                editingProject.status === "Completed"
                  ? "completed"
                  : editingProject.status === "In Progress"
                    ? "in-progress"
                    : "planning"
            }
          })
        ).unwrap();
      } else {
        await dispatch(
          createProjectAPI({
            workspaceId: activeWorkspaceId,
            projectData
          })
        ).unwrap();
      }

      setShowModal(false);
      setEditingProject(null);
      setActiveMenu(null);
    } catch (err) {
      setError(err || "Unable to save project");
    } finally {
      setSaving(false);
    }
  }

  // DELETE PROJECT
  async function handleDeleteProject() {
    if (!projectToDelete || !activeWorkspaceId) return;

    setSaving(true);
    setError("");

    try {
      await dispatch(
        deleteProjectAPI({
          projectId: projectToDelete._id || projectToDelete.id,
          workspaceId: activeWorkspaceId
        })
      ).unwrap();

      setProjectToDelete(null);
      setActiveMenu(null);
    } catch (err) {
      setError(err || "Unable to delete project");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="projects-page">

      <div className="projects-heading">
        <div>
          <p className="projects-eyebrow">WORKSPACE / PROJECTS</p>
          <h1>Projects</h1>
          <p>Manage and track all your team's projects in one place.</p>
        </div>

        <button
          className="projects-create-btn"
          onClick={openAddModal}
          disabled={!activeWorkspaceId}
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {error && (
        <div style={{
          padding: "12px 16px",
          marginBottom: "16px",
          borderRadius: "8px",
          background: "#fee2e2",
          color: "#b91c1c"
        }}>
          {error}
        </div>
      )}

      {workspaces.length > 0 && (
        <div style={{ marginBottom: "18px" }}>
          <label style={{ marginRight: "10px" }}>
            Active Workspace:
          </label>

          <select
            value={activeWorkspaceId}
            onChange={(e) => {
              const id = e.target.value;
              setActiveWorkspaceId(id);
              localStorage.setItem("activeWorkspaceId", id);
            }}
          >
            {workspaces.map((workspace) => (
              <option key={workspace._id} value={workspace._id}>
                {workspace.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="projects-stats">

        <div className="projects-stat-card">
          <span>Total Projects</span>
          <h2>{projects.length}</h2>
          <FolderKanban size={21} />
        </div>

        <div className="projects-stat-card">
          <span>In Progress</span>
          <h2>{activeCount}</h2>
          <span className="project-status-dot active-dot"></span>
        </div>

        <div className="projects-stat-card">
          <span>Completed</span>
          <h2>{completedCount}</h2>
          <span className="project-status-dot completed-dot"></span>
        </div>

      </div>

      <div className="projects-toolbar">

        <div className="projects-search">
          <Search size={18} />

          <input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="projects-filters">
          {["All", "In Progress", "Completed"].map((item) => (
            <button
              key={item}
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

      </div>

      {loading ? (
        <div className="projects-empty">
          <p>Loading projects...</p>
        </div>
      ) : (
        <div className="projects-grid">

          {filteredProjects.map((project) => (
            <div className="project-card" key={project.id}>

              <div className="project-card-top">

                <div className={`project-card-icon ${project.color || "purple"}`}>
                  <FolderKanban size={21} />
                </div>

                <div className="project-actions-wrapper">

                  <button
                    className="project-more-btn"
                    aria-label="Project options"
                    onClick={() =>
                      setActiveMenu(
                        activeMenu === project.id ? null : project.id
                      )
                    }
                  >
                    <MoreHorizontal size={20} />
                  </button>

                  {activeMenu === project.id && (
                    <div className="project-actions-menu">

                      <button onClick={() => openEditModal(project)}>
                        <Pencil size={15} />
                        Edit Project
                      </button>

                      <button
                        className="project-delete-option"
                        onClick={() => {
                          setProjectToDelete(project);
                          setActiveMenu(null);
                        }}
                      >
                        <Trash2 size={15} />
                        Delete Project
                      </button>

                    </div>
                  )}

                </div>

              </div>

              <span className="project-category">
                {project.category}
              </span>

              <h3>{project.name}</h3>

              <p className="project-description">
                {project.description}
              </p>

              <div className="project-card-status">
                <span
                  className={`project-status ${
                    project.status === "Completed" ? "done" : ""
                  }`}
                >
                  {project.status}
                </span>

                <strong>{project.progress || 0}%</strong>
              </div>

              <div className="project-progress-track">
                <div
                  className={`project-progress-fill ${project.color || "purple"}`}
                  style={{ width: `${project.progress || 0}%` }}
                />
              </div>

              <div className="project-card-footer">

                <div className="project-team">
                  <Users size={15} />

                  <div className="project-member-stack">
                    {(project.members || []).map((member, index) => (
                      <span key={`${member}-${index}`}>
                        {member}
                      </span>
                    ))}
                  </div>
                </div>

                <span className="project-deadline">
                  <CalendarDays size={14} />
                  {project.due || "Not set"}
                </span>

              </div>

            </div>
          ))}

        </div>
      )}

      {!loading && filteredProjects.length === 0 && (
        <div className="projects-empty">
          <FolderKanban size={30} />
          <h3>No projects found</h3>
          <p>Try another search or filter.</p>
        </div>
      )}

      {showModal && (
        <div
          className="project-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="project-modal-header">
              <div>
                <h2>
                  {editingProject ? "Edit Project" : "Create New Project"}
                </h2>
                <p>
                  {editingProject
                    ? "Update your project details."
                    : "Add a new project to your workspace."}
                </p>
              </div>

              <button
                type="button"
                className="project-modal-close"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="project-form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Website Redesign"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  maxLength={80}
                />
              </div>

              <div className="project-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="What is this project about?"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  maxLength={300}
                />
              </div>

              <div className="project-form-row">

                <div className="project-form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Development">Development</option>
                    <option value="Design">Design</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Research">Research</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div className="project-form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    name="due"
                    value={formData.due}
                    onChange={handleInputChange}
                  />
                </div>

              </div>

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="project-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="project-submit-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProject
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {projectToDelete && (
        <div
          className="project-modal-overlay"
          onClick={() => setProjectToDelete(null)}
        >
          <div
            className="project-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="project-delete-icon">
              <Trash2 size={23} />
            </div>

            <h2>Delete Project?</h2>

            <p>
              Are you sure you want to delete
              <strong> {projectToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="project-modal-actions">
              <button
                className="project-cancel-btn"
                onClick={() => setProjectToDelete(null)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="project-confirm-delete-btn"
                onClick={handleDeleteProject}
                disabled={saving}
              >
                <Trash2 size={16} />
                {saving ? "Deleting..." : "Delete Project"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Projects;
