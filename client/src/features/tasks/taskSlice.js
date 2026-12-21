
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/axios";

const statusToBackend = {
  "To Do": "todo",
  "In Progress": "in-progress",
  Review: "review",
  Completed: "completed",
};

const statusToFrontend = {
  todo: "To Do",
  "in-progress": "In Progress",
  review: "Review",
  completed: "Completed",
};

const priorityToBackend = {
  Low: "low",
  Medium: "medium",
  High: "high",
  Urgent: "urgent",
};

const priorityToFrontend = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

const formatTask = (task) => ({
  id: task._id,
  _id: task._id,
  title: task.title,
  description: task.description || "",
  project: task.project?.name || "",
  projectId: task.project?._id || task.project,
  date: task.dueDate
    ? new Date(task.dueDate).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "",
  dueDate: task.dueDate
    ? new Date(task.dueDate).toISOString().slice(0, 10)
    : "",
  priority: priorityToFrontend[task.priority] || "Medium",
  status: statusToFrontend[task.status] || "To Do",
  assignedTo: task.assignedTo || null,
});

export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (workspaceId, { rejectWithValue }) => {
    try {
      const response = await API.get("/tasks", {
        params: { workspaceId },
      });

      return (response.data.tasks || []).map(formatTask);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to fetch tasks"
      );
    }
  }
);

export const createTaskAPI = createAsyncThunk(
  "tasks/createTask",
  async ({ workspaceId, taskData }, { rejectWithValue }) => {
    try {
      const response = await API.post("/tasks", {
        title: taskData.title,
        description: taskData.description,
        workspaceId,
        projectId: taskData.projectId,
        status: statusToBackend[taskData.status] || "todo",
        priority: priorityToBackend[taskData.priority] || "medium",
        dueDate: taskData.dueDate || null,
        assignedTo: taskData.assignedTo || null,
      });

      return formatTask(response.data.task);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to create task"
      );
    }
  }
);

export const updateTaskAPI = createAsyncThunk(
  "tasks/updateTask",
  async ({ taskId, workspaceId, taskData }, { rejectWithValue }) => {
    try {
      const response = await API.put(`/tasks/${taskId}`, {
        workspaceId,
        title: taskData.title,
        description: taskData.description,
        status: statusToBackend[taskData.status] || "todo",
        priority: priorityToBackend[taskData.priority] || "medium",
        dueDate: taskData.dueDate || null,
        assignedTo: taskData.assignedTo || null,
      });

      return formatTask(response.data.task);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update task"
      );
    }
  }
);

export const deleteTaskAPI = createAsyncThunk(
  "tasks/deleteTask",
  async (taskId, { rejectWithValue }) => {
    try {
      await API.delete(`/tasks/${taskId}`);
      return taskId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to delete task"
      );
    }
  }
);

const taskSlice = createSlice({
  name: "tasks",
  initialState: [],
  reducers: {
    addTask: (state, action) => {
      state.unshift(action.payload);
    },
    updateTask: (state, action) => {
      const index = state.findIndex(
        (task) => task.id === action.payload.id
      );
      if (index !== -1) state[index] = action.payload;
    },
    deleteTask: (state, action) =>
      state.filter((task) => task.id !== action.payload),

    updateTaskStatus: (state, action) => {
      const task = state.find(
        (task) => task.id === action.payload.id
      );
      if (task) task.status = action.payload.status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.fulfilled, (state, action) => action.payload)
      .addCase(createTaskAPI.fulfilled, (state, action) => {
        state.unshift(action.payload);
      })
      .addCase(updateTaskAPI.fulfilled, (state, action) => {
        const index = state.findIndex(
          (task) => task.id === action.payload.id
        );
        if (index !== -1) state[index] = action.payload;
      })
      .addCase(deleteTaskAPI.fulfilled, (state, action) =>
        state.filter((task) => task.id !== action.payload)
      );
  },
});

export const {
  addTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
} = taskSlice.actions;

export default taskSlice.reducer;
