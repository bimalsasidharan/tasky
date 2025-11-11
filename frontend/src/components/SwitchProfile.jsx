"use client";
import React, { useState, useEffect, useMemo } from "react";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";
import { HEADER_CONTENT } from "@/utils/constant";

const SwitchProfile = () => {
  const { user } = useSelector((state) => state.auth);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { request, response, loading } = useRequest();
  const [isLoading, setIsLoading] = useState(false);
  const [isProvider, setIsProvider] = useState(false);

  const handleSwitchProfile = () => {
    let data = {};
    if (user) {
      data.email = user.email;
      data.role = user.role;
    }

    request("POST", apis.SWITCH_PROFILE, data);
    setIsLoading(true);
  };

  useMemo(() => {
    if (user) {
      setIsProvider(user?.role === "provider");
    }
  }, [user]);

  useEffect(() => {
    if (response) {
      setIsLoading(false);
      if (response?.status === false) {
        toast.error(response.data?.message);
      } else {
        Cookies.set("token", response?.data?.token);
        Cookies.set("role", response?.data?.oppositeRole);
        setIsProvider(response?.data?.oppositeRole === "provider");
        window.location.reload();
        toast.success(response?.message);
      }
    }
  }, [response]);

  return (
    <div className="profile-switch">
      <div className="d-flex">
        <label className="form-check-label" htmlFor="flexSwitchCheckDefault">
          {HEADER_CONTENT[selected_languageCode]?.CUSTOMER}
        </label>
        <div className="form-check form-switch mx-2">
          <input
            type="checkbox"
            role="switch"
            id="flexSwitchCheckDefault"
            onClick={handleSwitchProfile}
            disabled={isLoading}
            className={`form-check-input ${isLoading ? "btn-disabled" : ""}`}
            defaultChecked={isProvider}
          />
        </div>
        <label className="form-check-label" htmlFor="flexSwitchCheckDefault">
          {HEADER_CONTENT[selected_languageCode]?.PROVIDER}
        </label>
      </div>
    </div>
  );
};

export default SwitchProfile;
