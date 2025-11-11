import { apis } from "@/apiEndpoints/apis";
import axiosInstance from "@/utils/AxiosInstance";
import Cookies from "js-cookie";
const { createSlice, createAsyncThunk } = require("@reduxjs/toolkit");

export const allSetting = createAsyncThunk(
  "allSetting",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.ALL_SETTINGS);

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

const settingsSlice = createSlice({
  name: "settings",
  initialState: {
    current_latitude: 0,
    current_longitude: 0,
    records_per_page: 0,
  },
  reducers: {
    updateLati_Longi_tude: (state, action) => {
      state.current_latitude = action.payload.latitude;
      state.current_longitude = action.payload.longitude;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(allSetting.fulfilled, (state, action) => {
      state.social = action.payload.Social;
      state.site = action.payload.Site;
      state.reading = action.payload.Reading;
      state.contact = action.payload.Contact;
      state.NDA = action.payload?.NDA;
      state.records_per_page =
        action.payload.Reading?.find(
          (it) => it?.key?.split(".")[1] == "records_per_page"
        )?.selected ?? 0;
    });
  },
});

export default settingsSlice.reducer;
export const SettingsActions = settingsSlice.actions;
