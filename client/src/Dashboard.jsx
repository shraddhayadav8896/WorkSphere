
import {
  FolderKanban,
  CheckSquare,
  Users,
  Plus,
  ArrowUpRight,
  Clock3,
  CalendarDays,
  MoreHorizontal,
  ChevronDown,
  CircleCheck,
  Circle,
  Activity
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api/axios";
import "./App.css";
import { useDispatch, useSelector } from "react-redux";

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

const workspaceId = useSelector(
  (state) => state.workspaces?.activeWorkspaceId);

  const projects = useSelector((state) => state.projects);
  const tasks = useSelector((state) => state.tasks);
  const team = useSelector((state) => state.team);

  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");


  useEffect(() => {
    const fetchActivities = async () => {
      if (!workspaceId) {
        setActivities([]);
        return;
      }

      try {
        setActivityLoading(true);
        setActivityError("");

        const response = await API.get(
          `/activities?workspaceId=${workspaceId}`
        );

        setActivities(response.data.activities || []);
      } catch (error) {
        setActivityError(
          error.response?.data?.message || "Unable to load activities"
        );
      } finally {
        setActivityLoading(false);
      }
    };

    fetchActivities();
  }, [workspaceId]);

  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date());

  const activeTasks = tasks.filter(
    (task) => task.status !== "Completed"
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  );

  const recentProjects = projects.slice(0, 3);
  const recentTasks = tasks.slice(0, 3);

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getActivityTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="dashboard-container">

      <section className="welcome-section">
        <div>
          <p className="date-label">{dateLabel}</p>
          <h1>Good morning, Shraddha <span>✦</span></h1>
          <p className="welcome-subtitle">
            Here's what's happening with your workspace today.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("/projects")}
        >
          <Plus size={18} /> Create New
        </button>
      </section>

      <section className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Projects</span>
            <div className="stat-icon purple">
              <FolderKanban size={19} />
            </div>
          </div>
          <h2>{projects.length}</h2>
          <p>Total workspace projects</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Active Tasks</span>
            <div className="stat-icon blue">
              <CheckSquare size={19} />
            </div>
          </div>
          <h2>{activeTasks.length}</h2>
          <p>Tasks still in progress</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Team Members</span>
            <div className="stat-icon orange">
              <Users size={19} />
            </div>
          </div>
          <h2>{team.length}</h2>
          <p>Workspace members</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Completed Tasks</span>
            <div className="stat-icon green">
              <CircleCheck size={19} />
            </div>
          </div>
          <h2>{completedTasks.length}</h2>
          <p>Successfully completed</p>
        </div>

      </section>

      <section className="content-grid">

        <div className="panel projects-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Projects</h3>
              <p>Track progress across your projects</p>
            </div>

            <button
              className="text-btn"
              onClick={() => navigate("/projects")}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="project-list">
            {recentProjects.map((project) => (
              <div className="project-item" key={project.id}>

                <div className="project-main">
                  <div className="project-symbol purple">
                    <FolderKanban size={19} />
                  </div>

                  <div className="project-details">
                    <strong>{project.name}</strong>
                    <span>
                      {project.category || project.description || "Project"}
                    </span>
                  </div>

                  <MoreHorizontal size={19} className="more-icon" />
                </div>

                <div className="progress-info">
                  <span>Progress</span>
                  <strong>{project.progress || 0}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill purple"
                    style={{ width: `${project.progress || 0}%` }}
                  />
                </div>

                <div className="project-footer">
                  <span>
                    <CalendarDays size={14} />
                    {project.dueDate || project.due || "No deadline"}
                  </span>
                </div>

              </div>
            ))}

            {recentProjects.length === 0 && (
              <p>No projects yet. Create your first project!</p>
            )}
          </div>
        </div>

        <div className="panel tasks-panel">
          <div className="panel-heading">
            <div>
              <h3>My Tasks</h3>
              <p>Your latest assigned tasks</p>
            </div>

            <button
              className="text-btn"
              onClick={() => navigate("/tasks")}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="task-list">
            {recentTasks.map((task) => (
              <div className="task-item" key={task.id}>

                <Circle size={19} className="task-circle" />

                <div className="task-content">
                  <strong>{task.title}</strong>
                  <span>{task.project || "WorkSphere"}</span>

                  <div className="task-meta">
                    <span className={`priority ${(task.priority || "medium").toLowerCase()}`}>
                      {task.priority || "Medium"}
                    </span>

                    <span className="task-date">
                      <Clock3 size={13} />
                      {task.dueDate || task.date || "No deadline"}
                    </span>
                  </div>
                </div>

                <span className={`task-status ${(task.status || "pending").toLowerCase().replace(" ", "-")}`}>
                  {task.status || "Pending"}
                </span>

              </div>
            ))}

            {recentTasks.length === 0 && (
              <p>No tasks yet. Add your first task!</p>
            )}
          </div>

          <button
            className="add-task-btn"
            onClick={() => navigate("/tasks")}
          >
            <Plus size={16} /> Add a new task
          </button>
        </div>

      </section>

      <section className="bottom-grid">

        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Workspace Activity</h3>
              <p>Latest updates from your team</p>
            </div>

            <button
              className="text-btn"
              onClick={() => navigate("/team")}
            >
              See all
            </button>
          </div>

          {activityLoading && (
            <p>Loading activities...</p>
          )}

          {activityError && (
            <p>{activityError}</p>
          )}

          {!activityLoading && !activityError && activities.length === 0 && (
            <div className="activity-item">
              <div className="activity-avatar purple-bg">
                <Activity size={18} />
              </div>
              <div>
                <strong>No activities yet</strong>
                <span>Workspace updates will appear here.</span>
              </div>
            </div>
          )}

          {!activityLoading && !activityError &&
            activities.slice(0, 5).map((item) => (
              <div className="activity-item" key={item._id}>
                <div className="activity-avatar purple-bg">
                  {getInitials(item.user?.name)}
                </div>

                <div>
                  <strong>{item.user?.name || "User"}</strong>
                  {" "}{item.description}

                  <span>{getActivityTime(item.createdAt)}</span>
                </div>
              </div>
            ))}

        </div>

        <div className="panel performance-panel">
          <div className="panel-heading">
            <div>
              <h3>Team Performance</h3>
              <p>Task completion overview</p>
            </div>

            <span className="period-btn">
              All tasks <ChevronDown size={14} />
            </span>
          </div>

          <div className="performance-number">
            <strong>
              {tasks.length
                ? Math.round((completedTasks.length / tasks.length) * 100)
                : 0}%
            </strong>
            <span className="positive">Completed</span>
          </div>

          <div className="performance-bar">
            <div
              style={{
                width: `${tasks.length
                  ? (completedTasks.length / tasks.length) * 100
                  : 0}%`
              }}
            />
          </div>

          <div className="performance-legend">
            <span><i></i> Completed</span>
            <span>{completedTasks.length} of {tasks.length} tasks</span>
          </div>
        </div>

      </section>

      <footer className="dashboard-footer">
        <span>© 2026 WorkSphere. All rights reserved.</span>
        <span>Built for better teamwork.</span>
      </footer>

    </div>
  );
}

export default Dashboard;
