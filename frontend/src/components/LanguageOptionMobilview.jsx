"use client";
import React, { useEffect, useState } from "react";
import CommunnicationHead from "./CommunnicationHead";
import { useDispatch, useSelector } from "react-redux";
import { FRONTEND_URL, apis } from "@/apiEndpoints/apis";
import { SitefeatureActions, getlanguages } from "@/lib/slice/sitefeature";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

const LanguageOptionMobilview = () => {
  const dispatch = useDispatch();
  const { language, selected_languageCode } = useSelector(
    (state) => state.site_feature
  );
  const [languageName, setLanguageName] = useState(
    selected_languageCode ? selected_languageCode.toUpperCase() : "En"
  );
  useEffect(() => {
    if (!language) {
      dispatch(getlanguages());
    }
    selectLanguage(selected_languageCode, language);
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
  };
  return (
    <>
      <div className="extra_nav for_mobile">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item langugae_filter">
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
                          setLanguageName(
                            it.code.charAt(0).toUpperCase() + it.code.slice(1)
                          );
                          window.location.reload();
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
        </ul>
      </div>
    </>
  );
};

export default LanguageOptionMobilview;
