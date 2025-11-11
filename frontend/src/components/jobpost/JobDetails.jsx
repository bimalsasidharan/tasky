"use client";
import React, { useEffect, useMemo, useState } from "react";
import BannerSection from "../BannerSection";
import {
  COMMON_MODAL,
  JOB_CONTENT,
  JOB_POST_INPUT_LABLE,
  MILESTONE_FORM,
  POST_BANNER_HEADING,
  SERVICES_CONTENT,
} from "@/utils/constant";
import { useSelector } from "react-redux";
import DashSidebar from "../DashSidebar";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import Loader from "../Loader";
import moment from "moment";
import Link from "next/link";
import CommanModal from "../Modals/CommanModal";
import { redirect, usePathname, useRouter } from "next/navigation";
import JobMediaDisplay from "./JobMediaDisplay";
import toast from "react-hot-toast";
import MessageIcon from "../homepage/MessageIcon";
import {
  JOB_DETAILS_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
} from "../../utils/constant";
import SubmittedJobDetailsCard from "./jobCards/SubmittedJobDetailsCard";
import JobinProcessCards from "./jobCards/JobinProcessCards";
import JobCompletedCards from "./jobCards/JobCompletedCards";
import JobDetailsForProvider from "./JobDetailsForProvider";
const svgStyle = {
  fill: "none",
  stroke: "rgb(44, 169, 188)",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2,
};
const JobDetails = ({ params, role }) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [modalShow, setModalShow] = useState(false);
  const {
    request: requestreject,
    response: responsereject,
    loading: loadingreject,
  } = useRequest();
  const pahtname = usePathname();
  const [show, setShow] = useState(false);
  const router = useRouter();
  const { request, response, loading } = useRequest();
  const { request: requestbid, response: responsebid, clear } = useRequest();

  const {
    request: requestJobComplete_cancel,
    response: responeJobComplete_cancel,
    loading: loadingJobComplete_cancel,
  } = useRequest();
  const [detaildata, setDetaildata] = useState(null);
  const [provider_detailsdata, setProviderDetaildata] = useState(null);
  const [detailbid, setDetailbid] = useState([]);
  const [award_bid, setAward_bid] = useState(null);
  const { socket } = useSelector((state) => state.auth);
  const {
    request: requestMilestone_status_Change,
    response: responseMilestone_status_Change,
    loading: loadingMilestone_status_Change,
  } = useRequest();

  const {
    request: requestRating,
    response: responseRating,
    loading: loadingRating,
  } = useRequest();

  const {
    request: requestAdd_more_Task,
    response: responseAdd_more_Task,
    loading: loadingAdd_more_Task,
  } = useRequest();



  useEffect(() => {
    if (selected_languageCode) {
      if (role == "customer") {
        request(
          "GET",
          `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
        );
      } else {
        request(
          "GET",
          `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${params.id}&language=${selected_languageCode}`
        );
      }
    }
  }, [selected_languageCode]);

  useMemo(() => {
    if (response) {
      if (response?.status == true) {
        setProviderDetaildata(response);
        setDetaildata(response?.data);
        setDetailbid(response?.job_bid);
        setAward_bid(response?.awarded_bid);
      } else {
        redirect("/my-profile");
      }
    }
  }, [response]);

  useMemo(() => {
    if (responsereject) {
      if (responsereject.status) {
        setModalShow(false);
        toast.success(responsereject?.message);
        socket.emit("notification-send", { userid: responsereject?.userid });
        if (role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${params.id}&language=${selected_languageCode}`
          );
        }
      }
    }
  }, [responsereject]);

  useMemo(() => {
    if (responseRating) {
      if (responseRating.status) {
     
        setModalShow(false);
        toast.success(responseRating?.message);

        if (role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${params.id}&language=${selected_languageCode}`
          );
        }
      }
    }
  }, [responseRating]);

  useMemo(() => {
    if (responseAdd_more_Task) {
      if (responseAdd_more_Task.status) {
        setModalShow(false);
        socket.emit("notification-send", { userid: responseAdd_more_Task?.userid });
        toast.success(responseAdd_more_Task?.message);
        if (role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${params.id}&language=${selected_languageCode}`
          );
        }
      }
    }
  }, [responseAdd_more_Task]);

  useMemo(() => {
    if (responsebid) {
      if (responsebid.status) {
        toast.success(responsebid?.message);
   
        router.push("/jobpost/bid-submitted");
      }
      clear();
    }
  }, [responsebid]);

  useMemo(() => {
    if (responseMilestone_status_Change) {
      if (responseMilestone_status_Change.status) {
        setModalShow(false);
        toast.success(responseMilestone_status_Change?.message);
        if (role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${params.id}&language=${selected_languageCode}`
          );
        }
      }
    }
  }, [responseMilestone_status_Change]);

  useMemo(() => {
    if (responeJobComplete_cancel) {
      if (responeJobComplete_cancel.status) {
        setModalShow(false);
        toast.success(responeJobComplete_cancel?.message);

        router.push("/my-jobs/job-completed");
      }
    }
  }, [responeJobComplete_cancel]);


  return (
    <>
      <BannerSection
        heading={POST_BANNER_HEADING[selected_languageCode]?.JOB_DETAILS}
        page={POST_BANNER_HEADING[selected_languageCode]?.JOB_DETAILS}
        home={SERVICES_CONTENT[selected_languageCode]?.HOME}
      />
      <MessageIcon />
      {loading ? <Loader /> : ""}

      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-borderBox">
                  {role == "customer" ? (
                    <>
                      {(detaildata &&
                        detaildata?.job_status === "bid_submitted") ||
                      detaildata?.job_status === "submitted" ? (
                        <SubmittedJobDetailsCard
                          detaildata={detaildata}
                          showLess={(e) => {
                            e.preventDefault();

                            setShow(false);
                          }}
                          showMore={(e) => {
                            e.preventDefault();

                            setShow(true);
                          }}
                          selected_languageCode={selected_languageCode}
                          detailbid={detailbid}
                          show={show}
                          setModalShow={setModalShow}
                          award_bid={award_bid}
                        />
                      ) : (
                        ""
                      )}

                      {detaildata && detaildata?.job_status === "in_process" ? (
                        <JobinProcessCards
                          api_call_request={request}
                          params={params}
                          request={requestMilestone_status_Change}
                          loading={loadingMilestone_status_Change}
                          detaildata={detaildata}
                          showLess={(e) => {
                            e.preventDefault();

                            setShow(false);
                          }}
                          showMore={(e) => {
                            e.preventDefault();

                            setShow(true);
                          }}
                          selected_languageCode={selected_languageCode}
                          detailbid={detailbid}
                          show={show}
                          setModalShow={setModalShow}
                          award_bid={award_bid}
                        />
                      ) : (
                        ""
                      )}

                      {detaildata && detaildata?.job_status === "completed" ? (
                        <JobCompletedCards
                          detaildata={detaildata}
                          showLess={(e) => {
                            e.preventDefault();

                            setShow(false);
                          }}
                          showMore={(e) => {
                            e.preventDefault();

                            setShow(true);
                          }}
                          selected_languageCode={selected_languageCode}
                          detailbid={detailbid}
                          show={show}
                          setModalShow={setModalShow}
                          award_bid={award_bid}
                        />
                      ) : (
                        ""
                      )}
                    </>
                  ) : (
                    <JobDetailsForProvider
                      job_id={params.id}
                      setModalShow={setModalShow}
                      jobdata={provider_detailsdata}
                      requestbid={requestbid}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {modalShow && (
          <CommanModal
            type={
              modalShow?.status == "reject"
                ? "reject_bid"
                : modalShow?.status == "accept"
                ? "accept_bid"
                : modalShow?.status == "accept-task"
                ? "accept_task"
                : modalShow?.status == "reject-task"
                ? "reject_task"
                : modalShow?.status == "mark_as_completed"
                ? "mark_as_completed"
                : modalShow?.status == "review_rating"
                ? "review_rating"
                : modalShow?.status == "add_more"
                ? "add_more"
                : modalShow?.status == "delete_add_more"
                ? "delete_add_more"
                : "deletejobpost"
            }
            show={modalShow}
            request={
              modalShow?.status == "mark_as_completed"
                ? requestJobComplete_cancel
                : modalShow?.status == "accept" || modalShow?.status == "reject"
                ? requestreject
                : modalShow?.status == "review_rating"
                ? requestRating
                : modalShow?.status == "add_more" ||
                  modalShow?.status == "delete_add_more" ||
                  modalShow?.status == "accept-task" ||
                  modalShow?.status == "reject-task"
                ? requestAdd_more_Task
                : ""
            }
            apiType="POST"
            api={
              modalShow?.status == "mark_as_completed"
                ? apis.JOB_COMPLETE_CANCELED
                : modalShow?.status == "accept" || modalShow?.status == "reject"
                ? apis.ACCPECT_REJECT_JOB_BID
                : modalShow?.status == "review_rating"
                ? apis.CREATE_REVIEW
                : modalShow?.status == "add_more" &&
                  modalShow.action_type == "add"
                ? apis.ADD_MORE_TASK
                : modalShow?.status == "add_more" &&
                  modalShow.action_type == "edit"
                ? apis.EDIT_MORE_TASK
                : modalShow?.status == "delete_add_more"
                ? apis.DELETE_MORE_TASK
                : modalShow?.status == "accept-task" ||
                  modalShow?.status == "reject-task"
                ? apis.UPDATE_TASK_STATUS
                : ""
            }
            data={modalShow}
            loading={
              modalShow?.status == "mark_as_completed"
                ? loadingJobComplete_cancel
                : modalShow?.status == "accept" || modalShow?.status == "reject"
                ? loadingreject
                : modalShow?.status == "review_rating"
                ? loadingRating
                : modalShow?.status == "add_more" ||
                  modalShow?.status == "delete_add_more" ||
                  modalShow?.status == "accept-task" ||
                  modalShow?.status == "reject-task"
                ? loadingAdd_more_Task
                : ""
            }
         

            heading={
              modalShow?.status == "review_rating"
                ? JOB_DETAILS_CONTENT[selected_languageCode].RATING_POPUP
                : modalShow?.status == "add_more" &&
                  modalShow.action_type != "edit"
                ? MILESTONE_FORM[selected_languageCode].ADD_MORE_TASK
                : modalShow?.status == "add_more" &&
                  modalShow.action_type == "edit"
                ? MILESTONE_FORM[selected_languageCode].EDIT_TASK
                : ""
            }
            onHide={() => setModalShow(false)}
          />
        )}
      </section>
    </>
  );
};

export default JobDetails;
