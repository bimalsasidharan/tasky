import { apis } from "@/apiEndpoints/apis";
import { axiosInstanceForServerapi } from "@/utils/AxiosInstance";

let headers = {
  Authorization: "",
  Language: "",
};

export const getProviderList = async (
  token,
  lang_code,
  lat,
  long,
  page,
  page_size,
  search,
  start_price,
  end_price,
  rating
) => {
  try {
    headers.Authorization = `Bearer ${token}`;
    headers.Language = lang_code;

    const response = await axiosInstanceForServerapi.get(
      `${
        apis.GET_FEATURES_SERVICE
      }?latitude=${lat}&longitude=${long}&key=page&page=${page}&page_size=${page_size}&search=${
        search ?? ""
      }&start_price=${start_price ?? ""}&end_price=${end_price ?? ""}&rating=${
        rating ?? ""
      }`,
      { headers }
    );

    return response?.data;
  } catch (error) {
  }
};
