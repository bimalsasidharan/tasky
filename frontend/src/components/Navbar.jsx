"use client";
import UserDropdown from "./UserDropdown";
import SwitchProfile from "./SwitchProfile";
import { FRONTEND_URL } from "@/apiEndpoints/apis";
import LanguageOption from "./LanguageOption";
import LanguageOptionMobilview from "./LanguageOptionMobilview";
import { useDispatch, useSelector } from "react-redux";
import { HEADER_CONTENT } from "@/utils/constant";
import Link from "next/link";
import Cookies from "js-cookie";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Sidemenu from "./Sidemenu";
import { usePathname, useRouter } from "next/navigation";
import { SettingsActions } from "@/lib/slice/setting";
import { AuthActions } from "@/lib/slice/auth";
import CommanModal from "./Modals/CommanModal";

const Navbar = () => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const pathname = usePathname();
  const [type, setType] = useState("recieve_call");
  const { notificationCount } = useSelector((state) => state.auth);
  const { unseen_message_count, socket, user } = useSelector(
    (state) => state.auth
  );
  const router = useRouter();
  const dispatch = useDispatch();
  const [modalShow, setModalShow] = useState(false);
  const [callSenderData, setCallSenderData] = useState(null);
  const getLinkClass = (href) => (pathname === href ? "active" : "");

  useMemo(() => {
    const successCallback = (position) => {
      let coords = position.coords || null;
    
      if (coords) {
        Cookies.set("latitude", coords.latitude);
        Cookies.set("longitude", coords.longitude);
        dispatch(
          SettingsActions.updateLati_Longi_tude({
            latitude: coords.latitude,
            longitude: coords.longitude,
          })
        );
      }
    };

    const errorCallback = (error) => {
    };

    navigator.geolocation.getCurrentPosition(successCallback, errorCallback);
  }, [user]);

  useEffect(() => {
    if (socket) {
      const handleMsgReceive = () => {
        if (pathname != "/mychat") {
          dispatch(
            AuthActions.setUnseenMessageCount({ type: "plus", data: 1 })
          );
        }
      };

      const handleCallEnd = (data) => {
        console.log(data, "video-call-end-other-side");
        if (data?.key == "redirect") {
          router.push("/mychat");
        } else {
          router.push("/mychat");
          setCallSenderData(null);
          setModalShow(false);
        }
      };

      const handleCallOffer = (data) => {
        if (!/^\/mychat\/[^/]+$/.test(pathname)) {
          console.log(data, "check receiver data here");
          setCallSenderData(data);
          setModalShow(true);
        }
      };

      const handleCallReject = () => {
        router.push("/mychat");
        setCallSenderData(null);
        setModalShow(false);
      };

      socket.on("msg-receive", handleMsgReceive);
      // socket.on("video-call-offer-receive", (data) => {
      //   if (/^\/mychat\/[^/]+$/.test(pathname) == false) {
      //     console.log(data,"check reciver data here")
      //     setCallSenderData(data);
      //     setModalShow(true);
      //   }
      // });

      // socket.on("video-call-end-other-side", (data) => {

      //   console.log(data,"video-call-end-other-side")
      //   if (data?.key == "redirect") {
      //     router.push("/mychat");
      //   } else {
      //     setCallSenderData(null);
      //     setModalShow(false);
      //   }
      // });

      // socket.on("video-call-reject-other-side", (data) => {
      //   router.push("/mychat");
      //   setCallSenderData(null);
      //   setModalShow(false);
      // });
      const handleCallEndedss = (data) => {
        console.log(" Call ended automatically:", data);
        setTimeout(() => {
          router.push("/mychat");
        }, 10000);
      };
    
      socket.on("call-ended", handleCallEndedss);

    socket.on("msg-receive", handleMsgReceive);
    socket.on("video-call-offer-receive", handleCallOffer);
    socket.on("video-call-end-other-side", handleCallEnd);
    socket.on("video-call-reject-other-side", handleCallReject);

      return () => {
        // socket.off("msg-receive", handleMsgReceive);
        // socket.off("video-call-offer-receive", () => {
        //   setModalShow(true);
        // });
        // socket.off("video-call-end-other-side", (data) => {
        //   if (data?.key == "redirect") {
        //     router.push("/mychat");
        //   }else {
        //     setCallSenderData(null);
        //     setModalShow(false);
        //   }
        // });

        // socket.off("video-call-reject-other-side", (data) => {
        //   router.push("/mychat");
        //   setCallSenderData(null);
        //   setModalShow(false);
        // });

      socket.off("msg-receive", handleMsgReceive);
      socket.off("video-call-offer-receive", handleCallOffer);
      socket.off("video-call-end-other-side", handleCallEnd);
      socket.off("video-call-reject-other-side", handleCallReject);
      socket.off("call-ended", handleCallEndedss);
      };
    }
  }, [socket]);




  


  let token = Cookies.get("token");
  const [menu, setmenu] = useState("");
  const [togglebtn, settogglebtn] = useState("");

  const SwitchProfile = dynamic(() => import("./SwitchProfile"), {
    ssr: false,
  });

  console.log(type,"check type")
  return (
    <>
      <div>
        <header id="header">
          <div className="container-fluid">
            <div className="row">
              <div className="col-12">
                <nav className="navbar navbar-expand-lg">
                  <Link className="navbar-brand" href="/">
                    <img
                      src={`/assets/img/logo.png`}
                      alt="Tasky"
                      className="brand-logo"
                    />
                    <img
                      src={`/assets/img/mobile-logo.png`}
                      alt="Tasky"
                      className="logo-icon"
                    />
                  </Link>

                  {token ? <SwitchProfile /> : <div></div>}

                  <div
                    className="overlay"
                    style={{ display: menu === "" ? "none" : "" }}
                  ></div>
                  <div className={`collapse navbar-collapse ${menu}`}>
                    <button
                      onClick={() => {
                        settogglebtn(
                          togglebtn === "menu-opened" ? "" : "menu-opened"
                        );
                        setmenu(menu === "menu-show" ? "" : "menu-show");
                      }}
                      className="navbar-toggler menuClose-icon"
                      type="button"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M1.4 14L0 12.6L5.6 7L0 1.4L1.4 0L7 5.6L12.6 0L14 1.4L8.4 7L14 12.6L12.6 14L7 8.4L1.4 14Z"
                          fill="black"
                        />
                      </svg>
                    </button>
                    <ul className="navbar-nav ms-auto">
                      <li className="profile-switch-btn">
                        <div className="profile-switch">
                          {token ? <SwitchProfile /> : <div></div>}
                        </div>
                      </li>
                      <li
                        className={
                          pathname === "/" ? "nav-item active" : "nav-item"
                        }
                      >
                        <Link className="nav-link" href="/">
                          {HEADER_CONTENT[selected_languageCode]?.HOME}
                        </Link>
                      </li>
                      <li
                        className={
                          pathname === "/services"
                            ? "nav-item active"
                            : "nav-item"
                        }
                      >
                        <Link className="nav-link" href="/services">
                          {HEADER_CONTENT[selected_languageCode]?.SERVICES}
                        </Link>
                      </li>
                      <li
                        className={
                          pathname === "/help-support"
                            ? "nav-item active"
                            : "nav-item"
                        }
                      >
                        <Link className="nav-link" href="/help-support">
                          {
                            HEADER_CONTENT[selected_languageCode]
                              ?.HELP_AND_SUPPORT
                          }
                        </Link>
                      </li>
                      <li
                        className={
                          pathname === "/about" ? "nav-item active" : "nav-item"
                        }
                      >
                        <Link className="nav-link" href="/about">
                          {HEADER_CONTENT[selected_languageCode]?.ABOUT_US}
                        </Link>
                      </li>
                      {!token ? (
                        <li
                          className={
                            pathname === "/role"
                              ? "nav-item active"
                              : "nav-item"
                          }
                        >
                          <Link href={"/role"} className="nav-link">
                            {
                              HEADER_CONTENT[selected_languageCode]
                                ?.LOGIN_SIGNUP
                            }
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                    </ul>
                    <LanguageOption token={token} />
                    {token ? (
                      <Sidemenu
                        settogglebtn={settogglebtn}
                        togglebtn={togglebtn}
                        setmenu={setmenu}
                        menu={menu}
                      />
                    ) : null}
                    <div className="mobile_logo">
                      <img src="/assets/img/logo.png" alt="" />
                    </div>
                  </div>
                  <LanguageOptionMobilview />
                  <div className="msg-notify-element for_mobile">
                    <div className="message-link">
                      <Link href="/mychat">
                        <svg
                          width="26"
                          height="26"
                          viewBox="0 0 28 28"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14 1C6.84988 1 1 6.84991 1 14.0001C1 16.8168 1.93887 19.6336 3.6722 21.8722L1.79442 25.9889C1.64998 26.2778 1.7222 26.5666 1.93887 26.7833C2.08331 26.9278 2.22775 27 2.44444 27C2.51667 27 2.66111 27 2.73333 26.9278L6.99446 24.9777C9.08888 26.2778 11.4722 27 13.9278 27C21.0779 27 26.9278 21.1501 26.9278 13.9999C26.9278 6.84977 21.1501 1 14 1ZM14 25.5557C11.6889 25.5557 9.44997 24.8334 7.50023 23.5334C7.35578 23.4612 7.21134 23.389 7.06689 23.389C6.99467 23.389 6.85023 23.389 6.778 23.4612L3.88912 24.7612L5.11687 22.0168C5.26132 21.8001 5.18909 21.439 5.04465 21.2945C3.31132 19.2001 2.44465 16.6723 2.44465 14.0002C2.44465 7.64459 7.64465 2.44457 14.0002 2.44457C20.3557 2.44457 25.5557 7.64459 25.5557 14.0002C25.5557 20.3558 20.3555 25.5557 14 25.5557ZM9.66666 14.0001C9.66666 14.7945 9.01668 15.4445 8.22222 15.4445C7.42775 15.4445 6.77777 14.7945 6.77777 14.0001C6.77777 13.2056 7.42775 12.5556 8.22222 12.5556C9.01668 12.5556 9.66666 13.2056 9.66666 14.0001ZM15.4444 14.0001C15.4444 14.7945 14.7945 15.4445 14 15.4445C13.2055 15.4445 12.5555 14.7945 12.5555 14.0001C12.5555 13.2056 13.2055 12.5556 14 12.5556C14.7945 12.5556 15.4444 13.2056 15.4444 14.0001ZM21.2222 14.0001C21.2222 14.7945 20.5722 15.4445 19.7778 15.4445C18.9833 15.4445 18.3333 14.7945 18.3333 14.0001C18.3333 13.2056 18.9833 12.5556 19.7778 12.5556C20.5722 12.5556 21.2222 13.2056 21.2222 14.0001Z"
                            fill="currentColor"
                            stroke="currentColor"
                            strokeWidth="0.5"
                          />
                        </svg>
                        {unseen_message_count > 0 ? (
                          <span className="notification-counter">
                            {unseen_message_count}
                          </span>
                        ) : (
                          ""
                        )}
                      </Link>
                    </div>

                    <div className="notify-link">
                      <a href="/notification">
                        <svg
                          width="23"
                          height="27"
                          viewBox="0 0 23 27"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M3.38835 10.1825C3.38835 5.70375 7.02716 2.06494 11.5059 2.06494C15.9726 2.06494 19.6234 5.71577 19.6234 10.1825V13.658C19.6234 13.9164 19.6819 14.2946 19.7928 14.6987C19.9022 15.0979 20.0437 15.4527 20.1724 15.678L21.5513 17.9683C22.6404 19.7833 21.7698 22.1477 19.7636 22.8118C14.3953 24.6051 8.60308 24.605 3.23482 22.8114L3.23148 22.8103C2.2184 22.4674 1.45865 21.7584 1.11895 20.841C0.778861 19.9226 0.894553 18.8888 1.449 17.9673L2.83009 15.6735C2.8304 15.673 2.8307 15.6725 2.83101 15.672C2.9627 15.4505 3.10695 15.097 3.21828 14.696C3.32994 14.2938 3.38835 13.9161 3.38835 13.658V10.1825ZM11.5059 3.86884C8.02343 3.86884 5.19225 6.70001 5.19225 10.1825V13.658C5.19225 14.1335 5.09433 14.6818 4.95645 15.1785C4.81849 15.6755 4.62042 16.1932 4.37955 16.5972L4.37753 16.6006L2.99467 18.8973C2.99462 18.8974 2.99472 18.8972 2.99467 18.8973C2.6954 19.3948 2.67869 19.8584 2.8106 20.2146C2.9428 20.5717 3.25889 20.9147 3.8082 21.101C8.8054 22.7702 14.1962 22.77 19.1933 21.1005L19.196 21.0996C20.0989 20.8011 20.5025 19.7272 20.0049 18.897C20.0048 18.8968 20.005 18.8972 20.0049 18.897L18.6136 16.5861C18.3825 16.1857 18.1891 15.6716 18.0531 15.1758C17.9174 14.681 17.8195 14.1332 17.8195 13.658V10.1825C17.8195 6.71204 14.9763 3.86884 11.5059 3.86884Z"
                            fill="currentColor"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M8.44221 2.98608C8.92258 1.76029 10.1152 0.897949 11.5068 0.897949C12.8984 0.897949 14.091 1.76029 14.5714 2.98608C14.6968 3.30605 14.6294 3.66949 14.3977 3.9233C14.166 4.17711 13.8102 4.27718 13.4801 4.18136C13.1465 4.0845 12.8098 4.01141 12.4686 3.97005L12.4652 3.96964C11.4257 3.83969 10.4434 3.91682 9.53374 4.18127C9.20368 4.27722 8.84777 4.17722 8.61597 3.92341C8.38417 3.6696 8.31679 3.30611 8.44221 2.98608Z"
                            fill="currentColor"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M8.80011 22.3882C8.80011 23.1248 9.10654 23.8122 9.59423 24.2999C10.0819 24.7876 10.7693 25.094 11.506 25.094C12.9921 25.094 14.2118 23.8743 14.2118 22.3882H16.0157C16.0157 24.8706 13.9884 26.8979 11.506 26.8979C10.2703 26.8979 9.1298 26.3866 8.31868 25.5755C7.50755 24.7643 6.99622 23.6238 6.99622 22.3882H8.80011Z"
                            fill="currentColor"
                          />
                        </svg>
                      </a>
                      {notificationCount > 0 ? (
                        <span className="notification-counter">
                          {notificationCount}
                        </span>
                      ) : (
                        ""
                      )}
                    </div>
                  </div>

                  {/* <!--  ======= User DropDown =========  --> */}
                  {token ? <UserDropdown /> : null}

                  <button
                    onClick={() => {
                      settogglebtn(
                        togglebtn === "menu-opened" ? "" : "menu-opened"
                      );
                      setmenu(menu === "menu-show" ? "" : "menu-show");
                    }}
                    className={`navbar-toggler ${togglebtn}`}
                    type="button"
                  >
                    <span className="navbar-toggler-icon"></span>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </header>
      </div>
      {modalShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={type}
          show={modalShow}
          data={modalShow}
          callSenderData={callSenderData}
          heading={modalShow?.type == "view" ? "" : ""}
          onHide={() => setModalShow(false)}
        />
      )}
    </>
  );
};

export default Navbar;
