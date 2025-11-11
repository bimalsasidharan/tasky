"use client";
import React from "react";
import Cookies from "js-cookie";

import useRequest from "@/hooks/useRequest";
import Loader from "@/components/Loader";
import { io } from "socket.io-client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCmspage, siteCommanData } from "@/lib/slice/sitefeature";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import { AuthActions } from "@/lib/slice/auth";
import { SettingsActions, allSetting } from "@/lib/slice/setting";
import { HEADER_CONTENT, MY_PROFILE_CONTENT } from "@/utils/constant";

const Myapp = ({ children }) => {
  const dispatch = useDispatch();
  const { user, socket } = useSelector((state) => state.auth);
  const { authcontentData, selected_languageCode } = useSelector(
    (state) => state.site_feature
  );
  const { request, response } = useRequest();
  const token = Cookies.get("token");

  useEffect(() => {
    dispatch(getCmspage());

  }, [dispatch]);
  useEffect(() => {
    if (!user && token) {
      request("GET", apis.GETUSERPROFILE);
    }
    dispatch(siteCommanData());
  }, [token]);

  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setTimeout(() => setLoading(true), 1000);
  }, []);

  useEffect(() => {
    if (response) {
      if (response?.status == true) {
        let connection = io(BASEURL);
        connection.emit("user-join", {
          userid: response?.user?._id,
          role: response?.user.role,
        });
        dispatch(AuthActions.setSocketConnection(connection));

        dispatch(AuthActions.setAuthUser(response?.user));
        dispatch(AuthActions.setNotificationCount(response?.notificationCount));
        dispatch(
          AuthActions.setUserSubscriptionInfo(response?.userSubscriptionInfo)
        );
        dispatch(
          AuthActions.setUserPromotionInfo(response?.userPromotion_PlanInfo)
        );
        dispatch(
          AuthActions.setUnseenMessageCount({
            type: "plus",
            data: response?.count_unseen_message,
          })
        );
      }
    }
  }, [response]);
  const handleMouseOver = (e) => {
    e.target.stop();
  };

  const handleMouseOut = (e) => {
    e.target.start();
  };
  return (
    <>
      {loading ? (
        <div suppressHydrationWarning>
          {user &&
          !user?.sub_service_provider_parent_id &&
          user?.role == "provider" &&
          (!user?.services || !user?.services?.length) ? (
            <marquee
              class="marq"
              behavior="scroll"
              direction="left"
              onMouseOver={handleMouseOver}
              onMouseOut={handleMouseOut}
            >
              {MY_PROFILE_CONTENT[selected_languageCode]["PROFILE_ALERT"]}
              <a href="/my-profile" style={{ paddingLeft: "10px" }}>
                {HEADER_CONTENT[selected_languageCode]["Click here"]}
              </a>
            </marquee>
          ) : (
            ""
          )}

          {children}
        </div>
      ) : (
        <Loader />
      )}
    </>
  );
};

export default Myapp;
