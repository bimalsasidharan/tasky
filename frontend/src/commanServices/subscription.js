import axiosInstance, {
  axiosInstanceForServerapi,
  createAxiosInstance,
} from "@/utils/AxiosInstance";
import { BASEURL, apis } from "@/apiEndpoints/apis";
let headers = {
  Authorization: "",
  Language: "",
};

export const getAllSubscription = async (token, lang_code) => {
  try {
    headers.Authorization = `Bearer ${token}`;
    headers.Language = lang_code;
    const response = await axiosInstanceForServerapi.get(
      `${apis.SUBSCRIPTION_PLAN}?`,
      { headers }
    );

    return response?.data?.data;
  } catch (err) {
    return [];
  }
};

export const getAllPromotionPlan = async (token, lang_code) => {
  try {
    headers.Authorization = `Bearer ${token}`;
    headers.Language = lang_code;

    const response = await axiosInstanceForServerapi.get(
      `${apis.GET_PROMOTION_PLAN}`,
      { headers }
    );
    return response?.data?.data;
  } catch (error) {
    return [];
  }
};
