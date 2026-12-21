
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../api/axios";

const colors = [
  "#ede9ff",
  "#e0f2fe",
  "#fce7f3",
  "#dcfce7",
  "#fef3c7",
  "#e0e7ff",
];

const formatMember = (member, index) => {
  const user = member.user || {};
  const name = user.name || "Unknown User";

  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const roleMap = {
    owner: "Owner",
    admin: "Admin",
    manager: "Manager",
    member: "Member",
  };

  return {
    id: user._id,
    userId: user._id,
    name,
    email: user.email || "",
    role: roleMap[member.role] || member.role,
    backendRole: member.role,
    status: "Active",
    initials,
    color: colors[index % colors.length],
    avatar: user.avatar || "",
  };
};

// FETCH MEMBERS
export const fetchMembers = createAsyncThunk(
  "team/fetchMembers",
  async (workspaceId, { rejectWithValue }) => {
    try {
      const response = await API.get("/members", {
        params: { workspaceId },
      });

      return (response.data.members || []).map(formatMember);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to fetch members"
      );
    }
  }
);

// ADD MEMBER
export const addMemberAPI = createAsyncThunk(
  "team/addMember",
  async ({ workspaceId, email }, { rejectWithValue }) => {
    try {
      const response = await API.post("/members", {
        workspaceId,
        email,
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to add member"
      );
    }
  }
);

// UPDATE MEMBER ROLE
export const updateMemberAPI = createAsyncThunk(
  "team/updateMember",
  async ({ workspaceId, userId, role }, { rejectWithValue }) => {
    try {
      await API.put("/members/role", {
        workspaceId,
        userId,
        role: role.toLowerCase(),
      });

      return {
        userId,
        role,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to update member role"
      );
    }
  }
);

// REMOVE MEMBER
export const removeMemberAPI = createAsyncThunk(
  "team/removeMember",
  async ({ workspaceId, userId }, { rejectWithValue }) => {
    try {
      await API.delete("/members", {
        data: {
          workspaceId,
          userId,
        },
      });

      return userId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to remove member"
      );
    }
  }
);

const teamSlice = createSlice({
  name: "team",
  initialState: [],
  reducers: {
    addMember: (state, action) => {
      state.push(action.payload);
    },

    updateMember: (state, action) => {
      const index = state.findIndex(
        (member) => member.id === action.payload.id
      );

      if (index !== -1) {
        state[index] = action.payload;
      }
    },

    deleteMember: (state, action) =>
      state.filter((member) => member.id !== action.payload),

    toggleMemberStatus: (state, action) => {
      const member = state.find(
        (member) => member.id === action.payload
      );

      if (member) {
        member.status =
          member.status === "Active" ? "Inactive" : "Active";
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchMembers.fulfilled, (state, action) => action.payload)

      .addCase(updateMemberAPI.fulfilled, (state, action) => {
        const member = state.find(
          (item) => item.id === action.payload.userId
        );

        if (member) {
          const roleMap = {
            owner: "Owner",
            admin: "Admin",
            manager: "Manager",
            member: "Member",
          };

          member.backendRole = action.payload.role;
          member.role = roleMap[action.payload.role] || action.payload.role;
        }
      })

      .addCase(removeMemberAPI.fulfilled, (state, action) =>
        state.filter((member) => member.id !== action.payload)
      );
  },
});

export const {
  addMember,
  updateMember,
  deleteMember,
  toggleMemberStatus,
} = teamSlice.actions;

export default teamSlice.reducer;
