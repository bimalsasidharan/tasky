import { configureStore } from "@reduxjs/toolkit";
import AuthReducer from "./slice/auth";
import CategoryReducer from "./slice/category";
import SitefeatureReducer from "./slice/sitefeature";
import SettingReducer from "./slice/setting"

export const store = configureStore({
  reducer: {
    auth: AuthReducer,
    category: CategoryReducer,
    site_feature: SitefeatureReducer,
    setting: SettingReducer,
  },
});
