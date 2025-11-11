import { apis } from "@/apiEndpoints/apis";
import axiosInstance from "@/utils/AxiosInstance";

const { createSlice, createAsyncThunk } = require("@reduxjs/toolkit");

export const getCategory = createAsyncThunk(
  "getCategory",
  async (args, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(apis.FETCH_CATEGORY);

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getjobCategory = createAsyncThunk(
  "getjobCategory",
  async (args, { rejectWithValue }) => {
    try {
      let { language } = args;
      const { data } = await axiosInstance.get(
        `${apis.GET_JOB_CATEGORY}?language=${language}`
      );

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const getSubCategory = createAsyncThunk(
  "getSubCategory",
  async (args, { rejectWithValue }) => {
    try {
      let { category_id } = args;
      const { data } = await axiosInstance.get(
        `${apis.FETCH_SUBCATEGORY}?category_id=${category_id}`
      );

      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);
const categorySlice = createSlice({
  name: "category",
  initialState: {
    category: null,
    jobcategory: null,
    subcategory: null,
    loading: "",
    error: "",
  },
  reducers: {
    setAuthUser: (state, action) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getCategory.pending, (state, action) => {
      state.loading = "get-category";
    });
    builder.addCase(getCategory.fulfilled, (state, action) => {
      state.loading = "";
      state.category = action.payload.data;
    });
    builder.addCase(getCategory.rejected, (state, action) => {
      state.loading = "";
      state.error = action.payload;
    });

    builder.addCase(getSubCategory.pending, (state, action) => {
      state.loading = "get-sub-category";
    });
    builder.addCase(getSubCategory.fulfilled, (state, action) => {
      state.loading = "";
      state.subcategory = action.payload.data;
    });
    builder.addCase(getSubCategory.rejected, (state, action) => {
      state.loading = "";
      state.error = action.payload;
    });

    builder.addCase(getjobCategory.pending, (state, action) => {
      state.loading = "getjobCategory";
    });
    builder.addCase(getjobCategory.fulfilled, (state, action) => {
      state.loading = "";
      state.jobcategory = action.payload.data;
    });
    builder.addCase(getjobCategory.rejected, (state, action) => {
      state.loading = "";
      state.error = action.payload;
    });
  },
});

export const CatgoryActions = categorySlice.actions;
const CategoryReducer = categorySlice.reducer;
export default CategoryReducer;
