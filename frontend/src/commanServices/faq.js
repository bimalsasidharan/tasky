import axiosInstance from "@/utils/AxiosInstance";
import { apis } from "@/apiEndpoints/apis";
export const getFaq = async (language) => {
  const response = await axiosInstance.get(
    `${apis.GET_FAQS}?language=${language}`
  );
  return response?.data?.faqs;
};

export const getAboutcontent = async (language) => {
  const response = await axiosInstance.get(
    `${apis.GET_ABOUTCONTENT}?language=${language}`
  );
  return response?.data?.faqs;
};
