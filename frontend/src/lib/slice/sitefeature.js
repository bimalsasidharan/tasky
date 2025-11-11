import { apis } from "@/apiEndpoints/apis";
import axiosInstance from "@/utils/AxiosInstance";
import Cookies from "js-cookie";
const { createSlice, createAsyncThunk } = require("@reduxjs/toolkit");

export const getlanguages = createAsyncThunk(
  "getlanguage",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.GETLANGUAGE);

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const gethomepagedata = createAsyncThunk(
  "gethomepagedata",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(
        `${apis.GETHOMEPAGE_DATA}?language=${args.language}`
      );

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const siteCommanData = createAsyncThunk(
  "siteCommanData",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.ALL_SETTINGS);

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getAuthContentdata = createAsyncThunk(
  "getAuthContentdata",
  async (args, { rejectWithValue }) => {
    try {
      let { key, language_Id } = args;

      const { data } = await axiosInstance.get(
        `${apis.GETAUTHCONTENT}?key=${key}&language_Id=${language_Id}`
      );

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getAboutpagedata = createAsyncThunk(
  "getAboutpagedata",
  async (args, { rejectWithValue }) => {
    try {
      let { language } = args;
      const { data } = await axiosInstance.get(
        `${apis.GET_ABOUTCONTENT}?language=${language}`
      );

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getTeamData = createAsyncThunk(
  "getTeamData",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.GETTEAM_DATA);

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getCmspage = createAsyncThunk(
  "getCmspage",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.FETCH_TERMS);

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

const sitefeatureSlice = createSlice({
  name: "sitefeature",
  initialState: {
    language: null,
    selected_languageCode: Cookies.get("lang_code") ?? "en",
    selected_languageId: Cookies.get("lang_id") ?? "",
    homedata: null,
    aboutData: null,
    teamData: null,
    authcontentData: null,
    cmspage: null,
    siteCommanData: null,
  },
  reducers: {
    LanguageSelect: (state, action) => {
      state.selected_languageCode = action.payload?.selected_languageCode;
      state.selected_languageId = action.payload?.selected_languageId;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getlanguages.pending, (state, action) => {});
    builder.addCase(getlanguages.fulfilled, (state, action) => {
      state.language = action.payload.languages;
      Cookies.get("lang_id") ??
        Cookies.set("lang_id", action.payload.languages[0]?._id);
      Cookies.get("lang_code") ??
        Cookies.set("lang_code", action.payload.languages[0]?.code);
      state.selected_languageCode = Cookies.get("lang_code");
      state.selected_languageId =
        Cookies.get("lang_id") ?? action.payload.languages[0]?._id;
    });
    builder.addCase(getlanguages.rejected, (state, action) => {});

    builder.addCase(gethomepagedata.pending, (state, action) => {});
    builder.addCase(gethomepagedata.fulfilled, (state, action) => {
      state.homedata = action.payload.data.data ?? null;
    });
    builder.addCase(gethomepagedata.rejected, (state, action) => {});

    builder.addCase(getAboutpagedata.pending, (state, action) => {});
    builder.addCase(getAboutpagedata.fulfilled, (state, action) => {
      state.aboutData = action.payload.data ?? null;
    });
    builder.addCase(getAboutpagedata.rejected, (state, action) => {});

    builder.addCase(getTeamData.pending, (state, action) => {});
    builder.addCase(getTeamData.fulfilled, (state, action) => {
      state.teamData = action.payload.data.data ?? null;
    });
    builder.addCase(getTeamData.rejected, (state, action) => {});

    builder.addCase(getAuthContentdata.pending, (state, action) => {});
    builder.addCase(getAuthContentdata.fulfilled, (state, action) => {
      state.authcontentData = action.payload.data ?? null;
    });
    builder.addCase(getAuthContentdata.rejected, (state, action) => {});

    builder.addCase(getCmspage.pending, (state, action) => {});
    builder.addCase(getCmspage.fulfilled, (state, action) => {
      state.cmspage = action.payload.data ?? null;
    });
    builder.addCase(getCmspage.rejected, (state, action) => {});

    builder.addCase(siteCommanData.pending, (state, action) => {});
    builder.addCase(siteCommanData.fulfilled, (state, action) => {
      state.siteCommanData = action.payload?.prefixSettings ?? null;
    });
    builder.addCase(siteCommanData.rejected, (state, action) => {});
  },
});

export const SitefeatureActions = sitefeatureSlice.actions;
const SitefeatureReducer = sitefeatureSlice.reducer;
export default SitefeatureReducer;
