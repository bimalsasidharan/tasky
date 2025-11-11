"use client";
import React, { useEffect } from "react";
import BussinessForm from "./BussinessForm";
import PersnolForm from "./PersnolForm";
import ContactForm from "./ContactForm";
import ServiceForm from "./ServiceForm";
import AboutForm from "./AboutForm";
import ChangePasswordForm from "./ChangePasswordForm";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import { getCategory } from "@/lib/slice/category";
import { useDispatch, useSelector } from "react-redux";
import { SERVICE_PROVIDER_CONTENT } from "@/utils/constant";
import AddtoAnotherTest from "../AddtoAnotherTest";

const ServiceProviderProfile = () => {
  const { request, response } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  useEffect(() => {
    request("GET", apis.GETUSER_BUSSINESS_INFO);
    dispatch(getCategory());
  }, []);


  return (
    <>
      <div className="content-right">
        <div className="dash-bgColorBox">
          <div className="setup-tabsBox">
            <div className="tabs-Box">
              <ul className="nav nav-pills" id="pills-tab" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className="nav-link tab-link active"
                    id="persnol-tab"
                    data-bs-toggle="pill"
                    data-bs-target="#persnol"
                    type="button"
                    role="tab"
                    aria-controls="persnol"
                    aria-selected="true"
                  >
                    {
                      SERVICE_PROVIDER_CONTENT[selected_languageCode]
                        ?.PERSNOL_INFO
                    }
                  </button>
                </li>
                {user?.sub_role != "sub-provider" ? (
                  <>
                    <li className="nav-item" role="presentation">
                      <button
                        className="nav-link tab-link "
                        id="Business-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#Business"
                        type="button"
                        role="tab"
                        aria-controls="Business"
                        aria-selected="true"
                      >
                        {
                          SERVICE_PROVIDER_CONTENT[selected_languageCode]
                            ?.BUSSINESS_INFO
                        }
                      </button>
                    </li>
                    <li className="nav-item" role="presentation">
                      <button
                        className="nav-link tab-link"
                        id="ContactPerson-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#ContactPerson"
                        type="button"
                        role="tab"
                        aria-controls="ContactPerson"
                        aria-selected="false"
                        tabIndex="-1"
                      >
                        {
                          SERVICE_PROVIDER_CONTENT[selected_languageCode]
                            ?.CONTACT_PERSON
                        }
                      </button>
                    </li>
                    <li className="nav-item" role="presentation">
                      <button
                        className="nav-link tab-link"
                        id="Service-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#Service"
                        type="button"
                        role="tab"
                        aria-controls="Service"
                        aria-selected="false"
                        tabIndex="-1"
                      >
                        {
                          SERVICE_PROVIDER_CONTENT[selected_languageCode]
                            ?.SERVICE
                        }
                      </button>
                    </li>
                    <li className="nav-item" role="presentation">
                      <button
                        className="nav-link tab-link"
                        id="AboutUs-tab"
                        data-bs-toggle="pill"
                        data-bs-target="#AboutUs"
                        type="button"
                        role="tab"
                        aria-controls="AboutUs"
                        aria-selected="false"
                        tabIndex="-1"
                      >
                        {SERVICE_PROVIDER_CONTENT[selected_languageCode]?.ABOUT}
                      </button>
                    </li>
                  </>
                ) : (
                  ""
                )}
                <li className="nav-item" role="presentation">
                  <button
                    className="nav-link tab-link"
                    id="ChangePassword-tab"
                    data-bs-toggle="pill"
                    data-bs-target="#ChangePassword"
                    type="button"
                    role="tab"
                    aria-controls="ChangePassword"
                    aria-selected="false"
                    tabIndex="-1"
                  >
                    {
                      SERVICE_PROVIDER_CONTENT[selected_languageCode]
                        ?.CHANGE_PASSWORD
                    }
                  </button>
                </li>
              </ul>
            </div>

            <div className="tab-content" id="pills-tabContent">
              <div
                className="tab-pane fade active show"
                id="persnol"
                role="tabpanel"
                aria-labelledby="persnol-tab"
              >
                {/* <PersnolForm
                  info={response?.data.data}
                  image={response?.data?.profilePic}
                /> */}
                <PersnolForm info={user} image={user?.profilePic} />
              </div>

              <div
                className="tab-pane fade"
                id="Business"
                role="tabpanel"
                aria-labelledby="Business-tab"
              >
                {/* <BussinessForm info={response?.data.data} /> */}
                <BussinessForm info={user} />
              </div>

              <div
                className="tab-pane fade"
                id="ContactPerson"
                role="tabpanel"
                aria-labelledby="ContactPerson-tab"
              >
                {/* <ContactForm info={response?.data?.data?.contactPerson} /> */}
                <ContactForm info={user?.contactPerson} />
              </div>
              <div
                className="tab-pane fade"
                id="Service"
                role="tabpanel"
                aria-labelledby="Service-tab"
              >
                {/* <ServiceForm info={response?.data?.data?.services} /> */}
                {/* {response && (
                  <AddtoAnotherTest info={response?.data?.data?.services} />
                )} */}

                {user && <AddtoAnotherTest info={user?.services} />}
              </div>

              <div
                className="tab-pane fade"
                id="AboutUs"
                role="tabpanel"
                aria-labelledby="AboutUs-tab"
              >
                {/* <AboutForm info={response} /> */}
                <AboutForm info={user} />
              </div>
              <div
                className="tab-pane fade"
                id="ChangePassword"
                role="tabpanel"
                aria-labelledby="ChangePassword-tab"
              >
                <ChangePasswordForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ServiceProviderProfile;
