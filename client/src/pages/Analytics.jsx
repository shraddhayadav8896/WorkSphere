
import { useMemo, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Users,
  FolderKanban,
  ArrowUpRight,
  CalendarDays,
  Activity
} from "lucide-react";
import { useSelector } from "react-redux";
import "../App.css";

function Analytics() {
  const [period, setPeriod] = useState("Week");

  const projects = useSelector(state => state.projects || []);
  const tasks = useSelector(state => state.tasks || []);
  const members = useSelector(state => state.team || []);

  const getStatus = task =>
    String(task.status || "todo").toLowerCase().replaceAll("_", "-");

  const isCompleted = task =>
    ["completed", "done"].includes(getStatus(task));

  const isInProgress = task =>
    ["in-progress", "in progress", "review"].includes(getStatus(task));

  const isOverdue = task => {
    if (!task.dueDate && !task.due) return false;
    if (isCompleted(task)) return false;

    const due = new Date(task.dueDate || task.due);
    if (Number.isNaN(due.getTime())) return false;

    due.setHours(23, 59, 59, 999);
    return due < new Date();
  };

  const completedTasks = tasks.filter(isCompleted);
  const activeTasks = tasks.filter(task => !isCompleted(task));
  const inProgressTasks = tasks.filter(isInProgress);
  const overdueTasks = tasks.filter(isOverdue);

  const completionRate = tasks.length
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0;

  const priorityCounts = useMemo(() => {
    const priorities = ["High", "Medium", "Low", "Urgent"];

    return priorities.map(name => ({
      name,
      count: tasks.filter(task =>
        String(task.priority || "Medium").toLowerCase() ===
        name.toLowerCase()
      ).length
    }));
  }, [tasks]);

  const chartData = useMemo(() => {
    const now = new Date();

    const buckets = period === "Week"
      ? Array.from({ length: 7 }, (_, i) => {
          const date = new Date(now);
          date.setDate(now.getDate() - (6 - i));
          return {
            label: date.toLocaleDateString("en-US", { weekday: "short" }),
            date
          };
        })
      : period === "Month"
      ? Array.from({ length: 4 }, (_, i) => ({
          label: `Week ${i + 1}`,
          start: new Date(now.getFullYear(), now.getMonth(), i * 7 + 1),
          end: new Date(now.getFullYear(), now.getMonth(), (i + 1) * 7 + 1)
        }))
      : Array.from({ length: 12 }, (_, i) => ({
          label: new Date(now.getFullYear(), i, 1)
            .toLocaleDateString("en-US", { month: "short" }),
          month: i
        }));

    return buckets.map(bucket => {
      const matchesBucket = dateValue => {
        if (!dateValue) return false;

        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return false;

        if (period === "Week") {
          return date.toDateString() === bucket.date.toDateString();
        }

        if (period === "Month") {
          return date >= bucket.start && date < bucket.end;
        }

        return (
          date.getFullYear() === now.getFullYear() &&
          date.getMonth() === bucket.month
        );
      };

      const created = tasks.filter(task =>
        matchesBucket(task.createdAt)
      ).length;

      const completed = tasks.filter(task =>
        matchesBucket(task.updatedAt || task.completedAt) &&
        isCompleted(task)
      ).length;

      return {
        day: bucket.label,
        created,
        completed
      };
    });
  }, [tasks, period]);

  const maxChartValue = Math.max(
    1,
    ...chartData.flatMap(item => [item.created, item.completed])
  );

  const projectProgress = projects.map(project => {
    const relatedTasks = tasks.filter(task => {
      const projectValue = task.project?._id ||
        task.project?.id ||
        task.projectId ||
        task.project;

      return String(projectValue) === String(project._id || project.id) ||
        String(projectValue) === String(project.name);
    });

    const completed = relatedTasks.filter(isCompleted).length;

    const progress = relatedTasks.length
      ? Math.round((completed / relatedTasks.length) * 100)
      : Number(project.progress || 0);

    return {
      ...project,
      taskCount: relatedTasks.length,
      completed,
      progress
    };
  });

  const memberPerformance = members.map(member => {
    const memberId = member._id || member.id;

    const assignedTasks = tasks.filter(task => {
      const assigned = task.assignedTo ||
        task.assignee ||
        task.user ||
        task.assignedUser;

      const assignedId = assigned?._id ||
        assigned?.id ||
        assigned;

      const assignedName = assigned?.name;

      return (
        String(assignedId) === String(memberId) ||
        (assignedName && assignedName === member.name)
      );
    });

    return {
      ...member,
      completed: assignedTasks.filter(isCompleted).length,
      pending: assignedTasks.filter(task => !isCompleted(task)).length
    };
  });

  const stats = [
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: BarChart3,
      color: "purple"
    },
    {
      title: "Completed Tasks",
      value: completedTasks.length,
      icon: CheckCircle2,
      color: "green"
    },
    {
      title: "In Progress",
      value: inProgressTasks.length,
      icon: Clock3,
      color: "orange"
    },
    {
      title: "Overdue Tasks",
      value: overdueTasks.length,
      icon: AlertCircle,
      color: "red"
    }
  ];

  const priorityColors = {
    High: "#f06464",
    Medium: "#f5a623",
    Low: "#20b997",
    Urgent: "#9b59b6"
  };

  const getInitials = name => {
    if (!name) return "U";

    return name
      .split(" ")
      .map(word => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getTaskCountLabel = count =>
    `${count} ${count === 1 ? "task" : "tasks"}`;

  return (
    <div className="analytics-page">

      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">
            PERFORMANCE OVERVIEW
          </span>
          <h1>Analytics</h1>
          <p>Track your team's performance and project progress.</p>
        </div>

        <div className="analytics-heading-actions">
          <div className="analytics-date">
            <CalendarDays size={16} />
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              year: "numeric"
            })}
          </div>

          <select
            value={period}
            onChange={event => setPeriod(event.target.value)}
            className="analytics-period"
          >
            <option>Week</option>
            <option>Month</option>
            <option>Year</option>
          </select>
        </div>
      </div>

      <div className="analytics-stats">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div className="analytics-stat-card" key={stat.title}>
              <div className={`analytics-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div className="analytics-stat-content">
                <span>{stat.title}</span>
                <h2>{stat.value}</h2>
                <div className="analytics-stat-change">
                  <Activity size={15} />
                  <span>Current workspace data</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="analytics-main-grid">

        <section className="analytics-card completion-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Task Completion</h3>
              <p>Completed vs newly created tasks</p>
            </div>

            <span className="analytics-card-icon">
              <TrendingUp size={19} />
            </span>
          </div>

          <div className="analytics-chart-legend">
            <span>
              <i className="legend-dot completed-dot" />
              Completed
            </span>
            <span>
              <i className="legend-dot created-dot" />
              Created
            </span>
          </div>

          <div className="analytics-bar-chart">
            {chartData.map(item => (
              <div className="analytics-chart-column" key={item.day}>
                <div className="analytics-bars">

                  <div
                    className="analytics-bar created-bar"
                    style={{
                      height: `${(item.created / maxChartValue) * 150}px`
                    }}
                    title={`Created: ${item.created}`}
                  />

                  <div
                    className="analytics-bar completed-bar"
                    style={{
                      height: `${(item.completed / maxChartValue) * 150}px`
                    }}
                    title={`Completed: ${item.completed}`}
                  />

                </div>

                <span>{item.day}</span>
              </div>
            ))}
          </div>

          {tasks.length === 0 && (
            <p>No task data available for this workspace.</p>
          )}
        </section>

        <section className="analytics-card priority-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Task Priority</h3>
              <p>Distribution by priority</p>
            </div>

            <span className="analytics-card-icon">
              <AlertCircle size={19} />
            </span>
          </div>

          <div className="priority-total">
            <h2>{tasks.length}</h2>
            <span>Total tasks</span>
          </div>

          <div className="priority-list">
            {priorityCounts.map(item => (
              <div className="priority-item" key={item.name}>
                <div className="priority-label">
                  <span>
                    <i style={{
                      background: priorityColors[item.name]
                    }} />
                    {item.name}
                  </span>
                  <strong>{item.count}</strong>
                </div>

                <div className="priority-track">
                  <div
                    style={{
                      width: `${tasks.length
                        ? (item.count / tasks.length) * 100
                        : 0}%`,
                      background: priorityColors[item.name]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>

      <div className="analytics-main-grid lower-grid">

        <section className="analytics-card project-progress-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Project Progress</h3>
              <p>Track the completion of active projects</p>
            </div>

            <FolderKanban size={20} color="#6658e8" />
          </div>

          <div className="project-progress-list">

            {projectProgress.map(project => (
              <div
                className="project-progress-item"
                key={project._id || project.id || project.name}
              >
                <div className="project-progress-info">
                  <strong>{project.name}</strong>
                  <span>
                    {project.completed}/{project.taskCount} completed
                  </span>
                </div>

                <div className="project-progress-track">
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(0, project.progress))}%`,
                      background: "#6658e8"
                    }}
                  />
                </div>

                <div className="project-progress-percent">
                  {project.progress}%
                </div>
              </div>
            ))}

            {projects.length === 0 && (
              <p>No projects available.</p>
            )}

          </div>
        </section>

        <section className="analytics-card team-productivity-card">
          <div className="analytics-card-heading">
            <div>
              <h3>Team Productivity</h3>
              <p>Member-wise task performance</p>
            </div>

            <Users size={20} color="#6658e8" />
          </div>

          <div className="team-productivity-list">

            {memberPerformance.map(member => (
              <div
                className="team-productivity-item"
                key={member._id || member.id || member.name}
              >
                <div className="member-avatar">
                  {getInitials(member.name)}
                </div>

                <div className="member-productivity-info">
                  <strong>{member.name || "Team Member"}</strong>
                  <span>{member.role || "Member"}</span>
                </div>

                <div className="member-productivity-count">
                  <strong>{member.completed}</strong>
                  <span>Done</span>
                </div>
              </div>
            ))}

            {members.length === 0 && (
              <p>No team members available.</p>
            )}

          </div>
        </section>

      </div>

      <div className="analytics-footer">
        <div>
          <TrendingUp size={18} />
          <span>
            {completionRate}% of workspace tasks completed.
          </span>
        </div>

        <span>Live workspace data</span>
      </div>

    </div>
  );
}

export default Analytics;
