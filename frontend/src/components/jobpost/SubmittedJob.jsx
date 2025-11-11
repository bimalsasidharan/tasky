"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";

import {
  JOB_SUBMITTED_CONTENT,
  SERVICES_CONTENT,
  HOMEBUTTON_TEXT,
  JOB_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
  JOB_DETAILS_CONTENT,
} from "@/utils/constant";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";

import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Loader from "../Loader";
import MessageIcon from "../homepage/MessageIcon";
import CommanModal from "../Modals/CommanModal";
import NoRecordFound from "../NoRecordFound";
import JobViewCardFroCustomer from "./customer_view_job_cards/JobViewCardFroCustomer";
import toast from "react-hot-toast";

const SubmittedJob = () => {
  const [modalShow, setModalShow] = useState(false);
  const {
    request: requestRating,
    response: responseRating,
    loading: loadingRating,
  } = useRequest();
  const pathname = usePathname();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [totalCount, setTotalcount] = useState();
  const [submittedData, setSubmittedData] = useState([]);
  const [show, setShow] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  let itemPerpage = 8;
  const { request, response, loading } = useRequest();
  const {
    request: requestDeletpost,
    response: responseDeletepost,
    loading: loadingDeletepost,
  } = useRequest();

  useEffect(() => {
    if (selected_languageCode) {
      setSubmittedData([]);
      request(
        "GET",
        `${
          apis.GET_JOBS_SUBMITTED
        }?limit=${itemPerpage}&page=${currentPage}&language=${selected_languageCode}&job_status=${
          pathname.includes("submitted-jobs")
            ? "submitted"
            : pathname.includes("completed")
            ? "completed"
            : pathname.includes("job-in-process")
            ? "in_process"
            : pathname.includes("cancelled")
            ? "cancelled"
            : ""
        }`
      );
    }
  }, [selected_languageCode]);

  useEffect(() => {
    if (response?.data) {
      setTotalcount(response.totalCount);
      setSubmittedData((pre) => [...pre, ...response?.data]);
    }
  }, [response]);

  useEffect(() => {
    if (responseDeletepost) {
      if (responseDeletepost.status) {
        setCurrentPage(1);
        setModalShow(false);
        setSubmittedData([]);
        request(
          "GET",
          `jobs/get?limit=${itemPerpage}&page=${1}&language=${selected_languageCode}&job_status=${
            pathname.includes("submitted-jobs")
              ? "submitted"
              : pathname.includes("completed")
              ? "completed"
              : pathname.includes("job-in-process")
              ? "in_process"
              : pathname.includes("cancelled")
              ? "cancelled"
              : ""
          }`
        );
      } else {
        toast.error(responseDeletepost?.message);
      }
    }
  }, [responseDeletepost]);

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    request(
      "GET",
      `jobs/get?limit=${itemPerpage}&page=${nextPage}&language=${selected_languageCode}&job_status=${
        pathname.includes("submitted-jobs")
          ? "submitted"
          : pathname.includes("completed")
          ? "completed"
          : pathname.includes("job-in-process")
          ? "in_process"
          : pathname.includes("cancelled")
          ? "cancelled"
          : ""
      }`
    );
  };

  useMemo(() => {
    if (responseRating) {
      if (responseRating.status) {
        setModalShow(false);
        toast.success(responseRating?.message);
        setSubmittedData([]);
        request(
          "GET",
          `jobs/get?limit=${itemPerpage}&page=${1}&language=${selected_languageCode}&job_status=${
            pathname.includes("submitted-jobs")
              ? "submitted"
              : pathname.includes("completed")
              ? "completed"
              : pathname.includes("job-in-process")
              ? "in_process"
              : pathname.includes("cancelled")
              ? "cancelled"
              : ""
          }`
        );
      }
    }
  }, [responseRating]);

  return (
    <>
      <BannerSection
        heading={
          pathname.includes("submitted-jobs")
            ? JOB_SUBMITTED_CONTENT[selected_languageCode]?.TITLE
            : pathname.includes("completed")
            ? JOB_SUBMITTED_CONTENT[selected_languageCode]?.JOB_COMPLETED
            : pathname.includes("job-in-process")
            ? JOB_SUBMITTED_CONTENT[selected_languageCode]?.JOB_INPROCESS
            : ""
        }
        page={
          pathname.includes("submitted-jobs")
            ? JOB_SUBMITTED_CONTENT[selected_languageCode]?.TITLE
            : pathname.includes("completed")
            ? JOB_SUBMITTED_CONTENT[selected_languageCode]?.JOB_COMPLETED
            : pathname.includes("job-in-process")
            ? JOB_SUBMITTED_CONTENT[selected_languageCode]?.JOB_INPROCESS
            : ""
        }
        home={JOB_SUBMITTED_CONTENT[selected_languageCode]?.HOME}
        breadcums={[
          {
            path: "/",
            name: SERVICES_CONTENT[selected_languageCode]?.HOME,
          },
        ]}
      />
      <MessageIcon />
      {loading ? (
        <Loader />
      ) : (
        <section className="dashboard-section section-padding">
          <div className="container">
            <div className="app">
              <div className="flex-content">
                <DashSidebar />
                <div className="content-right">
                  <div className="dash-borderBox">
                    <div className="job_submitedBox">
                      <div className="row g-4">
                        {pathname.includes("submitted-jobs") ? (
                          submittedData?.length > 0 ? (
                            submittedData.map((val, idx) => {
                              return (
                                <div className="col-md-6" key={idx}>
                                  <div className="job_submitedCard jobSubFlex">
                                    <div className="jobEditId">
                                      <span>Job Id : {val?.job_id}</span>
                                      {val?.total_bid_receive <= 0 ? (
                                        <div className="job_editRemove">
                                          <Link
                                            href={`/jobpost/edit/${val._id}`}
                                          >
                                            <svg
                                              width="22"
                                              height="22"
                                              viewBox="0 0 22 22"
                                              fill="none"
                                              xmlns="http://www.w3.org/2000/svg"
                                            >
                                              <path
                                                d="M3.76 17.8096H3.87L6.8 17.5396C7.21 17.4996 7.59 17.3196 7.88 17.0296L18.94 5.96961C19.46 5.44961 19.75 4.75961 19.75 4.02961C19.75 3.29961 19.46 2.60961 18.94 2.08961L18.23 1.37961C17.19 0.339609 15.38 0.339609 14.34 1.37961L12.93 2.78961L3.29 12.4296C3 12.7196 2.82 13.0996 2.79 13.5096L2.52 16.4396C2.49 16.8096 2.62 17.1696 2.88 17.4396C3.12 17.6796 3.43 17.8096 3.76 17.8096ZM16.29 2.06961C16.61 2.06961 16.93 2.18961 17.17 2.43961L17.88 3.14961C17.9968 3.26446 18.0896 3.40142 18.153 3.55251C18.2163 3.70359 18.2489 3.86578 18.2489 4.02961C18.2489 4.19344 18.2163 4.35562 18.153 4.50671C18.0896 4.6578 17.9968 4.79476 17.88 4.90961L17 5.78961L14.53 3.31961L15.41 2.43961C15.65 2.19961 15.97 2.06961 16.29 2.06961ZM4.28 13.6496C4.28 13.5896 4.31 13.5396 4.35 13.4996L13.46 4.37961L15.93 6.84961L6.82 15.9596C6.82 15.9596 6.72 16.0296 6.67 16.0296L4.04 16.2696L4.28 13.6396V13.6496ZM21.75 20.9996C21.75 21.4096 21.41 21.7496 21 21.7496H1C0.59 21.7496 0.25 21.4096 0.25 20.9996C0.25 20.5896 0.59 20.2496 1 20.2496H21C21.41 20.2496 21.75 20.5896 21.75 20.9996Z"
                                                fill="currentcolor"
                                              />
                                            </svg>
                                          </Link>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setModalShow(val._id)
                                            }
                                          >
                                            <svg
                                              width="18"
                                              height="22"
                                              viewBox="0 0 18 22"
                                              fill="none"
                                              xmlns="http://www.w3.org/2000/svg"
                                            >
                                              <path
                                                fillRule="evenodd"
                                                clipRule="evenodd"
                                                d="M16.75 3H11.5V0.75C11.5 0.34 11.16 0 10.75 0H6.75C6.34 0 6 0.34 6 0.75V3H0.75C0.34 3 0 3.34 0 3.75C0 4.16 0.34 4.5 0.75 4.5H16.75C17.16 4.5 17.5 4.16 17.5 3.75C17.5 3.34 17.16 3 16.75 3ZM10 3H7.5V1.5H10V3Z"
                                                fill="currentcolor"
                                              />
                                              <path
                                                d="M7.5 10.75C7.5 10.34 7.16 10 6.75 10C6.34 10 6 10.34 6 10.75V16.75C6 17.16 6.34 17.5 6.75 17.5C7.16 17.5 7.5 17.16 7.5 16.75V10.75Z"
                                                fill="currentcolor"
                                              />
                                              <path
                                                d="M11.5 10.75C11.5 10.34 11.16 10 10.75 10C10.34 10 10 10.34 10 10.75V16.75C10 17.16 10.34 17.5 10.75 17.5C11.16 17.5 11.5 17.16 11.5 16.75V10.75Z"
                                                fill="currentcolor"
                                              />
                                              <path
                                                fillRule="evenodd"
                                                clipRule="evenodd"
                                                d="M16.5 6.75C16.5 6.34 16.16 6 15.75 6H1.75C1.34 6 1 6.34 1 6.75V18.75C1 20.27 2.23 21.5 3.75 21.5H13.75C15.27 21.5 16.5 20.27 16.5 18.75V6.75ZM15 18.75C15 19.44 14.44 20 13.75 20H3.75C3.06 20 2.5 19.44 2.5 18.75V7.5H15V18.75Z"
                                                fill="currentcolor"
                                              />
                                            </svg>
                                          </button>
                                        </div>
                                      ) : null}
                                    </div>
                                    <h4 className="job_workName">
                                      {val?.title}
                                    </h4>
                                    <div className="job_workMultipal">
                                      {val?.content?.map((inner, i) => {
                                        return (
                                          <span>
                                            {val?.categoryContent.length
                                              ? val?.categoryContent[i].name +
                                                "/" +
                                                inner.name
                                              : JOB_CONTENT[
                                                  selected_languageCode
                                                ].JOB_OTHER}
                                          </span>
                                        );
                                      })}
                                    </div>

                                    <p className="jobDescription">
                                      {val?.description?.length > 250
                                        ? show == idx
                                          ? val?.description
                                          : val?.description?.slice(0, 250) +
                                            "..."
                                        : val?.description}

                                      {val?.description?.length > 250 ? (
                                        show != idx ? (
                                          <a
                                            style={{
                                              color:
                                                "var(--theme-primary-green-color)",
                                              cursor: "pointer",
                                            }}
                                            onClick={(e) => {
                                              e.preventDefault();

                                              setShow(idx);
                                            }}
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].SHOW_MORE
                                            }
                                          </a>
                                        ) : (
                                          <a
                                            style={{
                                              color:
                                                "var(--theme-primary-green-color)",
                                              cursor: "pointer",
                                            }}
                                            onClick={(e) => {
                                              e.preventDefault();

                                              setShow(null);
                                            }}
                                          >
                                            {" "}
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].LESS
                                            }
                                          </a>
                                        )
                                      ) : null}
                                    </p>

                                    <div className="hourly_aedBox">
                                      <div className="hourlyAedDay">
                                        {
                                          COMMON_MODAL[selected_languageCode]
                                            .AED
                                        }{" "}
                                        {val?.budget} |{" "}
                                        <span>
                                          in{" "}
                                          {val?.time?.days
                                            ? val?.time?.days +
                                              " " +
                                              `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                                            : ""}{" "}
                                          {val?.time?.hours
                                            ? val?.time?.hours +
                                              " " +
                                              `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                                            : ""}{" "}
                                          {val?.time?.minutes
                                            ? val?.time?.minutes +
                                              " " +
                                              `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                                            : ""}
                                        </span>
                                      </div>
                                      {val.service_location == "Local" ? (
                                        <div className="hourlyPrice_local">
                                          <div className="jobLocalBox">
                                            <svg
                                              width="12"
                                              height="16"
                                              viewBox="0 0 12 16"
                                              fill="none"
                                              xmlns="http://www.w3.org/2000/svg"
                                            >
                                              <path
                                                d="M5.93783 1C3.21517 1 1 3.215 1 5.93767C1 8.58283 5.54517 14.6043 5.73867 14.8592C5.78567 14.9213 5.86017 14.9583 5.93783 14.9583C6.016 14.9583 6.09067 14.921 6.13683 14.8593C6.33033 14.6043 10.8757 8.58283 10.8757 5.93767C10.8757 3.215 8.6605 1 5.93783 1ZM5.93783 14.2888C5.09167 13.1358 1.5 8.113 1.5 5.93767C1.5 3.49067 3.49083 1.5 5.93783 1.5C8.385 1.5 10.3757 3.49067 10.3757 5.93767C10.3757 8.11317 6.784 13.1358 5.93783 14.2888Z"
                                                fill="#3E3E40"
                                                stroke="#3E3E40"
                                                strokeWidth="0.5"
                                              />
                                              <path
                                                d="M5.93787 3.25C4.45587 3.25 3.25037 4.4555 3.25037 5.9375C3.25037 7.4195 4.45587 8.625 5.93787 8.625C7.41987 8.625 8.62537 7.4195 8.62537 5.9375C8.62537 4.4555 7.41987 3.25 5.93787 3.25ZM5.93787 8.12517C4.7317 8.12517 3.75037 7.14383 3.75037 5.93767C3.75037 4.7315 4.7317 3.75017 5.93787 3.75017C7.14403 3.75017 8.12537 4.7315 8.12537 5.93767C8.12537 7.14383 7.14403 8.12517 5.93787 8.12517Z"
                                                fill="#3E3E40"
                                                stroke="#3E3E40"
                                                strokeWidth="0.5"
                                              />
                                            </svg>
                                            {/* Local */}
                                            {val.city}
                                          </div>
                                          <div className="hourlyPriceBtn">
                                            {val.job_quote[
                                              selected_languageCode
                                            ] +
                                              " " +
                                              JOB_POST_INPUT_LABLE[
                                                selected_languageCode
                                              ].PRICE}
                                          </div>
                                        </div>
                                      ) : (
                                        ""
                                      )}
                                    </div>
                                    <div className="jobViewDetails">
                                      <span className="bidReceivedText">
                                        {/* Bid Received(5) */}
                                        {
                                          JOB_CONTENT[selected_languageCode]
                                            .BID_RECEIVED
                                        }
                                        ({val?.total_bid_receive})
                                      </span>
                                      <Link
                                        href={`/jobpost/jobdetails/${val?._id}`}
                                        className="btn-primary font-weight"
                                      >
                                        {
                                          HOMEBUTTON_TEXT[selected_languageCode]
                                            .VIEW_DETAILS
                                        }
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <NoRecordFound />
                          )
                        ) : pathname.includes("job-in-process") ? (
                          submittedData?.length > 0 ? (
                            submittedData.map((val, idx) => {
                              return (
                                <JobViewCardFroCustomer
                                  data={val}
                                  idx={idx}
                                  selected_languageCode={selected_languageCode}
                                  show={show}
                                  setShow={setShow}
                                />
                              );
                            })
                          ) : (
                            <NoRecordFound />
                          )
                        ) : pathname.includes("job-completed") ? (
                          submittedData?.length > 0 ? (
                            submittedData.map((val, idx) => {
                              return (
                                <JobViewCardFroCustomer
                                  data={val}
                                  idx={idx}
                                  selected_languageCode={selected_languageCode}
                                  show={show}
                                  setShow={setShow}
                                  setModalShow={setModalShow}
                                />
                              );
                            })
                          ) : (
                            <NoRecordFound />
                          )
                        ) : (
                          ""
                        )}

                
                      </div>
                      {totalCount > submittedData.length ? (
                        <div
                          className="loadMoreButton mb-0"
                          style={{ cursor: "pointer" }}
                        >
                          <a className="loadButton" onClick={loadMore}>
                            {COMMON_MODAL[selected_languageCode].LOAD_MORE}
                          </a>
                        </div>
                      ) : (
                        ""
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      {modalShow && (
        <CommanModal
          type={
            modalShow?.status == "review_rating"
              ? "review_rating"
              : "deletejobpost"
          }
          show={modalShow}
          request={
            modalShow?.status == "review_rating"
              ? requestRating
              : requestDeletpost
          }
          apiType={modalShow?.status == "review_rating" ? "POST" : "DELETE"}
          api={
            modalShow?.status == "review_rating"
              ? apis.CREATE_REVIEW
              : apis.DELETE_JOB_POST
          }
          data={modalShow}
          loading={
            modalShow?.status == "review_rating"
              ? loadingRating
              : loadingDeletepost
          }
       
          onHide={() => setModalShow(false)}
          heading={
            modalShow?.status == "review_rating"
              ? JOB_DETAILS_CONTENT[selected_languageCode].RATING_POPUP
              : ""
          }
        />
      )}
    </>
  );
};

export default SubmittedJob;
