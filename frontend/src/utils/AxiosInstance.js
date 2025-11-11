import axios from "axios";
import Cookies from "js-cookie";
import { BASEURL } from "@/apiEndpoints/apis";

// Function to create Axios instance with dynamic token
export const createAxiosInstance = () => {
  const axiosInstance = axios.create({
    baseURL: BASEURL,
    timeout: 5000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  axiosInstance.interceptors.request.use(
    (config) => {
      const token = Cookies.get("token");
      const lang_code = Cookies.get("lang_code");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        config.headers.Language = `${lang_code}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  return axiosInstance;
};

export const axiosInstanceForServerapi = axios.create({
  baseURL: BASEURL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});
// Exporting the Axios instance
const axiosInstance = createAxiosInstance();
export default axiosInstance;
