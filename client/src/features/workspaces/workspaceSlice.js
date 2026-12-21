
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/axios";

export const fetchWorkspaces = createAsyncThunk(
  "workspaces/fetchWorkspaces",
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get("/workspaces");
      return response.data.workspaces || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch workspaces"
      );
    }
  }
);

export const createWorkspace = createAsyncThunk(
  "workspaces/createWorkspace",
  async (workspaceData, { rejectWithValue }) => {
    try {
      const response = await API.post("/workspaces", workspaceData);
      return response.data.workspace;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create workspace"
      );
    }
  }
);

const workspaceSlice = createSlice({
  name: "workspaces",
  initialState: {
    workspaces: [],
    activeWorkspaceId: localStorage.getItem("activeWorkspaceId") || null,
    loading: false,
    error: null
  },
  reducers: {
    setActiveWorkspace: (state, action) => {
      state.activeWorkspaceId = action.payload;
      if (action.payload) {
        localStorage.setItem("activeWorkspaceId", action.payload);
      } else {
        localStorage.removeItem("activeWorkspaceId");
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkspaces.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkspaces.fulfilled, (state, action) => {
        state.loading = false;
        state.workspaces = action.payload;

        const activeExists = action.payload.some(
          (workspace) => workspace._id === state.activeWorkspaceId
        );

        if (!activeExists) {
          state.activeWorkspaceId = action.payload[0]?._id || null;

          if (state.activeWorkspaceId) {
            localStorage.setItem(
              "activeWorkspaceId",
              state.activeWorkspaceId
            );
          } else {
            localStorage.removeItem("activeWorkspaceId");
          }
        }
      })
      .addCase(fetchWorkspaces.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createWorkspace.fulfilled, (state, action) => {
        state.workspaces.unshift(action.payload);
        state.activeWorkspaceId = action.payload._id;
        localStorage.setItem("activeWorkspaceId", action.payload._id);
      })
      .addCase(createWorkspace.rejected, (state, action) => {
        state.error = action.payload;
      });
  }
});

export const { setActiveWorkspace } = workspaceSlice.actions;

export default workspaceSlice.reducer;
