import { apis } from "@/apiEndpoints/apis";
import axiosInstance from "@/utils/AxiosInstance";
import Cookies from "js-cookie";
const { createSlice, createAsyncThunk } = require("@reduxjs/toolkit");

export const getUserProfile = createAsyncThunk(
  "getUserProfile",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.GETUSERPROFILE);
      // Cookies.set("role", data.user?.role);
      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getNotificationCount = createAsyncThunk(
  "getNotificationCount",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.GET_NOTIFICATION_COUNT);

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    loading: "",
    error: "",
    notificationCount: 0,
    userSubscription_info: null,
    userPromotion_PlanInfo: null,
    socket: null,
    unseen_message_count: 0,
  },

  reducers: {
    setAuthUser: (state, action) => {
      state.user = action.payload;
    },
    setNotificationCount: (state, action) => {
      state.notificationCount = action.payload;
    },
    setUserSubscriptionInfo: (state, action) => {
      state.userSubscription_info = action.payload;
    },
    setUserPromotionInfo: (state, action) => {
      state.userPromotion_PlanInfo = action.payload;
    },
    setSocketConnection: (state, action) => {
      state.socket = action.payload;
    },
    setUnseenMessageCount: (state, action) => {
      if (action.payload?.type == "plus") {
        state.unseen_message_count += action.payload.data;
      }
      if (action.payload?.type == "less") {
        state.unseen_message_count -= action.payload.data;
      }
    },
    resetUnseenMessageCount: (state, action) => {
      state.unseen_message_count = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder.addCase(getUserProfile.pending, (state, action) => {
      state.loading = "getuser";
    });
    builder.addCase(getUserProfile.fulfilled, (state, action) => {
      state.loading = "";
      state.notificationCount = action.payload.notificationCount;
      state.user = action.payload.user;
      state.unseen_message_count = action.payload.count_unseen_message;
    });
    builder.addCase(getUserProfile.rejected, (state, action) => {
      state.loading = "";
      state.error = action.payload;
    });
  },
});

export const AuthActions = authSlice.actions;
const AuthReducer = authSlice.reducer;
export default AuthReducer;
