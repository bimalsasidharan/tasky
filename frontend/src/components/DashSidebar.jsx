"use client";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  DASH_SIDE_CONTENT,
  INPUT_EDIT_JOB_POST,
  JOB_CONTENT,
  LOGIN_CONTENT,
  MY_PROFILE_CONTENT,
} from "@/utils/constant";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CommanModal from "./Modals/CommanModal";

const DashSidebar = () => {
  const pathname = usePathname();
  const { user } = useSelector((state) => state.auth);
  const [modalShow, setModalShow] = useState(false);

  const { notificationCount } = useSelector((state) => state.auth);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { unseen_message_count } = useSelector((state) => state.auth);
  const [imagePreview, setImagePreview] = useState("/assets/img/userdummy.png");
  const activeClasses = (path) => {
    return pathname === path ? "dash-nav-li active" : "";
  };

  useMemo(() => {
    if (user) {
      setImagePreview(user.profilePic);
    }
  }, [user]);

  const logout = () => {
    Cookies.remove("token");
    Cookies.remove("role");
    localStorage.clear();
    sessionStorage.clear();

    toast.success(LOGIN_CONTENT[selected_languageCode].LOGOUT_SUCCESSFULLY);
    window.location.pathname = "/";
  };

  return (
    <>
      <div className="side_nav theia-sticky">
        <div className="dashboardSideBar dashboard-nav" id="sideMenu">
          <a href="" className="dashIconFold" id="foldBtn">
            <div className="folded">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="25"
                height="20"
                viewBox="0 0 25 20"
                fill="none"
              >
                <path
                  d="M24.814 10C24.814 10.2806 24.7026 10.5496 24.5042 10.748C24.3058 10.9464 24.0367 11.0578 23.7562 11.0578H1.05784C0.777286 11.0578 0.508218 10.9464 0.309834 10.748C0.11145 10.5496 0 10.2806 0 10C0 9.71944 0.11145 9.45038 0.309834 9.25199C0.508218 9.05361 0.777286 8.94216 1.05784 8.94216H23.7562C24.0367 8.94216 24.3058 9.05361 24.5042 9.25199C24.7026 9.45038 24.814 9.71944 24.814 10ZM1.05784 2.11569H23.7562C24.0367 2.11569 24.3058 2.00424 24.5042 1.80585C24.7026 1.60747 24.814 1.3384 24.814 1.05784C24.814 0.777286 24.7026 0.508219 24.5042 0.309835C24.3058 0.111451 24.0367 0 23.7562 0H1.05784C0.777286 0 0.508218 0.111451 0.309834 0.309835C0.11145 0.508219 0 0.777286 0 1.05784C0 1.3384 0.11145 1.60747 0.309834 1.80585C0.508218 2.00424 0.777286 2.11569 1.05784 2.11569ZM23.7562 17.8843H1.05784C0.777286 17.8843 0.508218 17.9958 0.309834 18.1942C0.11145 18.3925 0 18.6616 0 18.9422C0 19.2227 0.11145 19.4918 0.309834 19.6902C0.508218 19.8886 0.777286 20 1.05784 20H23.7562C24.0367 20 24.3058 19.8886 24.5042 19.6902C24.7026 19.4918 24.814 19.2227 24.814 18.9422C24.814 18.6616 24.7026 18.3925 24.5042 18.1942C24.3058 17.9958 24.0367 17.8843 23.7562 17.8843Z"
                  fill="white"
                />
              </svg>
            </div>
          </a>
          <div className="profile-details">
            <img
              src={imagePreview ? imagePreview : "/assets/img/userdummy.png"}
              className="user_profile_img"
              alt
            />
            <div className="MyUser_name">
              {" "}
              {user && user.firstName + " " + user.lastName}
            </div>
          </div>

          <nav className="dashboard-nav-list">
            {user?.role == "provider" ? (
              <div className="dash-nav-li">
                <Link
                  className="dashboard-nav-item subMenuLink collapsed"
                  href="javascript:void(0);"
                  data-bs-toggle="collapse"
                  data-bs-target="#historydash"
                >
                  <span className="icon_holder">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M3 0C1.34315 0 0 1.34315 0 3V6C0 7.65685 1.34315 9 3 9H6C7.65685 9 9 7.65685 9 6V3C9 1.34315 7.65685 0 6 0H3ZM2 3C2 2.44772 2.44772 2 3 2H6C6.55228 2 7 2.44772 7 3V6C7 6.55228 6.55228 7 6 7H3C2.44772 7 2 6.55228 2 6V3Z"
                        fill="white"
                      />
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M14 0C12.3431 0 11 1.34315 11 3V6C11 7.65685 12.3431 9 14 9H17C18.6569 9 20 7.65685 20 6V3C20 1.34315 18.6569 0 17 0H14ZM13 3C13 2.44772 13.4477 2 14 2H17C17.5523 2 18 2.44772 18 3V6C18 6.55228 17.5523 7 17 7H14C13.4477 7 13 6.55228 13 6V3Z"
                        fill="white"
                      />
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M0 14C0 12.3431 1.34315 11 3 11H6C7.65685 11 9 12.3431 9 14V17C9 18.6569 7.65685 20 6 20H3C1.34315 20 0 18.6569 0 17V14ZM3 13C2.44772 13 2 13.4477 2 14V17C2 17.5523 2.44772 18 3 18H6C6.55228 18 7 17.5523 7 17V14C7 13.4477 6.55228 13 6 13H3Z"
                        fill="white"
                      />
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M14 11C12.3431 11 11 12.3431 11 14V17C11 18.6569 12.3431 20 14 20H17C18.6569 20 20 18.6569 20 17V14C20 12.3431 18.6569 11 17 11H14ZM13 14C13 13.4477 13.4477 13 14 13H17C17.5523 13 18 13.4477 18 14V17C18 17.5523 17.5523 18 17 18H14C13.4477 18 13 17.5523 13 17V14Z"
                        fill="white"
                      />
                    </svg>
                  </span>
                  <span>
                    {MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD}
                  </span>
                  <span className="arrowIconSubmenu">
                    <svg
                      width="15"
                      height="9"
                      viewBox="0 0 15 9"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M0.244077 0.243753C0.569514 -0.0816849 1.09715 -0.0816849 1.42259 0.243752L7.5 6.32116L13.5774 0.243752C13.9028 -0.0816855 14.4305 -0.0816855 14.7559 0.243752C15.0814 0.569188 15.0814 1.09683 14.7559 1.42226L8.08926 8.08893C7.76382 8.41437 7.23618 8.41437 6.91074 8.08893L0.244077 1.42226C-0.0813596 1.09683 -0.0813596 0.569189 0.244077 0.243753Z"
                        fill="#CCD2E5"
                      />
                    </svg>
                  </span>
                </Link>
                <ul
                  className={
                    pathname.includes("dashboard")
                      ? "subMenuSide collapse show"
                      : "subMenuSide collapse"
                  }
                  id="historydash"
                  data-bs-parent="#accordionExample"
                >
                  <li className={`drop-items ${activeClasses("/dashboard")}`}>
                    <Link href="/dashboard" className="drop-link">
                      {MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD}
                    </Link>
                  </li>
                  {user?.role == "provider" ? (
                    <>
                      {" "}
                      <li
                        className={`drop-items ${activeClasses(
                          "/dashboard/profile-reach"
                        )}`}
                      >
                        <Link
                          href="/dashboard/profile-reach"
                          className="drop-link"
                        >
                          {
                            MY_PROFILE_CONTENT[selected_languageCode]
                              ?.PROFILE_REACH
                          }
                        </Link>
                      </li>
                      <li
                        className={`drop-items ${activeClasses(
                          "/dashboard/bid-insight"
                        )}`}
                      >
                        <Link
                          href="/dashboard/bid-insight"
                          className="drop-link"
                        >
                          {
                            MY_PROFILE_CONTENT[selected_languageCode]
                              ?.BIDINSIGTH
                          }
                        </Link>
                      </li>
                    </>
                  ) : (
                    ""
                  )}
                </ul>
              </div>
            ) : (
              ""
            )}

            <div
              className={
                pathname === "/my-profile"
                  ? "dash-nav-li active"
                  : "dash-nav-li "
              }
            >
              <a className="dashboard-nav-item" href="/my-profile">
                <span className="icon_holder">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M18 7C18 10.3137 15.3137 13 12 13C8.68629 13 6 10.3137 6 7C6 3.68629 8.68629 1 12 1C15.3137 1 18 3.68629 18 7ZM16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z"
                      fill="currentcolor"
                    />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12.0001 14C9.06495 14 6.9487 14.6088 5.43064 15.5217C3.90653 16.4383 3.05047 17.6224 2.57773 18.6581C2.17925 19.5311 2.36061 20.4207 2.89004 21.0546C3.39471 21.6587 4.1794 22 5.00005 22H19C19.8207 22 20.6053 21.6588 21.11 21.0546C21.6394 20.4208 21.8208 19.5311 21.4223 18.6582C20.9496 17.6225 20.0936 16.4383 18.5695 15.5218C17.0515 14.6088 14.9352 14 12.0001 14ZM4.39715 19.4886C4.7253 18.7697 5.3281 17.9172 6.46135 17.2357C7.60065 16.5506 9.34028 16 12.0001 16C14.6599 16 16.3995 16.5506 17.5388 17.2357C18.672 17.9172 19.2748 18.7697 19.6029 19.4886C19.6417 19.5735 19.64 19.6245 19.6361 19.6506C19.6316 19.6803 19.617 19.7222 19.5751 19.7724C19.4849 19.8804 19.2839 20 19 20H5.00005C4.71612 20 4.51516 19.8804 4.425 19.7724C4.38302 19.7222 4.36842 19.6803 4.36398 19.6506C4.36009 19.6245 4.3584 19.5735 4.39715 19.4886Z"
                      fill="currentcolor"
                    />
                  </svg>
                </span>
                <span>{DASH_SIDE_CONTENT[selected_languageCode]?.PROFILE}</span>
              </a>
            </div>

            <div
              className={
                pathname === "/my-jobs/submitted-jobs"
                  ? "dash-nav-li active"
                  : "dash-nav-li "
              }
            >
              <a
                className={
                  pathname === "/my-jobs/submitted-jobs"
                    ? "dashboard-nav-item  subMenuLink collapsed"
                    : "dashboard-nav-item  subMenuLink"
                }
                //className="dashboard-nav-item  subMenuLink collapsed"
                href="javascript:void(0);"
                data-bs-toggle="collapse"
                data-bs-target="#historySUbmenu"
              >
                <span className="icon_holder">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M10 4C9.44772 4 9 4.44772 9 5V6H15V5C15 4.44772 14.5523 4 14 4H10ZM17 6V5C17 3.34315 15.6569 2 14 2H10C8.34315 2 7 3.34315 7 5V6H4C2.34315 6 1 7.34315 1 9V19C1 20.6569 2.34315 22 4 22H20C21.6569 22 23 20.6569 23 19V9C23 7.34315 21.6569 6 20 6H17ZM4 8C3.44772 8 3 8.44772 3 9V19C3 19.5523 3.44772 20 4 20H20C20.5523 20 21 19.5523 21 19V9C21 8.44772 20.5523 8 20 8H4Z"
                      fill="currentcolor"
                      fillOpacity="0.8"
                    />
                  </svg>
                </span>
                <span>{DASH_SIDE_CONTENT[selected_languageCode]?.JOBS}</span>
                <span className="arrowIconSubmenu">
                  <svg
                    width="15"
                    height="9"
                    viewBox="0 0 15 9"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M0.244077 0.243753C0.569514 -0.0816849 1.09715 -0.0816849 1.42259 0.243752L7.5 6.32116L13.5774 0.243752C13.9028 -0.0816855 14.4305 -0.0816855 14.7559 0.243752C15.0814 0.569188 15.0814 1.09683 14.7559 1.42226L8.08926 8.08893C7.76382 8.41437 7.23618 8.41437 6.91074 8.08893L0.244077 1.42226C-0.0813596 1.09683 -0.0813596 0.569189 0.244077 0.243753Z"
                      fill="#CCD2E5"
                    />
                  </svg>
                </span>
              </a>
              <ul
                className={
                  pathname.includes("my-jobs") || pathname.includes("jobpost")
                    ? "subMenuSide collapse show"
                    : "subMenuSide collapse"
                }
                // className="subMenuSide collapse"
                id="historySUbmenu"
                data-bs-parent="#accordionExample"
              >
                {user?.role == "provider" ? (
                  <>
                    {user?.sub_role != "sub-provider" ? (
                      <>
                        <li
                          className={`drop-items ${activeClasses(
                            "/jobpost/new-jobs"
                          )}`}
                        >
                          <Link href="/jobpost/new-jobs" className="drop-link">
                            {JOB_CONTENT[selected_languageCode]?.NEW_JOBS}
                          </Link>
                        </li>
                        <li
                          className={`drop-items ${activeClasses(
                            "/jobpost/bid-submitted"
                          )}`}
                        >
                          <Link
                            href="/jobpost/bid-submitted"
                            className="drop-link"
                          >
                            {JOB_CONTENT[selected_languageCode]?.BID_SUBMITTED}
                          </Link>
                        </li>
                      </>
                    ) : (
                      ""
                    )}
                    <li
                      className={`drop-items ${activeClasses(
                        "/jobpost/job-in-process"
                      )}`}
                    >
                      <Link
                        href="/jobpost/job-in-process"
                        className="drop-link"
                      >
                        {JOB_CONTENT[selected_languageCode]?.JOBS_POSTED}
                      </Link>
                    </li>

                    <li
                      className={`drop-items ${activeClasses(
                        "/jobpost/job-completed"
                      )}`}
                    >
                      <Link href="/jobpost/job-completed" className="drop-link">
                        {JOB_CONTENT[selected_languageCode]?.JOBS_COMPLETED}
                      </Link>
                    </li>

                    <li className={`drop-items`}>
                      <Link href="/jobpost/job-cancelled" className="drop-link">
                        {JOB_CONTENT[selected_languageCode]?.JOBS_CANCLED}
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li
                      className={`drop-items ${activeClasses(
                        "/my-jobs/submitted-jobs"
                      )}`}
                    >
                      <Link
                        href="/my-jobs/submitted-jobs"
                        className="drop-link"
                      >
                        {JOB_CONTENT[selected_languageCode]?.JOBS_SUBMITTED}
                      </Link>
                    </li>
                    <li
                      className={`drop-items ${activeClasses(
                        "/my-jobs/job-in-process"
                      )}`}
                    >
                      <Link
                        href="/my-jobs/job-in-process"
                        className="drop-link"
                      >
                        {JOB_CONTENT[selected_languageCode]?.JOBS_POSTED}
                      </Link>
                    </li>

                    <li
                      className={`drop-items ${activeClasses(
                        "/my-jobs/job-completed"
                      )}`}
                    >
                      <Link href="/my-jobs/job-completed" className="drop-link">
                        {JOB_CONTENT[selected_languageCode]?.JOBS_COMPLETED}
                      </Link>
                    </li>
                  </>
                )}

                
              </ul>
            </div>
            {user?.sub_role != "sub-provider" ? (
              <>
                <div className="dash-nav-li">
                  <Link
                    className="dashboard-nav-item subMenuLink collapsed"
                    href="javascript:void(0);"
                    data-bs-toggle="collapse"
                    data-bs-target="#historySubmenu"
                  >
                    <span className="icon_holder">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clipPath="url(#clip0_390_3789)">
                          <path
                            d="M11 10.214C11 9.88365 11.3381 9.42833 12 9.42833C12.3707 9.42833 12.6673 9.58716 12.8349 9.78637C13.1905 10.209 13.8213 10.2634 14.2439 9.90784C14.6665 9.5523 14.7209 8.92148 14.3654 8.49885C14.0113 8.07796 13.537 7.76258 13 7.58677V6.99976C13 6.44747 12.5523 5.99976 12 5.99976C11.4477 5.99976 11 6.44747 11 6.99976V7.58982C9.88017 7.95972 9 8.93589 9 10.214C9 11.8561 10.4527 12.9998 12 12.9998C12.6619 12.9998 13 13.4552 13 13.7856C13 14.116 12.6619 14.5713 12 14.5713C11.6293 14.5713 11.3327 14.4125 11.1651 14.2132C10.8096 13.7906 10.1788 13.7362 9.75613 14.0918C9.33351 14.4473 9.27913 15.0781 9.63467 15.5008C9.98874 15.9216 10.463 16.237 11 16.4128V16.9999C11 17.5521 11.4477 17.9999 12 17.9999C12.5523 17.9999 13 17.5521 13 16.9999V16.4098C14.1198 16.0399 15 15.0637 15 13.7856C15 12.1435 13.5473 10.9998 12 10.9998C11.3381 10.9998 11 10.5444 11 10.214Z"
                            fill="currentcolor"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M20.2929 1.29289C20.6834 0.902369 21.3166 0.902369 21.7071 1.29289L23.7071 3.29289C24.0976 3.68342 24.0976 4.31658 23.7071 4.70711L21.7071 6.70711C21.3166 7.09763 20.6834 7.09763 20.2929 6.70711C19.9024 6.31658 19.9024 5.68342 20.2929 5.29289L20.5858 5H17.6573C19.6963 6.64996 21 9.17273 21 12C21 16.9706 16.9706 21 12 21H3.41421L3.70711 21.2929C4.09763 21.6834 4.09763 22.3166 3.70711 22.7071C3.31658 23.0976 2.68342 23.0976 2.29289 22.7071L0.292893 20.7071C-0.0976311 20.3166 -0.0976311 19.6834 0.292893 19.2929L2.29289 17.2929C2.68342 16.9024 3.31658 16.9024 3.70711 17.2929C4.09763 17.6834 4.09763 18.3166 3.70711 18.7071L3.41421 19H6.34267C4.30367 17.35 3 14.8273 3 12C3 7.02944 7.02944 3 12 3H20.5858L20.2929 2.70711C19.9024 2.31658 19.9024 1.68342 20.2929 1.29289ZM12 19C15.866 19 19 15.866 19 12C19 8.13401 15.866 5 12 5C8.13401 5 5 8.13401 5 12C5 15.866 8.13401 19 12 19Z"
                            fill="currentcolor"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_390_3789">
                            <rect width="24" height="24" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                    </span>

                    <span>
                      {DASH_SIDE_CONTENT[selected_languageCode]?.TRANSACTION}
                    </span>
                    <span className="arrowIconSubmenu">
                      <svg
                        width="15"
                        height="9"
                        viewBox="0 0 15 9"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M0.244077 0.243753C0.569514 -0.0816849 1.09715 -0.0816849 1.42259 0.243752L7.5 6.32116L13.5774 0.243752C13.9028 -0.0816855 14.4305 -0.0816855 14.7559 0.243752C15.0814 0.569188 15.0814 1.09683 14.7559 1.42226L8.08926 8.08893C7.76382 8.41437 7.23618 8.41437 6.91074 8.08893L0.244077 1.42226C-0.0813596 1.09683 -0.0813596 0.569189 0.244077 0.243753Z"
                          fill="#CCD2E5"
                        />
                      </svg>
                    </span>
                  </Link>
                  <ul
                    className={
                      pathname.includes("transaction") ||
                      pathname.includes("all-earning")
                        ? "subMenuSide collapse show"
                        : "subMenuSide collapse"
                    }
                    id="historySubmenu"
                    data-bs-parent="#accordionExample"
                  >
                    <li
                      className={`drop-items ${activeClasses("/transaction")}`}
                    >
                      <Link href="/transaction" className="drop-link">
                        {
                          DASH_SIDE_CONTENT[selected_languageCode]
                            ?.MY_TRANSACTIONS
                        }
                      </Link>
                    </li>
                    {user?.role == "provider" ? (
                      <li
                        className={`drop-items ${activeClasses(
                          "/transaction/all-earning"
                        )}`}
                      >
                        <Link
                          href="/transaction/all-earning"
                          className="drop-link"
                        >
                          {JOB_CONTENT[selected_languageCode]?.MY_EARNING}
                        </Link>
                      </li>
                    ) : (
                      ""
                    )}
                  </ul>
                </div>
              </>
            ) : (
              ""
            )}

            {user?.role == "provider" && user?.sub_role != "sub-provider" ? (
              <>
                <div className="dash-nav-li">
                  <Link
                    className="dashboard-nav-item subMenuLink collapsed"
                    href="javascript:void(0);"
                    data-bs-toggle="collapse"
                    data-bs-target="#historyPayout"
                  >
                    <span className="icon_holder">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 22 22"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M11.7071 16.7071C11.3166 17.0976 10.6834 17.0976 10.2929 16.7071L6.29289 12.7071C5.90237 12.3166 5.90237 11.6834 6.29289 11.2929C6.68342 10.9024 7.31658 10.9024 7.70711 11.2929L10 13.5858L10 6C10 5.44772 10.4477 5 11 5C11.5523 5 12 5.44772 12 6L12 13.5858L14.2929 11.2929C14.6834 10.9024 15.3166 10.9024 15.7071 11.2929C16.0976 11.6834 16.0976 12.3166 15.7071 12.7071L11.7071 16.7071Z"
                          fill="currentcolor"
                        />
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M6.99382e-07 19C7.71806e-07 20.6569 1.34315 22 3 22L19 22C20.6569 22 22 20.6569 22 19L22 3C22 1.34315 20.6569 -7.24233e-08 19 0L3 6.99382e-07C1.34315 7.71806e-07 -7.24233e-08 1.34315 0 3L6.99382e-07 19ZM3 20C2.44772 20 2 19.5523 2 19L2 3C2 2.44772 2.44772 2 3 2L19 2C19.5523 2 20 2.44772 20 3L20 19C20 19.5523 19.5523 20 19 20L3 20Z"
                          fill="currentcolor"
                        />
                      </svg>
                    </span>

                    <span>
                      {
                        DASH_SIDE_CONTENT[selected_languageCode]
                          ?.PAYOUT_MANAGEMENT
                      }
                    </span>
                    <span className="arrowIconSubmenu">
                      <svg
                        width="15"
                        height="9"
                        viewBox="0 0 15 9"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M0.244077 0.243753C0.569514 -0.0816849 1.09715 -0.0816849 1.42259 0.243752L7.5 6.32116L13.5774 0.243752C13.9028 -0.0816855 14.4305 -0.0816855 14.7559 0.243752C15.0814 0.569188 15.0814 1.09683 14.7559 1.42226L8.08926 8.08893C7.76382 8.41437 7.23618 8.41437 6.91074 8.08893L0.244077 1.42226C-0.0813596 1.09683 -0.0813596 0.569189 0.244077 0.243753Z"
                          fill="#CCD2E5"
                        />
                      </svg>
                    </span>
                  </Link>
                  <ul
                    className={
                      pathname.includes("bank-accounts") ||
                      pathname.includes("payouts")
                        ? "subMenuSide collapse show"
                        : "subMenuSide collapse"
                    }
                    id="historyPayout"
                    data-bs-parent="#accordionExample"
                  >
                    <li
                      className={`drop-items ${activeClasses(
                        "/bank-accounts"
                      )}`}
                    >
                      <Link href="/bank-accounts" className="drop-link">
                        {
                          INPUT_EDIT_JOB_POST[selected_languageCode]
                            ?.BANK_ACCOUNT
                        }
                      </Link>
                    </li>
                    {user?.role == "provider" ? (
                      <li className={`drop-items ${activeClasses("/payouts")}`}>
                        <Link href="/payouts" className="drop-link">
                          {INPUT_EDIT_JOB_POST[selected_languageCode]?.PAYOUTS}
                        </Link>
                      </li>
                    ) : (
                      ""
                    )}
                  </ul>
                </div>
              </>
            ) : (
              ""
            )}

            <div className={`dash-nav-li ${activeClasses("/mychat")}`}>
              <Link
                className="dashboard-nav-item my-chat-icon-box"
                href="/mychat"
              >
                <span className="icon_holder">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M4.37571 5.22313C3.26378 6.48668 3 8.27214 3 10.5C3 12.7227 3.25759 14.5943 4.09227 15.8984C4.864 17.1043 6.24939 18 9 18C9.31476 18 9.61115 18.1482 9.8 18.4L12 21.3333L14.2 18.4C14.3889 18.1482 14.6852 18 15 18C17.7506 18 19.136 17.1043 19.9077 15.8984C20.7424 14.5943 21 12.7227 21 10.5C21 8.27214 20.7362 6.48668 19.6243 5.22313C18.5309 3.98061 16.3892 3 12 3C7.61079 3 5.46912 3.98061 4.37571 5.22313ZM2.87429 3.90187C4.53087 2.01939 7.38921 1 12 1C16.6108 1 19.4691 2.01939 21.1257 3.90187C22.7638 5.76332 23 8.22786 23 10.5C23 12.7773 22.7576 15.1557 21.5923 16.9766C20.4291 18.794 18.471 19.8807 15.5069 19.9907L13.6 22.5333C12.8 23.6 11.2 23.6 10.4 22.5333L8.49306 19.9907C5.52903 19.8807 3.57092 18.794 2.40773 16.9766C1.24241 15.1557 1 12.7773 1 10.5C1 8.22786 1.23622 5.76332 2.87429 3.90187Z"
                      fill="currentcolor"
                    />
                  </svg>
                </span>

                {unseen_message_count > 0 ? (
                  <span className="notification-counter">
                    {unseen_message_count}
                  </span>
                ) : (
                  ""
                )}
                <span>{DASH_SIDE_CONTENT[selected_languageCode]?.CHAT}</span>
              </Link>
            </div>
            <div className={`dash-nav-li ${activeClasses("/notification")}`}>
              <Link className="dashboard-nav-item" href="/notification">
                <span className="icon_holder">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12.0201 2.91016C8.71009 2.91016 6.02009 5.60016 6.02009 8.91016V11.8002C6.02009 12.4102 5.76009 13.3402 5.45009 13.8602L4.30009 15.7702C3.59009 16.9502 4.08009 18.2602 5.38009 18.7002C9.69009 20.1402 14.3401 20.1402 18.6501 18.7002C19.8601 18.3002 20.3901 16.8702 19.7301 15.7702L18.5801 13.8602C18.2801 13.3402 18.0201 12.4102 18.0201 11.8002V8.91016C18.0201 5.61016 15.3201 2.91016 12.0201 2.91016Z"
                      stroke="currentcolor"
                      strokeWidth="1.5"
                      strokeMiterlimit="10"
                      strokeLinecap="round"
                    />
                    <path
                      d="M13.8699 3.20043C13.5599 3.11043 13.2399 3.04043 12.9099 3.00043C11.9499 2.88043 11.0299 2.95043 10.1699 3.20043C10.4599 2.46043 11.1799 1.94043 12.0199 1.94043C12.8599 1.94043 13.5799 2.46043 13.8699 3.20043Z"
                      stroke="currentcolor"
                      strokeWidth="1.5"
                      strokeMiterlimit="10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M15.02 19.0596C15.02 20.7096 13.67 22.0596 12.02 22.0596C11.2 22.0596 10.44 21.7196 9.90002 21.1796C9.36002 20.6396 9.02002 19.8796 9.02002 19.0596"
                      stroke="currentcolor"
                      strokeWidth="1.5"
                      strokeMiterlimit="10"
                    />
                  </svg>
                  {notificationCount > 0 ? (
                    <span className="notification-counter">
                      {notificationCount}
                    </span>
                  ) : (
                    ""
                  )}
                  {/* <span className="notification-counter">99</span> */}
                </span>
                <span>
                  {DASH_SIDE_CONTENT[selected_languageCode]?.NOTIFICATION}
                </span>
              </Link>
            </div>
            {user?.role == "provider" && user?.sub_role != "sub-provider" ? (
              <div
                className={`dash-nav-li ${activeClasses(
                  "/sub-service-provider"
                )}`}
              >
                <Link
                  className="dashboard-nav-item"
                  href="/sub-service-provider"
                >
                  <span className="icon_holder">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M11.9999 0C10.3061 0 8.92807 1.37803 8.92807 3.07186C8.92807 4.76569 10.3061 6.14367 11.9999 6.14367C13.6938 6.14367 15.0718 4.76569 15.0718 3.07186C15.0718 1.37803 13.6938 0 11.9999 0ZM11.9999 4.73742C11.0815 4.73742 10.3343 3.99028 10.3343 3.07186C10.3343 2.15344 11.0815 1.40625 11.9999 1.40625C12.9184 1.40625 13.6655 2.15344 13.6655 3.07186C13.6656 3.99028 12.9184 4.73742 11.9999 4.73742ZM5.84393 2.59875C4.41602 2.59875 3.25427 3.76045 3.25427 5.18836C3.25427 6.61627 4.41598 7.77797 5.84393 7.77797C7.27183 7.77797 8.43354 6.61627 8.43354 5.18836C8.43354 3.76045 7.27179 2.59875 5.84393 2.59875ZM5.84393 6.37167C5.19143 6.37167 4.66052 5.84081 4.66052 5.18831C4.66052 4.53581 5.19138 4.00495 5.84393 4.00495C6.49643 4.00495 7.02729 4.53581 7.02729 5.18831C7.02729 5.84081 6.49638 6.37167 5.84393 6.37167Z"
                        fill="white"
                      />
                      <path
                        d="M20.4628 8.34003H16.9421C16.5134 7.66114 15.7569 7.20898 14.8963 7.20898H9.10377C8.24319 7.20898 7.48667 7.66114 7.05796 8.34003H3.53727C2.39628 8.34003 1.46802 9.2683 1.46802 10.4093V15.5142L4.45189 15.8301C4.59259 16.2803 4.77359 16.7168 4.99269 17.1345L3.10592 19.4682L5.99975 22.362L8.33352 20.4752C8.75117 20.6943 9.18772 20.8752 9.63786 21.016L9.9538 23.9999H14.0464L14.3623 21.016C14.8124 20.8753 15.2489 20.6943 15.6666 20.4752L18.0003 22.3621L20.8942 19.4682L19.0073 17.1345C19.2264 16.7169 19.4074 16.2803 19.5481 15.8302L22.532 15.5142V10.4094C22.532 9.2683 21.6037 8.34003 20.4628 8.34003ZM8.09155 9.62745C8.09155 9.06931 8.54563 8.61523 9.10377 8.61523H14.8963C15.4544 8.61523 15.9085 9.06931 15.9085 9.62745V12.7648H8.09155V9.62745ZM14.5119 14.171C14.2041 15.269 13.195 16.0768 12 16.0768C10.8051 16.0768 9.79592 15.269 9.48814 14.171H14.5119ZM2.87427 10.4093C2.87427 10.0437 3.17169 9.74623 3.53727 9.74623H6.68525V12.7648H2.87427V10.4093ZM18.4332 14.534L18.316 15.0146C18.159 15.6582 17.9038 16.2738 17.5594 16.8397L17.3024 17.2624L19.0052 19.3685L17.9007 20.4731L15.7945 18.7703L15.3718 19.0272C14.8059 19.3716 14.1903 19.6268 13.5467 19.7839L13.0662 19.901L12.781 22.5936H11.219L10.9338 19.901L10.4533 19.7838C9.8097 19.6268 9.19412 19.3716 8.62822 19.0272L8.20555 18.7703L6.09941 20.4731L4.99485 19.3685L6.69767 17.2624L6.4407 16.8397C6.0963 16.2738 5.8411 15.6582 5.68405 15.0146L5.56686 14.534L2.87427 14.249V14.171H8.04772C8.38128 16.0507 10.026 17.4831 12 17.4831C13.974 17.4831 15.6187 16.0507 15.9523 14.171H21.1257V14.249H21.1257L18.4332 14.534ZM21.1258 12.7648H17.3148V9.74623H20.4628C20.8283 9.74623 21.1258 10.0437 21.1258 10.4093V12.7648Z"
                        fill="white"
                      />
                      <path
                        d="M18.1561 2.59863C16.7282 2.59863 15.5665 3.76034 15.5665 5.18824C15.5665 6.61615 16.7282 7.77785 18.1561 7.77785C19.584 7.77785 20.7457 6.61615 20.7457 5.18824C20.7457 3.76034 19.584 2.59863 18.1561 2.59863ZM18.1561 6.3716C17.5036 6.3716 16.9728 5.84074 16.9728 5.18824C16.9728 4.53574 17.5036 4.00484 18.1561 4.00484C18.8086 4.00484 19.3395 4.5357 19.3395 5.1882C19.3395 5.8407 18.8086 6.3716 18.1561 6.3716Z"
                        fill="white"
                      />
                    </svg>
                  </span>
                  <span>
                    {MY_PROFILE_CONTENT[selected_languageCode]?.MANAGE_PROVIDER}
                  </span>
                </Link>
              </div>
            ) : (
              ""
            )}

            {user?.sub_role != "sub-provider" ? (
              <div
                className={`dash-nav-li ${activeClasses("/subscription-plan")}`}
              >
                <Link className="dashboard-nav-item" href="/subscription-plan">
                  <span className="icon_holder">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M13.6936 3.74193C13.5506 3.20846 13.0023 2.89188 12.4688 3.03482L4.74144 5.10537C4.20797 5.24831 3.89139 5.79665 4.03433 6.33012L7.6578 19.8531C7.80074 20.3865 8.34908 20.7031 8.88254 20.5602L16.6099 18.4896C17.1434 18.3467 17.46 17.7984 17.3171 17.2649L13.6936 3.74193ZM15.5422 2.9617C15.0125 1.52185 13.462 0.698153 11.9512 1.10297L4.2238 3.17352C2.6234 3.60234 1.67365 5.24736 2.10248 6.84775L5.72595 20.3707C6.15477 21.9711 7.79978 22.9209 9.40018 22.492L17.1276 20.4215C18.3446 20.0954 19.1854 19.0659 19.3298 17.8876C19.3461 17.8499 19.3603 17.8107 19.3722 17.7703L22.2534 7.93803C22.727 6.32182 21.7777 4.6325 20.1509 4.19661L15.5422 2.9617ZM18.4555 13.7863L20.3341 7.3756C20.492 6.83687 20.1755 6.27376 19.6333 6.12846L16.1538 5.19614L18.4555 13.7863Z"
                        fill="currentcolor"
                        fillOpacity="0.8"
                      />
                    </svg>
                  </span>
                  <span>
                    {DASH_SIDE_CONTENT[selected_languageCode]?.SUBSCRIPTION}
                  </span>
                </Link>
              </div>
            ) : (
              ""
            )}
            <div
              className={
                pathname === "/setting" ? "dash-nav-li active" : "dash-nav-li "
              }
            >
              <Link className="dashboard-nav-item" href="/setting">
                <span className="icon_holder">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 7C9.23858 7 7 9.23858 7 12C7 14.7614 9.23858 17 12 17C14.7614 17 17 14.7614 17 12C17 9.23858 14.7614 7 12 7ZM9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12Z"
                      fill="currentcolor"
                    />
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M11.9998 0C10.343 0 8.99982 1.34315 8.99982 3V3.5124C7.94579 3.88495 6.98255 4.44786 6.15122 5.15921L5.70552 4.90188C4.27065 4.07346 2.43588 4.56508 1.60745 5.99996C0.779021 7.43484 1.27065 9.26961 2.70552 10.098L3.15005 10.3547C3.05133 10.8887 2.99982 11.4387 2.99982 12C2.99982 12.5657 3.05213 13.1198 3.15235 13.6577L2.70171 13.912C1.25595 14.7277 0.753514 16.5663 1.58351 18.0039C2.41087 19.4369 4.24613 19.9234 5.67467 19.0883L6.12968 18.8223C6.96478 19.5414 7.93406 20.1103 8.99553 20.4861L8.99126 20.9738C8.97666 22.6408 10.324 24 11.9911 24C13.6376 24 14.9765 22.6728 14.9909 21.0263L14.9956 20.4891C16.0505 20.1168 17.0146 19.5539 17.8466 18.8423L18.2608 19.0839C19.6965 19.9212 21.5393 19.4318 22.3703 17.9924C23.1961 16.562 22.7104 14.7332 21.2836 13.901L20.8492 13.6476C20.9482 13.1129 20.9998 12.5621 20.9998 12C20.9998 11.4379 20.9482 10.8872 20.8492 10.3524L21.2837 10.099C22.7104 9.26686 23.1961 7.438 22.3703 6.00762C21.5393 4.56826 19.6964 4.07884 18.2608 4.9162L17.8467 5.15772C17.0157 4.44708 16.0531 3.88469 14.9998 3.5124V3C14.9998 1.34315 13.6567 0 11.9998 0ZM10.9998 3C10.9998 2.44772 11.4475 2 11.9998 2C12.5521 2 12.9998 2.44772 12.9998 3V4.25204C12.9998 4.70832 13.3087 5.10674 13.7506 5.22047C15.0006 5.54222 16.1171 6.20155 16.9962 7.09734C17.3184 7.42565 17.823 7.49182 18.219 7.25767L18.4319 7.13175L18.437 7.1287L19.2684 6.64382C19.747 6.3647 20.3612 6.52784 20.6382 7.00762C20.9135 7.48441 20.7516 8.09402 20.276 8.3714L19.439 8.85958L19.2339 8.96997C18.8224 9.19143 18.6191 9.6684 18.7444 10.1186C18.9106 10.7161 18.9998 11.3468 18.9998 12C18.9998 12.6521 18.9109 13.2818 18.7452 13.8785C18.6215 14.3237 18.819 14.7957 19.2229 15.0202L19.4332 15.1371L20.276 15.6287C20.7516 15.906 20.9135 16.5156 20.6382 16.9924C20.3612 17.4722 19.747 17.6354 19.2684 17.3563L18.4319 16.8683C18.4233 16.8634 18.4147 16.8585 18.4061 16.8538L18.1813 16.7315C17.7893 16.5181 17.3034 16.5904 16.9904 16.9086C16.1122 17.8014 14.9979 18.4585 13.7506 18.7795C13.3087 18.8933 12.9998 19.2917 12.9998 19.748V19.9956L12.991 21.0088C12.9861 21.5576 12.5399 22 11.9911 22C11.4354 22 10.9863 21.5469 10.9912 20.9913L10.9998 20.0088V19.748C10.9998 19.2917 10.691 18.8933 10.2491 18.7795C8.99055 18.4556 7.86744 17.7895 6.98564 16.8845C6.66501 16.5554 6.16138 16.4871 5.76473 16.719L4.66534 17.3617C4.19403 17.6372 3.58853 17.4767 3.31556 17.0039C3.04173 16.5296 3.20749 15.923 3.68448 15.6539L4.78653 15.0321C5.18755 14.8058 5.38224 14.335 5.25813 13.8916C5.09003 13.291 4.99982 12.6569 4.99982 12C4.99982 11.3498 5.0882 10.7219 5.25301 10.1268C5.3739 9.6903 5.1863 9.22704 4.79575 8.99764L4.57803 8.86973L3.70552 8.36598C3.22723 8.08984 3.06336 7.47825 3.3395 6.99996C3.61564 6.52167 4.22723 6.35779 4.70552 6.63393L5.55515 7.12447L5.75229 7.24847C6.15062 7.49902 6.66975 7.43795 6.99906 7.10179C7.87883 6.20373 8.99693 5.54275 10.2491 5.22047C10.691 5.10674 10.9998 4.70832 10.9998 4.25204V3Z"
                      fill="currentcolor"
                    />
                  </svg>
                </span>
                <span>{DASH_SIDE_CONTENT[selected_languageCode]?.SETTING}</span>
              </Link>
            </div>

            {user?.sub_role != "sub-provider" ? (
              <div
                className={`dash-nav-li ${activeClasses(
                  "/my-profile/referal"
                )}`}
              >
                <Link className="dashboard-nav-item" href="/my-profile/referal">
                  <span className="icon_holder">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M2.43927 19.599L2.61834 20.1765H11.0346V18.5336H3.85046C3.26397 16.0152 3.94985 13.5 5.74137 11.7093C6.40467 11.0419 7.19382 10.5128 8.06308 10.1525C8.93235 9.79224 9.86445 9.60805 10.8054 9.61059C12.1279 9.61059 13.4216 9.97365 14.5437 10.6604L14.5995 10.694L15.2443 11.0883L16.1011 9.68698L15.4004 9.2582C14.9051 8.96307 14.3817 8.71764 13.8381 8.52549L13.8594 8.50989C14.9273 7.63097 15.6091 6.29206 15.6091 4.80529C15.6091 2.15211 13.4569 0 10.812 0C8.1588 0 6.00668 2.15211 6.00668 4.80529C6.00668 6.29206 6.68846 7.63097 7.7563 8.50989L7.76452 8.51564C6.56787 8.95348 5.48108 9.64698 4.57988 10.5478C2.21174 12.9151 1.41167 16.2969 2.43927 19.599ZM7.64952 4.80529C7.64952 3.06389 9.06236 1.64284 10.812 1.64284C12.5534 1.64284 13.9662 3.06389 13.9662 4.80529C13.9662 6.5467 12.5534 7.96775 10.812 7.96775H10.8038C9.96645 7.96558 9.16418 7.63143 8.57288 7.03859C7.98158 6.44575 7.64952 5.64261 7.64952 4.80529Z"
                        fill="currentcolor"
                      />
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M20.332 16.1995H17.6296C17.7281 15.9284 17.8021 15.6573 17.8431 15.3206C17.876 15.0906 17.8924 14.8277 17.8924 14.5156V14.4991C17.8924 14.2116 17.8185 13.9406 17.7035 13.6941C17.5146 13.2752 17.2106 12.9138 16.9231 12.6263C16.4385 12.1417 15.7074 12.1006 15.1817 12.536C14.6971 12.9467 14.6971 13.497 14.6971 13.8256C14.6971 13.8995 14.6971 13.9652 14.6889 14.0391L14.6725 14.3102C14.4507 14.7866 14.2042 15.0248 13.8428 15.3863C13.6293 15.5916 12.6436 16.7252 12.6436 16.7252V23.0008H19.987L21.9913 18.5323C22.172 17.9984 22.0899 17.3987 21.7531 16.9305C21.5899 16.706 21.3763 16.5229 21.1295 16.396C20.8827 16.269 20.6096 16.2017 20.332 16.1995ZM18.9274 21.358H14.2864V17.3166L14.385 17.1934C14.5985 16.9388 14.8039 16.7416 14.9928 16.5609C15.3296 16.2323 15.6746 15.9038 15.9703 15.3698C16.0689 15.2056 16.1592 15.0331 16.2414 14.8277C16.2332 15.0413 16.2085 15.2138 16.1674 15.3781C16.1017 15.6163 16.0032 15.8463 15.8635 16.183L15.1817 17.8423H20.332C20.3485 17.8423 20.3895 17.8423 20.4224 17.8916C20.4388 17.908 20.447 17.9409 20.4552 17.9409L18.9274 21.358Z"
                        fill="currentcolor"
                      />
                    </svg>
                  </span>
                  <span>
                    {DASH_SIDE_CONTENT[selected_languageCode]?.REFFERAL}
                  </span>
                </Link>
              </div>
            ) : (
              ""
            )}

            <div className="dash-nav-li">
              <a
                className="dashboard-nav-item"
                onClick={(e) => {
                  setModalShow(true);
                }}
              >
                <span className="icon_holder">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M22.1402 11.9692C22.1399 11.9323 22.1363 11.8951 22.1291 11.8586C22.1248 11.838 22.1174 11.8188 22.1114 11.7988C22.1061 11.7816 22.1022 11.7638 22.0953 11.747C22.0852 11.7223 22.0718 11.7002 22.0588 11.6774C22.0526 11.6664 22.0478 11.6544 22.0406 11.6436C22.018 11.6097 21.9923 11.5783 21.9635 11.5495L17.9186 7.50452C17.6841 7.27004 17.3044 7.27004 17.0702 7.50452C16.8357 7.73876 16.8357 8.11868 17.0702 8.35291L20.0922 11.3755H9.5008C9.16936 11.3755 8.9008 11.644 8.9008 11.9755C8.9008 12.3069 9.16936 12.5755 9.5008 12.5755H20.0927L17.0697 15.598C16.8352 15.8323 16.8352 16.2122 17.0697 16.4464C17.1868 16.5636 17.3404 16.6221 17.494 16.6221C17.6476 16.6221 17.801 16.5636 17.9183 16.4464L21.9652 12.4C21.9688 12.3964 21.971 12.3921 21.9746 12.3885C21.9983 12.3636 22.0204 12.3374 22.0396 12.3088C22.0511 12.2918 22.059 12.2733 22.0686 12.2551C22.0773 12.2388 22.0876 12.2229 22.0946 12.2056C22.1037 12.1838 22.1092 12.1612 22.1154 12.1389C22.1198 12.1238 22.1258 12.1092 22.1289 12.0936C22.1366 12.0547 22.1409 12.0153 22.1409 11.976C22.1409 11.9736 22.1402 11.9712 22.1402 11.9692ZM13.7757 13.536C13.4442 13.536 13.1757 13.8045 13.1757 14.136V17.351C13.1757 19.6668 11.2914 21.551 8.97568 21.551H7.31992C5.00416 21.551 3.11992 19.6668 3.11992 17.351V6.6002C3.11992 4.28444 5.00416 2.4002 7.31992 2.4002H8.97568C11.2914 2.4002 13.1757 4.28444 13.1757 6.6002V9.6158C13.1757 9.94724 13.4442 10.2158 13.7757 10.2158C14.1071 10.2158 14.3757 9.94724 14.3757 9.6158V6.6002C14.3757 3.62276 11.9531 1.2002 8.97568 1.2002H7.31992C4.34248 1.2002 1.91992 3.62276 1.91992 6.6002V17.351C1.91992 20.3284 4.34248 22.751 7.31992 22.751H8.97568C11.9531 22.751 14.3757 20.3284 14.3757 17.351V14.136C14.3757 13.8045 14.1071 13.536 13.7757 13.536Z"
                      fillRule="evenodd"
                      clipRule="evenodd"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <span>{DASH_SIDE_CONTENT[selected_languageCode]?.LOGOUT}</span>
              </a>
            </div>
          </nav>
        </div>
      </div>

      <CommanModal
        type={"logout"}
        show={modalShow}
        onHide={() => setModalShow(false)}
        onLogout={logout}
      />
    </>
  );
};
export default DashSidebar;
