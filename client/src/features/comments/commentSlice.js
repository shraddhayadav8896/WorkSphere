
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/axios";

// FORMAT COMMENT
const formatComment = (comment) => ({
  id: comment._id,
  _id: comment._id,
  text: comment.text || "",
  user: comment.user,
  userId: comment.user?._id || comment.user,
  authorName: comment.user?.name || "User",
  email: comment.user?.email || "",
  avatar: comment.user?.avatar || "",
  mentions: comment.mentions || [],
  createdAt: comment.createdAt,
  updatedAt: comment.updatedAt,
});

// FETCH COMMENTS
export const fetchComments = createAsyncThunk(
  "comments/fetchComments",
  async (taskId, { rejectWithValue }) => {
    try {
      const response = await API.get("/comments", {
        params: { taskId },
      });

      return (response.data.comments || []).map(formatComment);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to fetch comments"
      );
    }
  }
);

// CREATE COMMENT
export const createCommentAPI = createAsyncThunk(
  "comments/createComment",
  async ({ taskId, text, mentions = [] }, { rejectWithValue }) => {
    try {
      const response = await API.post("/comments", {
        taskId,
        text,
        mentions,
      });

      return response.data.comment;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to create comment"
      );
    }
  }
);

// UPDATE COMMENT
export const updateCommentAPI = createAsyncThunk(
  "comments/updateComment",
  async ({ commentId, text }, { rejectWithValue }) => {
    try {
      const response = await API.put(`/comments/${commentId}`, {
        text,
      });

      return response.data.comment;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update comment"
      );
    }
  }
);

// DELETE COMMENT
export const deleteCommentAPI = createAsyncThunk(
  "comments/deleteComment",
  async (commentId, { rejectWithValue }) => {
    try {
      await API.delete(`/comments/${commentId}`);
      return commentId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to delete comment"
      );
    }
  }
);

// COMMENT SLICE
const commentSlice = createSlice({
  name: "comments",
  initialState: [],
  reducers: {
    clearComments: () => [],
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComments.fulfilled, (state, action) => action.payload)

      .addCase(deleteCommentAPI.fulfilled, (state, action) =>
        state.filter((comment) => comment.id !== action.payload)
      );
  },
});

export const { clearComments } = commentSlice.actions;

export default commentSlice.reducer;
