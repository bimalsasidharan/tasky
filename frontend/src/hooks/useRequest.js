import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";

import { BASEURL } from "@/apiEndpoints/apis";
import toast from "react-hot-toast";

import Cookies from "js-cookie";
const useRequest = (toNotLoad) => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  // const [timeUrl,setTimeUrl] = useState('')
  const { selected_languageCode, selected_languageId } = useSelector(
    (state) => state.site_feature
  );
  const logout = () => {
    Cookies.remove("token");
    Cookies.remove("role");
    toast.error("Your account been blocked. Please contact admin..");
    window.location.pathname = "/";
  };

  const token = Cookies.get("token");
  const lang_code = Cookies.get("lang_code");

  const dispatch = useDispatch();

  const startFetching = () => {
    setResponse(null);
    setLoading(true);
    setError(null);
  };

  const clear = () => {
    setResponse(null);
    setError(null);
  };

  const fetchedData = () => {
    setLoading(false);
    setError(null);
  };

  const requestData = (method, url, data) => {
    let config;
    if (token) {
      config = {
        method,
        url: `${BASEURL}/${url}`,
        headers: {
          Authorization: `Bearer ${token}`,
          Language: `${lang_code}`,
        },
        data,
      };
    } else {
      config = {
        method,
        url: `${BASEURL}/${url}`,
        headers: {
          Authorization: `Bearer ${token}`,
          Language: `${lang_code}`,
        },
        data,
      };
    }

    startFetching();

    axios(config)
      .then((res) => {
        const token = res.headers["access-token"];

        if (token) {
          //   dispatch(updateToken({ token }));
        }

        const url = "";

        if (url !== "/login") {
          localStorage.setItem("url", url);
        }

        fetchedData();
        setResponse(res.data);
        return res.data;
      })
      .catch((err) => {
        fetchedData();
        if (err.response) {
          if (err.response.status === 401) {
            logout();
          } else if (err.response.status === 404) {
          } else {
            toast.error(err.response.data.message);
          }
        } else if (err.request) {
          toast.error("Slow Network Speed. Try Again later.");
        } else {
          toast.error("Oops!! Unusual error occurred");
        }
      });
  };


  return {
    loading,
    error,
    request: requestData,
    clear,
    response,
    setError,
  };
};

export default useRequest;
