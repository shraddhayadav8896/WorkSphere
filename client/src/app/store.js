
import { configureStore } from "@reduxjs/toolkit";

import projectReducer from "../features/projects/projectSlice";
import taskReducer from "../features/tasks/taskSlice";
import teamReducer from "../features/team/teamSlice";
import authReducer from "../features/auth/authSlice";
import commentReducer from "../features/comments/commentSlice";
import notificationReducer from "../features/notifications/notificationSlice";
import workspaceReducer from "../features/workspaces/workspaceSlice";

export const store = configureStore({
  reducer: {
    projects: projectReducer,
    tasks: taskReducer,
    team: teamReducer,
    auth: authReducer,
    comments: commentReducer,
    notifications: notificationReducer,
  workspaces: workspaceReducer
  }
});
