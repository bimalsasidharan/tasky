"use client";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import { AuthActions, getUserProfile } from "@/lib/slice/auth";
import Link from "next/link";
import Image from "next/image";
import { LOGIN_CONTENT, USER_DROPDWON_CONTENT } from "@/utils/constant";
import CommanModal from "./Modals/CommanModal";

const UserDropdown = () => {
  const dispatch = useDispatch();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [modalShow, setModalShow] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const { request, response } = useRequest();
  const token = Cookies.get("token");
  const logout = () => {
    Cookies.remove("token");
    Cookies.remove("role");
    localStorage.clear();
    sessionStorage.clear();
    setModalShow(false);
    toast.success(LOGIN_CONTENT[selected_languageCode].LOGOUT_SUCCESSFULLY);
    window.location.pathname = "/";
  };


  useEffect(() => {
    if (user && user?.role === "provider") {
      document?.body?.classList?.add("service_providerWrapper");
    } else {
      document?.body?.classList?.remove("service_providerWrapper");
    }
  }, [user]);

  return (
    <div className="nav-item dropdown user_dropdown" suppressHydrationWarning>
      <a
        className="nav-link dropdown-toggle"
        href="#"
        id="user-drop"
        role="button"
        data-bs-toggle="dropdown"
        aria-haspopup="true"
        aria-expanded="false"
      >
        <Image
          width={200}
          height={2000}
          src={user?.profilePic ? user?.profilePic : "/assets/img/avtar.jpeg"}
          alt="User"
        />

        <i className="fa fa-chevron-down"></i>
      </a>
      <div className="dropdown-menu" aria-labelledby="user-drop">
        <div className="user_info">
          <div className="user_name">
            <div>{user?.firstName}</div>
            <div className="user_email">
              <small>
                {USER_DROPDWON_CONTENT[selected_languageCode].LOGIN_AS}{" "}
                {user?.role == "customer"
                  ? USER_DROPDWON_CONTENT[selected_languageCode].ROLE_CUSTOMER
                  : USER_DROPDWON_CONTENT[selected_languageCode].ROLE_PROVIDER}
              </small>
            </div>
          </div>
          <ul>
            <li>
              <a href="/my-profile">
                <i className="ion-android-person"></i>{" "}
                {USER_DROPDWON_CONTENT[selected_languageCode].MY_PROFILE}
              </a>
            </li>
            <li>
              <a
                href="/login"
                onClick={(e) => {
                  e.preventDefault(); 
                  setModalShow(true);
                }}
              >
                <i className="ion-log-out"></i>{" "}
                {USER_DROPDWON_CONTENT[selected_languageCode].LOGOUT}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <CommanModal
        type={"logout"}
        show={modalShow}
        onHide={() => setModalShow(false)}
        onLogout={logout}
      />
    </div>
  );
};

export default UserDropdown;
