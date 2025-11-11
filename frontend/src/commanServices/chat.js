import { apis } from "@/apiEndpoints/apis";
import { axiosInstanceForServerapi } from "@/utils/AxiosInstance";

let headers = {
  Authorization: "",
  Language: "",
};

export const getFriendList = async (token, lang_code, search) => {
  try {
    headers.Authorization = `Bearer ${token}`;
    headers.Language = lang_code;

    const response = await axiosInstanceForServerapi.get(
      `${apis.GET_FRIEND_LIST}?search=${search ?? ""}`,
      { headers }
    );

    return response?.data?.data;
  } catch (error) {
  }
};

export const accessCall = async (token, lang_code,) => {
  try {
    headers.Authorization = `Bearer ${token}`;
    headers.Language = lang_code;

    const response = await axiosInstanceForServerapi.get(
      `${apis.ACCESS_VEDIO_CALL}`,
      { headers }
    );

    return response?.data;
  } catch (error) {
  }
};


