
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/axios";

// Convert backend project into the format used by existing UI
const formatProject = (project) => {
  const ownerName = project.owner?.name || "User";
  const initials = ownerName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const statusMap = {
    planning: "Planning",
    "in-progress": "In Progress",
    completed: "Completed"
  };

  return {
    id: project._id,
    _id: project._id,
    name: project.name,
    description: project.description || "",
    category: project.category || "General",
    progress: project.status === "completed" ? 100 : 0,
    status: statusMap[project.status] || "Planning",
    due: project.dueDate
      ? new Date(project.dueDate).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric"
        })
      : "Not set",
    members: [initials],
    color: "purple",
    priority: project.priority || "medium"
  };
};

// FETCH PROJECTS
export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (workspaceId, { rejectWithValue }) => {
    try {
      const response = await API.get("/projects", {
        params: { workspaceId }
      });

      return (response.data.projects || []).map(formatProject);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to fetch projects"
      );
    }
  }
);

// CREATE PROJECT
export const createProjectAPI = createAsyncThunk(
  "projects/createProject",
  async ({ workspaceId, projectData }, { rejectWithValue }) => {
    try {
      const response = await API.post("/projects", {
        ...projectData,
        workspaceId,
        status: "planning",
        priority: "medium"
      });

      return formatProject(response.data.project);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to create project"
      );
    }
  }
);

// UPDATE PROJECT
export const updateProjectAPI = createAsyncThunk(
  "projects/updateProject",
  async ({ projectId, workspaceId, projectData }, { rejectWithValue }) => {
    try {
      const response = await API.put(`/projects/${projectId}`, {
        ...projectData,
        workspaceId
      });

      return formatProject(response.data.project);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update project"
      );
    }
  }
);

// DELETE PROJECT
export const deleteProjectAPI = createAsyncThunk(
  "projects/deleteProject",
  async ({ projectId, workspaceId }, { rejectWithValue }) => {
    try {
      await API.delete(`/projects/${projectId}`, {
        data: { workspaceId }
      });

      return projectId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to delete project"
      );
    }
  }
);

const projectSlice = createSlice({
  name: "projects",

  initialState: [],

  reducers: {
    addProject: (state, action) => {
      state.unshift(action.payload);
    },

    updateProject: (state, action) => {
      const index = state.findIndex(
        (project) => project.id === action.payload.id
      );

      if (index !== -1) {
        state[index] = action.payload;
      }
    },

    deleteProject: (state, action) => {
      return state.filter((project) => project.id !== action.payload);
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.fulfilled, (state, action) => {
        return action.payload;
      })

      .addCase(createProjectAPI.fulfilled, (state, action) => {
        state.unshift(action.payload);
      })

      .addCase(updateProjectAPI.fulfilled, (state, action) => {
        const index = state.findIndex(
          (project) => project.id === action.payload.id
        );

        if (index !== -1) {
          state[index] = action.payload;
        }
      })

      .addCase(deleteProjectAPI.fulfilled, (state, action) => {
        return state.filter(
          (project) => project.id !== action.payload
        );
      });
  }
});

export const { addProject, updateProject, deleteProject } =
  projectSlice.actions;

export default projectSlice.reducer;
