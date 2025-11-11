"use client";
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { Controller, useForm } from "react-hook-form";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import { SitefeatureActions, getlanguages } from "@/lib/slice/sitefeature";
import Cookies from "js-cookie";
import useConfirmationPromt from "../warnings/AlertModal";
import Swal from "sweetalert2";
import { redirect, useRouter } from "next/navigation";
import { AuthActions } from "@/lib/slice/auth";
import { SETTING_CONTENT } from "@/utils/constant";
import DeleteAccountModal from "../Modals/DeleteAccountModal";

const SettingContents = () => {
  const dispatch = useDispatch();
  const [modalShow, setModalShow] = useState(false);
  const { prompt } = useConfirmationPromt();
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
    if (selected_languageCode) {
      setLanguageName(selected_languageCode.toUpperCase());
    }
  }, [language, selected_languageCode]);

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

    setLanguageName(selected_languageCode.toUpperCase());
  };

  const { user } = useSelector((state) => state.auth);
  const { request, response, loading } = useRequest();
  const {
    request: deleteRequest,
    response: deleteResponse,
    loading: deleteLoading,
  } = useRequest();
  const router = useRouter();
  const {
    register,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
    control,
  } = useForm();

  useEffect(() => {
    setValue("newChat", user?.notificationSettings?.isNewChat ? true : false);
    setValue(
      "jobUpdates",
      user?.notificationSettings?.isJobUpdates ? true : false
    );
    setValue(
      "subscriptionRenewal",
      user?.notificationSettings?.isSubscriptionRenewal ? true : false
    );
  }, [user]);

  const onsubmit = (data) => {
    request("PUT", apis.UPDATE_SETTINGS, data);
  };

  useEffect(() => {
    if (response) {
      if (response?.status) {
        toast.success(response?.message);
      }
    }
  }, [response]);
  const aler = () => {
    setModalShow(true);
  
  };
  const deletAccount = () => {
    deleteRequest("DELETE", apis.ACCOUNT_DELETE);
  };

  useEffect(() => {
    if (deleteResponse) {
      if (deleteResponse.status == true) {
        toast.success(deleteResponse.msg);
        Cookies.remove("token");
        dispatch(AuthActions.setAuthUser(null));
        redirect("/role");
      }
    }
  }, [deleteResponse]);

  return (
    <>
      <div className="content-right">
        <div className="settings_section ">
          <form className="form_input_box abs-button mt-0">
            <ul className="settings-items">
              <li className="settings_listing">
                <a href="#!" className="page_links">
                  {SETTING_CONTENT[selected_languageCode]?.NOTIFICATION_SETTING}
                </a>
                <div className="settings_drodwanBox">
                  <div className="dropdown">
                    <a
                      className="action_btnEdite dropdown-toggle"
                      href="#"
                      role="button"
                      id="dropdownMenuLink72"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                      data-bs-auto-close="outside"
                    >
                      <svg
                        width="10"
                        height="18"
                        viewBox="0 0 10 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M0.292893 17.7071C-0.0976315 17.3166 -0.0976315 16.6834 0.292893 16.2929L7.58579 9 0.292893 1.70711C-0.0976315 1.31658 -0.0976315 0.683418 0.292893 0.292892C0.683417-0.0976315 1.31658-0.0976315 1.70711 0.292892L9.70711 8.29289C10.0976 8.68342 10.0976 9.31658 9.70711 9.70711L1.70711 17.7071C1.31658 18.0976 0.683417 18.0976 0.292893 17.7071Z"
                          fill="currentcolor"
                        />
                      </svg>
                    </a>
                    <ul className="dropdown-menu dropdown-menu-end action-dropdown">
                      <li>
                        <a
                          className="dropdown-item"
                          href="#!"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {SETTING_CONTENT[selected_languageCode]?.CHAT}
                          <div className="plan_time">
                            <div className="switch_time">
                              <input
                                type="checkbox"
                                name="newChat"
                                id="newChat"
                                {...register("newChat")}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                  const { checked } = e?.target ?? {};
                                  setValue("newChat", checked);
                                  onsubmit({ newChat: checked });
                                }}
                              />
                              <label htmlFor="newChat"></label>
                            </div>
                          </div>
                        </a>
                      </li>
                      <li>
                        <a
                          className="dropdown-item"
                          href="#!"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {SETTING_CONTENT[selected_languageCode]?.JOB_UPDATE}
                          <div className="plan_time">
                            <div className="switch_time">
                              <input
                                type="checkbox"
                                name="jobUpdates"
                                id="jobUpdates"
                                {...register("jobUpdates")}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                  const { checked } = e?.target ?? {};
                                  setValue("jobUpdates", checked);
                                  onsubmit({ jobUpdates: checked });
                                }}
                              />
                              <label htmlFor="jobUpdates"></label>
                            </div>
                          </div>
                        </a>
                      </li>
                      <li>
                        <a
                          className="dropdown-item"
                          href="#!"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {
                            SETTING_CONTENT[selected_languageCode]
                              ?.SUBSCRIPTION_RENEWAL
                          }
                          <div className="plan_time">
                            <div className="switch_time">
                              <input
                                type="checkbox"
                                name="subscriptionRenewal"
                                id="subscriptionRenewal"
                                {...register("subscriptionRenewal")}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                  const { checked } = e?.target ?? {};
                                  setValue("subscriptionRenewal", checked);
                                  onsubmit({ subscriptionRenewal: checked });
                                }}
                              />
                              <label htmlFor="subscriptionRenewal"></label>
                            </div>
                          </div>
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </li>

              <li className="settings_listing">
                <a href="#!" className="page_links">
                  {SETTING_CONTENT[selected_languageCode]?.CHANGE_LANG}
                </a>
                <div className="settings_drodwanBox">
                  <div className="dropdown">
                    <a
                      className="action_btnEdite dropdown-toggle"
                      href="#"
                      role="button"
                      id="dropdownMenuLink72"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      {SETTING_CONTENT[selected_languageCode]?.[languageName]}
                      <svg
                        width="18"
                        height="10"
                        viewBox="0 0 18 10"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M0.292893 0.292893C0.683418 -0.0976314 1.31658 -0.0976314 1.70711 0.292893L9 7.58579L16.2929 0.292894C16.6834 -0.0976313 17.3166 -0.0976312 17.7071 0.292894C18.0976 0.683418 18.0976 1.31658 17.7071 1.70711L9.70711 9.70711C9.31658 10.0976 8.68342 10.0976 8.29289 9.70711L0.292893 1.70711C-0.097631 1.31658 -0.097631 0.683417 0.292893 0.292893Z"
                          fill="currentcolor"
                        />
                      </svg>
                    </a>
                    <ul className="dropdown-menu dropdown-menu-end action-dropdown language_dropdown">
                      {language?.map((lang) => (
                        <li key={lang._id}>
                          <label
                            htmlFor={lang._id}
                            className="dropdown-item"
                            onClick={() => selectLanguage(lang.code, lang._id)}
                          >
                            {
                              SETTING_CONTENT[selected_languageCode]?.[
                                lang.name
                              ]
                            }
                            <div className="plan_time">
                              <div className="form-check">
                                <input
                                  id={lang._id}
                                  className="form-check-input"
                                  type="radio"
                                  name="flexRadioDefault01"
                                  defaultChecked={
                                    selected_languageCode == lang.code
                                  }
                                  readOnly
                                />
                              </div>
                            </div>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
              <li className="settings_listing">
                <a
                  href="#!"
                  onClick={(e) => {
                    // e.preventDefault();
                    aler();
                  }}
                  className="page_links"
                >
                  {SETTING_CONTENT[selected_languageCode]?.DELETE_AC}
                </a>
                <span
                  className="right-arrowIcons"
                  data-bs-toggle="modal"
                  data-bs-target="#deleteAccount"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 26 26"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    onClick={() => {
                      aler();
                    }}
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M9.25943 21.6931C8.87041 21.301 8.87286 20.6679 9.26489 20.2789L16.5859 13.0142L9.32119 5.69319C8.93218 5.30117 8.93462 4.66801 9.32665 4.27899C9.71868 3.88998 10.3518 3.89242 10.7409 4.28445L18.7099 12.3153C19.0989 12.7073 19.0965 13.3405 18.7045 13.7295L10.6736 21.6985C10.2816 22.0875 9.64844 22.0851 9.25943 21.6931Z"
                      fill="currentcolor"
                    />
                  </svg>
                </span>
              </li>
            </ul>
          </form>
          <DeleteAccountModal
            show={modalShow}
            onHide={() => setModalShow(false)}
            deletAccount={deletAccount}
          />
        </div>
      </div>
    </>
  );
};

export default SettingContents;
