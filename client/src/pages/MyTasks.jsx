
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import TaskComments from "../components/TaskComments";

import {
  fetchTasks,
  createTaskAPI,
  updateTaskAPI,
  deleteTaskAPI,
} from "../features/tasks/taskSlice";

import { fetchProjects } from "../features/projects/projectSlice";

import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  closestCorners,
} from "@dnd-kit/core";

import { CSS } from "@dnd-kit/utilities";

import {
  Plus,
  Search,
  CalendarDays,
  CheckCircle2,
  Circle,
  ListTodo,
  LayoutGrid,
  X,
  Pencil,
  Trash2,
  ClipboardList,
  MessageSquare,
} from "lucide-react";

// DRAGGABLE TASK CARD
function DraggableTaskCard({ task, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
    >
      {children}
    </div>
  );
}

// DROP COLUMN
function DroppableColumn({ status, children }) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div
      ref={setNodeRef}
      className="tasks-board-column"
      style={{
        background: isOver ? "#f0efff" : undefined,
        transition: "background 0.2s ease",
      }}
    >
      {children}
    </div>
  );
}

const emptyForm = {
  title: "",
  description: "",
  projectId: "",
  dueDate: "",
  priority: "Medium",
  status: "To Do",
};

const statuses = ["To Do", "In Progress", "Review", "Completed"];

function MyTasks() {
  const dispatch = useDispatch();

  const tasks = useSelector((state) => state.tasks);
  const projects = useSelector((state) => state.projects);

  const workspaceId = localStorage.getItem("activeWorkspaceId");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("List");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  // COMMENTS PANEL STATE
  const [commentsTask, setCommentsTask] = useState(null);

  // LOAD TASKS AND PROJECTS
  useEffect(() => {
    if (workspaceId) {
      dispatch(fetchTasks(workspaceId));
      dispatch(fetchProjects(workspaceId));
    }
  }, [dispatch, workspaceId]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // GET PROJECT NAME
  function getProjectName(task) {
    if (task.project) return task.project;

    const project = projects.find(
      (item) =>
        (item.id || item._id) === task.projectId
    );

    return project?.name || "Unknown Project";
  }

  // GET ASSIGNEE ID
  function getAssigneeId(assignedTo) {
    if (!assignedTo) return null;

    if (typeof assignedTo === "object") {
      return assignedTo._id || null;
    }

    return assignedTo;
  }

  // FILTER TASKS
  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(searchText) ||
      getProjectName(task).toLowerCase().includes(searchText) ||
      (task.description || "").toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  // TASK COUNTS
  const todoCount = tasks.filter(
    (task) => task.status === "To Do"
  ).length;

  const progressCount = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  // INPUT CHANGE
  function handleInputChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // DRAG AND DROP
  async function handleDragEnd(event) {
    const { active, over } = event;

    if (!over || !workspaceId) return;

    const newStatus = over.id;

    if (!statuses.includes(newStatus)) return;

    const task = tasks.find(
      (item) => item.id === active.id
    );

    if (!task || task.status === newStatus) return;

    try {
      await dispatch(
        updateTaskAPI({
          taskId: task.id,
          workspaceId,
          taskData: {
            title: task.title,
            description: task.description,
            projectId: task.projectId,
            dueDate: task.dueDate || "",
            priority: task.priority,
            status: newStatus,
            assignedTo: getAssigneeId(task.assignedTo),
          },
        })
      ).unwrap();
    } catch (error) {
      alert(error || "Unable to update task status");
    }
  }

  // OPEN NEW TASK
  function openNewTaskModal() {
    if (!workspaceId) {
      alert("Please select a workspace first.");
      return;
    }

    if (projects.length === 0) {
      alert("Please create a project before creating a task.");
      return;
    }

    setEditingTask(null);

    setFormData({
      ...emptyForm,
      projectId: projects[0].id || projects[0]._id,
    });

    setShowModal(true);
  }

  // OPEN EDIT TASK
  function openEditModal(task) {
    setEditingTask(task);

    setFormData({
      title: task.title,
      description: task.description || "",
      projectId: task.projectId || "",
      dueDate: task.dueDate || "",
      priority: task.priority || "Medium",
      status: task.status || "To Do",
    });

    setShowModal(true);
  }

  // DELETE TASK
  async function handleDeleteTask(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      await dispatch(deleteTaskAPI(id)).unwrap();
    } catch (error) {
      alert(error || "Unable to delete task");
    }
  }

  // CREATE OR UPDATE TASK
  async function handleSubmit(e) {
    e.preventDefault();

    if (!workspaceId) {
      alert("Please select a workspace first.");
      return;
    }

    if (!formData.projectId) {
      alert("Please select a project.");
      return;
    }

    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      projectId: formData.projectId,
      dueDate: formData.dueDate || "",
      priority: formData.priority,
      status: formData.status,
      assignedTo: editingTask
        ? getAssigneeId(editingTask.assignedTo)
        : null,
    };

    if (!taskData.title) return;

    setSaving(true);

    try {
      if (editingTask) {
        await dispatch(
          updateTaskAPI({
            taskId: editingTask.id,
            workspaceId,
            taskData,
          })
        ).unwrap();
      } else {
        await dispatch(
          createTaskAPI({
            workspaceId,
            taskData,
          })
        ).unwrap();
      }

      closeModal();
      setFilter("All");
      setSearch("");
      setView("List");

      dispatch(fetchTasks(workspaceId));
    } catch (error) {
      alert(error || "Unable to save task");
    } finally {
      setSaving(false);
    }
  }

  // CLOSE MODAL
  function closeModal() {
    setShowModal(false);
    setFormData(emptyForm);
    setEditingTask(null);
  }

  // UPDATE TASK STATUS
  async function handleStatusChange(task, newStatus) {
    if (!workspaceId || task.status === newStatus) return;

    try {
      await dispatch(
        updateTaskAPI({
          taskId: task.id,
          workspaceId,
          taskData: {
            title: task.title,
            description: task.description,
            projectId: task.projectId,
            dueDate: task.dueDate || "",
            priority: task.priority,
            status: newStatus,
            assignedTo: getAssigneeId(task.assignedTo),
          },
        })
      ).unwrap();
    } catch (error) {
      alert(error || "Unable to update task status");
    }
  }

  return (
    <div className="tasks-page">

      {/* PAGE HEADER */}
      <div className="tasks-heading">
        <div>
          <h1>My Tasks</h1>
          <p>Organize, track and manage your daily work.</p>
        </div>

        <button
          className="primary-btn"
          onClick={openNewTaskModal}
        >
          <Plus size={18} />
          New Task
        </button>
      </div>

      {/* TASK STATISTICS */}
      <div className="tasks-stats">

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
          </div>
        </div>

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon">
            <Circle size={21} />
          </div>
          <div>
            <span>To Do</span>
            <h2>{todoCount}</h2>
          </div>
        </div>

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon">
            <ListTodo size={21} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="tasks-stat-card">
          <div className="tasks-stat-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>
        </div>

      </div>

      {/* TOOLBAR */}
      <div className="tasks-toolbar">

        <div className="tasks-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search tasks or projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="tasks-toolbar-right">

          <select
            className="tasks-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Tasks</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <div className="tasks-view-toggle">

            <button
              className={view === "List" ? "active" : ""}
              onClick={() => setView("List")}
              title="List view"
            >
              <ListTodo size={18} />
            </button>

            <button
              className={view === "Board" ? "active" : ""}
              onClick={() => setView("Board")}
              title="Board view"
            >
              <LayoutGrid size={18} />
            </button>

          </div>
        </div>
      </div>

      {/* LIST VIEW */}
      {view === "List" && (
        <div className="tasks-table-wrapper">

          <table className="tasks-table">
            <thead>
              <tr>
                <th>Task Name</th>
                <th>Project</th>
                <th>Due Date</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id}>

                  <td>
                    <div className="task-name-content">
                      <strong>{task.title}</strong>
                      <p>{task.description}</p>
                    </div>
                  </td>

                  <td>{getProjectName(task)}</td>

                  <td>
                    <span className="task-date">
                      <CalendarDays size={14} />
                      {task.date || "Not set"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`task-priority ${task.priority.toLowerCase()}`}
                    >
                      {task.priority}
                    </span>
                  </td>

                  <td>
                    <select
                      className="task-status-select"
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task, e.target.value)
                      }
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <div className="task-row-actions">

                      <button
                        type="button"
                        className="task-action-btn"
                        onClick={() => setCommentsTask(task)}
                        title="Comments"
                      >
                        <MessageSquare size={16} />
                      </button>

                      <button
                        className="task-action-btn edit"
                        onClick={() => openEditModal(task)}
                        title="Edit task"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="task-action-btn delete"
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan="6" className="tasks-empty">
                    No tasks found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      )}

      {/* KANBAN BOARD */}
      {view === "Board" && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragEnd={handleDragEnd}
        >
          <div className="tasks-board">

            {statuses.map((status) => {
              const columnTasks = filteredTasks.filter(
                (task) => task.status === status
              );

              return (
                <DroppableColumn
                  status={status}
                  key={status}
                >

                  <div className="tasks-board-title">
                    <h3>{status}</h3>
                    <span>{columnTasks.length}</span>
                  </div>

                  {columnTasks.map((task) => (
                    <DraggableTaskCard
                      task={task}
                      key={task.id}
                    >

                      <div className="tasks-board-card">

                        <span
                          className={`task-priority ${task.priority.toLowerCase()}`}
                        >
                          {task.priority}
                        </span>

                        <h4>{task.title}</h4>

                        {task.description && (
                          <p className="board-task-description">
                            {task.description}
                          </p>
                        )}

                        <p>{getProjectName(task)}</p>

                        <span className="task-date">
                          <CalendarDays size={14} />
                          {task.date || "Not set"}
                        </span>

                        <div className="task-row-actions">

                          <button
                            type="button"
                            className="task-action-btn"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCommentsTask(task);
                            }}
                            title="Comments"
                          >
                            <MessageSquare size={16} />
                          </button>

                          <button
                            className="task-action-btn edit"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(task);
                            }}
                            title="Edit task"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="task-action-btn delete"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTask(task.id);
                            }}
                            title="Delete task"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>

                      </div>

                    </DraggableTaskCard>
                  ))}

                  {columnTasks.length === 0 && (
                    <p className="tasks-empty">
                      No tasks here
                    </p>
                  )}

                </DroppableColumn>
              );
            })}

          </div>
        </DndContext>
      )}

      {/* ADD / EDIT TASK MODAL */}
      {showModal && (
        <div
          className="task-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="task-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="task-modal-header">

              <div>
                <h2>
                  {editingTask ? "Edit Task" : "Create New Task"}
                </h2>
                <p>
                  {editingTask
                    ? "Update your task details."
                    : "Add a new task to your workspace."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
              >
                <X size={20} />
              </button>

            </div>

            <form
              className="task-form"
              onSubmit={handleSubmit}
            >

              <div className="task-form-field">
                <label>Task Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter task title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="task-form-field">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Describe your task..."
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>

              <div className="task-form-field">
                <label>Project</label>
                <select
                  name="projectId"
                  value={formData.projectId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Project</option>

                  {projects.map((project) => (
                    <option
                      key={project.id || project._id}
                      value={project.id || project._id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-row">

                <div className="task-form-field">
                  <label>Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="task-form-field">
                  <label>Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>

              </div>

              <div className="task-form-field">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-actions">

                <button
                  type="button"
                  className="task-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="task-submit-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingTask
                      ? "Save Changes"
                      : "Create Task"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* TASK COMMENTS PANEL */}
      {commentsTask && (
        <TaskComments
          task={commentsTask}
          workspaceId={workspaceId}
          onClose={() => setCommentsTask(null)}
        />
      )}

    </div>
  );
}

export default MyTasks;
