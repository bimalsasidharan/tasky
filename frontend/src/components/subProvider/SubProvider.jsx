"use client";
import React, { useEffect, useState } from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import moment from "moment";
import {
  COMMON_MODAL,
  INPUT_EDIT_JOB_POST,
  MY_PROFILE_CONTENT,
  LABELS
} from "@/utils/constant";
import SubProviderContent from "./SubProviderContent";
import CommanModal from "../Modals/CommanModal";
import { useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import { toast } from "react-hot-toast";
import { useForm } from "react-hook-form";
import Loader from "../Loader";
import { Pagination } from "react-bootstrap";
import NoRecordFound from "../NoRecordFound";

function SubProvider() {
  const { register, handleSubmit, getValues, setValue, reset } = useForm();
  const [showmodal, setShowmodal] = useState(false);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { records_per_page } = useSelector((state) => state.setting);
  const [allSubProviderData, setAllSubProviderData] = useState([]);
  const [totalDataCount, setTotalDataCount] = useState();
  const [perPage, setPerPage] = useState(records_per_page);
  

  const [currentPage, setCurrentPage] = useState(1);

  let itemPerpage = 1;

  const {
    loading: loadingAddSubProvider,
    request: requestAddSubProvider,
    response: responseAddSubProvider,
  } = useRequest();
  const {
    loading: loadingAllSubProvider,
    request: requestAllSubProvider,
    response: responseAllSubProvider,
  } = useRequest();

  const {
    loading: loadingUpdateSubProvider,
    request: requestUpdateSubProvider,
    response: responseUpdateSubProvider,
  } = useRequest();

  const {
    loading: loadingDeleteSubProvider,
    request: requestDeleteSubProvider,
    response: responseDeleteSubProvider,
  } = useRequest();

  useEffect(() => {
    if (responseAddSubProvider) {
      setShowmodal(false);
      toast.success(responseAddSubProvider?.message);
      requestAllSubProvider(
        "GET",
        `${apis.GET_ALL_SUB_SERVICE_PROVIDER}?limit=${perPage}&page=${itemPerpage}`
      );
    }
  }, [responseAddSubProvider]);

  useEffect(() => {
    if (responseUpdateSubProvider) {
      setShowmodal(false);
      toast.success(responseUpdateSubProvider?.message);
      requestAllSubProvider(
        "GET",
        `${apis.GET_ALL_SUB_SERVICE_PROVIDER}?limit=${perPage}&page=${itemPerpage}`
      );
    }
  }, [responseUpdateSubProvider]);

  useEffect(() => {
    if (responseDeleteSubProvider) {
      setShowmodal(false);
      toast.success(responseDeleteSubProvider?.message);
      requestAllSubProvider(
        "GET",
        `${apis.GET_ALL_SUB_SERVICE_PROVIDER}?limit=${perPage}&page=${itemPerpage}`
      );
    }
  }, [responseDeleteSubProvider]);

  useEffect(() => {
    if (selected_languageCode) {
      requestAllSubProvider(
        "GET",
        `${apis.GET_ALL_SUB_SERVICE_PROVIDER}?limit=${perPage}&page=${itemPerpage}`
      );
    }
  }, [selected_languageCode]);

  useEffect(() => {
    if (responseAllSubProvider) {
      setAllSubProviderData(responseAllSubProvider?.data);
      setTotalDataCount(responseAllSubProvider?.total_count);
    }
  }, [responseAllSubProvider]);

  const handleSearch = () => {
    const { firstName, lastName, email, contact } = getValues();
    requestAllSubProvider(
      "GET",
      `${
        apis.GET_ALL_SUB_SERVICE_PROVIDER
      }?limit=${perPage}&page=${itemPerpage}&firstName=${
        firstName ?? ""
      }&lastName=${lastName ?? ""}&email=${email ?? ""}&contact=${
        contact ?? ""
      }`
    );
  };
  const resetSearch = () => {
    setValue("firstName", "");
    setValue("lastName", "");
    setValue("email", "");
    setValue("contact", "");
    requestAllSubProvider(
      "GET",
      `${apis.GET_ALL_SUB_SERVICE_PROVIDER}?limit=${perPage}&page=${itemPerpage}`
    );
  };

  const perPageChangeHandler = (event) => {
    const { firstName, lastName, email, contact } = getValues();

    requestAllSubProvider(
      "GET",
      `${apis.GET_ALL_SUB_SERVICE_PROVIDER}?limit=${
        event.target.value
      }&page=${currentPage}&language=${selected_languageCode}&contact=${
        contact ?? ""
      }&firstName=${firstName ?? ""}&lastName=${lastName ?? ""}&email=${
        email ?? ""
      }`
    );

    setCurrentPage(1);

    setPerPage(event.target.value);
  };

  const loadMoreProvider = ({ selected }) => {
    setCompletePayouts([]);
    const { firstName, lastName, email, contact } = getValues();

    setCurrentPage(selected + 1);
    requestAllSubProvider(
      "GET",
      `${apis.GET_ALL_PAYOUTS}?limit=${perPage}&page=${
        selected + 1
      }&language=${selected_languageCode}&contact=${contact ?? ""}&firstName=${
        firstName ?? ""
      }&lastName=${lastName ?? ""}&email=${email ?? ""}`
    );
  };

  return (
    <>
      {loadingAllSubProvider && <Loader />}
      <BannerSection
        img={`/assets/img/banner-bgImg.png`}
        heading={MY_PROFILE_CONTENT[selected_languageCode].SUB_PROVIDER}
        page={MY_PROFILE_CONTENT[selected_languageCode].SUB_PROVIDER}
        home={MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD}
      />
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-borderBox payout_page">
                  <div className="filter_box earning_main_box">
                    <div className="filter_track">
                      <label className="filter_label">{LABELS[selected_languageCode]?.FIRST_NAME}</label>
                      <input
                        {...register("firstName")}
                        className="form-control"
                        placeholder=""
                      />
                    </div>
                    <div className="filter_track">
                      <label className="filter_label">{LABELS[selected_languageCode]?.LAST_NAME}</label>
                      <input
                        {...register("lastName")}
                        className="form-control"
                        placeholder=""
                      />
                    </div>

                    <div className="filter_track ">
                      <label className="filter_label">{LABELS[selected_languageCode]?.EMAIL}</label>
                      <input
                        {...register("email")}
                        type="email"
                        className="form-control"
                        placeholder=""
                      />
                    </div>

                    <div className="filter_track ">
                      <label className="filter_label">{LABELS[selected_languageCode]?.CONTACT}</label>
                      <input
                        {...register("contact")}
                        className="form-control"
                        placeholder=""
                      />
                    </div>
                    <div className="filter_track filter_btn_box ">
                      <div className="offcanvas-footer">
                        <div>
                          <form
                            className="offcanvas_buttonBox"
                            onSubmit={handleSubmit(handleSearch)}
                          >
                            <button
                              type="submit"
                              className="offcanvas_borderBtn"
                              data-bs-dismiss="offcanvas"
                              aria-label="Close"
                            >
                              Search
                            </button>

                            <button
                              type="button"
                              className="offcanvas_borderBtn"
                              data-bs-dismiss="offcanvas"
                              aria-label="Close"
                              onClick={resetSearch}
                            >
                              Reset
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        setShowmodal({ type: "add-sub-provider" });
                      }}
                      className="btn-primary btn"
                    >
                      Add Sub Provider
                    </button>
                  </div>
                  <div className="payout-data-section">
                    {allSubProviderData.length ? (
                      <SubProviderContent
                        setShowmodal={setShowmodal}
                        allSubProviderData={allSubProviderData}
                      />
                    ) : (
                      <NoRecordFound />
                    )}
                    {perPage !== 0 && (
                      <Pagination
                        page={currentPage}
                        totalDocuments={totalDataCount}
                        getNewData={loadMoreProvider}
                        perPage={perPage}
                        defaultPerPage={records_per_page}
                        perPageChangeHandler={perPageChangeHandler}
                        currentDocLength={completePayouts?.length}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showmodal && (
        <CommanModal
          className="form_modalMax"
          type={
            showmodal.type === "add-sub-provider"
              ? "add-sub-provider"
              : showmodal.type == "edit-sub-provider"
              ? "add-sub-provider"
              : showmodal.type == "delete-sub-provider"
              ? "delete-sub-provider"
              : showmodal.type == "view_subProvider"
              ? "view_subProvider"
              : showmodal.type == "change-status"
              ? "change-status"
              : ""
          }
          show={showmodal}
          heading={
            showmodal.type === "add-sub-provider"
              ? "Add Sub Service Provider"
              : showmodal.type == "edit-sub-provider"
              ? "Update Sub Service Provider"
              : showmodal.type == "view_subProvider"
              ? "View SubProvider"
              : ""
          }
          apiType={
            showmodal.type === "add-sub-provider"
              ? "POST"
              : showmodal.type === "change-status"
              ? "POST"
              : showmodal.type == "edit-sub-provider"
              ? "PUT"
              : showmodal.type == "delete-sub-provider"
              ? "DELETE"
              : ""
          }
          data={showmodal}
          api={
            showmodal.type === "add-sub-provider"
              ? apis.CREATE_SUB_PROVIDER
              : showmodal.type == "edit-sub-provider"
              ? apis.UPDATE_SUB_SERVICE_PROVIDER
              : showmodal.type == "delete-sub-provider"
              ? apis.DELETE_SUB_PROVIDER
              : showmodal.type === "change-status"
              ? apis.CHANGE_STATUS_SUB_PROVIDER
              : ""
          }
          request={
            showmodal.type === "add-sub-provider"
              ? requestAddSubProvider
              : showmodal.type == "edit-sub-provider"
              ? requestUpdateSubProvider
              : showmodal.type == "delete-sub-provider" ||
                showmodal.type == "change-status"
              ? requestDeleteSubProvider
              : ""
          }
          loading={
            showmodal.type === "add-sub-provider"
              ? loadingAddSubProvider
              : showmodal.type == "edit-sub-provider"
              ? loadingUpdateSubProvider
              : showmodal.type == "delete-sub-provider" ||
                showmodal.type == "change-status"
              ? loadingDeleteSubProvider
              : ""
          }
          onHide={() => setShowmodal(null)} // Resets modal state
        />
      )}
    </>
  );
}

export default SubProvider;
