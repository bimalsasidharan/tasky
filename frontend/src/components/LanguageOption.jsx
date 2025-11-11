"use client";
import React, { useEffect, useState } from "react";
import CommunnicationHead from "./CommunnicationHead";
import { useDispatch, useSelector } from "react-redux";
import { FRONTEND_URL, apis } from "@/apiEndpoints/apis";
import { SitefeatureActions, getlanguages } from "@/lib/slice/sitefeature";
import { LANG_OPT_CONTENT } from "@/utils/constant";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CommanModal from "./Modals/CommanModal";
const LanguageOption = ({ token }) => {
  const dispatch = useDispatch();
  const { language, selected_languageCode } = useSelector(
    (state) => state.site_feature
  );

  const { user } = useSelector((state) => state.auth);

  const [modalShow, setModalShow] = useState(false);

  const [languageName, setLanguageName] = useState(
    selected_languageCode ? selected_languageCode.toUpperCase() : "En"
  );

  const [isProvider, setIsProvider] = useState(
    Cookies.get("role") === "provider"
  );
  useEffect(() => {
    if (!language) {
      dispatch(getlanguages());
    }
  }, [language]);

  const selectLanguage = (selected_languageCode, selected_languageId) => {
    if (selected_languageCode === "ar") {
      document.documentElement.setAttribute("dir", "rtl");
    } else {
      document.documentElement.removeAttribute("dir");
    }
    Cookies.set("lang_id", selected_languageId);
    Cookies.set("lang_code", selected_languageCode);
    if (typeof selected_languageId == "string") {
      dispatch(
        SitefeatureActions.LanguageSelect({
          selected_languageCode,
          selected_languageId,
        })
      );
    }
    window.location.reload();
  };

  return (
    <>
      <div className="extra_nav">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item langugae_filter for_desktop">
            <div className="dropdown">
              <button
                className="dropdown-toggle nav-link dropdown-toggle lang_drop"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span className="flag_ico">
                  <img
                    src={`${
                      "en" == languageName.toLowerCase()
                        ? "/assets/img/en.png"
                        : "/assets/img/ar.png"
                    }`}
                    alt="img"
                  />
                </span>{" "}
                <span className="language_title">
                  {languageName}
                  <i className="far fa-chevron-down"></i>
                </span>
              </button>
              <ul className="dropdown-menu lang_dropdown">
                {language?.length &&
                  language.map((it, i) => {
                    return (
                      <li
                        onClick={() => {
                          setLanguageName(it.code.toUpperCase());

                          selectLanguage(it.code, it._id);
                        }}
                        key={i}
                      >
                        <a className="dropdown-item lang_country" href="#">
                          <span className="flag_ico">
                            <img
                              src={`${
                                "en" == it.code.toLowerCase()
                                  ? "/assets/img/en.png"
                                  : "/assets/img/ar.png"
                              }`}
                              alt="English"
                            />
                          </span>{" "}
                          {it.name}
                        </a>
                      </li>
                    );
                  })}
              </ul>
            </div>
          </li>
          {token && <CommunnicationHead />}
          {!isProvider ? (
            <li className="nav-item m-0">
              <Link
                className="nav-link header_filled_btn"
                onClick={(e) => {
                  if (!user) {
                    e.preventDefault();
                    sessionStorage.setItem("role", "customer");
                    sessionStorage.setItem(
                      "afterloginRedirectUrl",
                      "/create-post"
                    );
                    setModalShow(true);
                  }
                  if (typeof window !== "undefined") {
                    sessionStorage.removeItem("booknowinfo");
                  }
                }}
                href="/create-post"
              >
                {LANG_OPT_CONTENT[selected_languageCode]?.BUTTON}
              </Link>
            </li>
          ) : (
            ""
          )}
        </ul>
      </div>

      <CommanModal
        type={"refer"}
        show={modalShow}
        onHide={() => setModalShow(false)}
      />
    </>
  );
};

export default LanguageOption;
