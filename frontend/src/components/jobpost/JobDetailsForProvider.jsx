"use client";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Loader from "../Loader";
import JobMediaDisplay from "./JobMediaDisplay";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import CommanModal from "../Modals/CommanModal";
import moment from "moment";

import {
  COMMON_MODAL,
  JOB_CONTENT,
  JOB_DETAILS_CONTENT,
  JOB_POST_INPUT_LABLE,
  JOB_POST_INPUT_SELECT_LABLE,
  LABELS,
  MILESTONE_FORM,
  ROLE_CONTENT,
} from "@/utils/constant";

import Button from "react-bootstrap/Button";
import Offcanvas from "react-bootstrap/Offcanvas";
import { Spinner } from "react-bootstrap";
import ViewBidDetails from "./jobCards/ViewBidDetails";
import { useSelector } from "react-redux";

let multi_lang_term = {
  milestone: {
    en: "milestone",
    ar: "منعطف",
  },
  one_time: {
    en: "one_time",
    ar: "مره واحده",
  },
};
const JobDetailsForProvider = ({
  requestbid,
  jobdata,
  job_id,
  setModalShow,
}) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [noteShow, setNoteShow] = useState(null);

  const { request, response } = useRequest();

  const [formOpen, setFormOpen] = useState("one_time");
  const [allmilestoneData, setAllmileStoneData] = useState([]);
  const { user } = useSelector((state) => state.auth);


  const [previousFiles, setPreviousFile] = useState([]);
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");
  const [removeFiles, setremoveFiles] = useState([]);
  const bottomRef = useRef();
  const [uploadFile, setuploadFile] = useState([]);
  const [payment_terms, setPayment_term] = useState(
    JSON.stringify({
      en: "one_time",
      ar: "مره واحده",
    })
  );
  const [data, setData] = useState(null);
  const [bid_details, setBidDetails] = useState(null);
  const {
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    register,
    reset,
    watch,
  } = useForm({
    defaultValues: {
      job_quote: "",
      payment_term: "one_time",
    },
  });

  const { job_quote, payment_term } = getValues();



  useMemo(() => {
    if (jobdata) {
      if (jobdata.status == true) {
        setData(jobdata.data);
        setBidDetails(jobdata.bid_details);
        setValue("job_quote", JSON.stringify(jobdata.data.job_quote));

        setValue("job_quote", JSON.stringify(jobdata?.bid_details?.job_quote));
        setFormOpen(jobdata?.bid_details?.payment_term ?? "one_time");
        setValue("payment_term", jobdata?.bid_details?.payment_term);
        setValue("alluploadfiles", jobdata?.bid_details?.media_name);
        setValue("price", jobdata?.bid_details?.price);
        setValue("note", jobdata?.bid_details?.note);
        setValue("id", jobdata?.bid_details?._id);
        setPayment_term(
          jobdata?.bid_details?.payment_term == "milestone"
            ? JSON.stringify({
                en: "milestone",
                ar: "منعطف",
              })
            : JSON.stringify({
                en: "one_time",
                ar: "مره واحده",
              })
        );
        let defaultFiles = jobdata?.bid_details?.media_name.map((it, i) => {
          return {
            downloadLink: jobdata?.bid_details?.downloadLinks?.length
              ? `${BASEURL}/${jobdata?.bid_details?.downloadLinks[i]}`
              : "",
            name: it,
          };
        });
        setuploadFile(defaultFiles);
        setAllmileStoneData(jobdata?.bid_details?.milestone);
      }
    }
  }, [jobdata]);


  return (
    <>
      {!data ? (
        <Loader />
      ) : (
        <div className="job_searchoffcanvas">
          <div className="jobDetailsOffList">
            <figure className="job_offcanvasImage">
              <img
                src={
                  data?.user.length
                    ? data?.user[0]?.profilePic
                      ? ` ${BASEURL}/${data?.user[0]?.profilePic}`
                      : "/assets/img/userdummy.png"
                    : "/assets/img/userdummy.png"
                }
                alt=""
              />
            </figure>
            <div className="jobNameHoure">
              <h3 className="job_nameUser">
                {data?.user.length
                  ? data?.user[0]?.firstName + " " + data?.user[0]?.lastName
                  : ""}
              </h3>
              <div className="provi_userLevel pb-0 pt-1">
                <span>
                  <svg
                    width="20"
                    height="21"
                    viewBox="0 0 20 21"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <ellipse
                      cx="10"
                      cy="10.0653"
                      rx="10"
                      ry="10.0653"
                      fill="#F5F6F8"
                    ></ellipse>
                    <path
                      d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                      fill="#00207D"
                    ></path>
                    <path
                      d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                      fill="#34A853"
                    ></path>
                  </svg>
                  Common
                </span>
              </div>
            </div>
            <h4 className="job_fildText">{data?.title}</h4>
            <h4 className="job_fildText">
              {data?.categoryContent && data.categoryContent.length > 0
                ? data.categoryContent[0]?.name
                : JOB_CONTENT[selected_languageCode].JOB_OTHER}
              /
              {data?.subcategorycontent && data.subcategorycontent.length > 0
                ? data.subcategorycontent[0]?.name
                : JOB_CONTENT[selected_languageCode].JOB_OTHER}
            </h4>
            <div className="jobAed">
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clipPath="url(#clip0_1254_23240)">
                  <path
                    d="M15.0992 0.894644L14.1092 4.76664H7.49446L6.81981 3.168C6.65852 2.69129 7.01046 2.2 7.51646 2.2H10.0391C10.1491 2.2 10.2517 2.178 10.3471 2.14129V2.74264C10.3471 3.11664 10.5965 3.41729 10.8971 3.41729C11.1977 3.41729 11.4471 3.11664 11.4471 2.74264V0.0292875C11.5058 0.0072875 11.5645 0 11.6305 0H14.3805C14.8498 0 15.2018 0.432644 15.0992 0.894644Z"
                    fill="#00207D"
                  />
                  <path
                    d="M14.7121 5.86644H7.28711C6.90741 5.86644 6.59961 6.17424 6.59961 6.55394V7.37894C6.59961 7.75864 6.90741 8.06644 7.28711 8.06644H14.7121C15.0918 8.06644 15.3996 7.75864 15.3996 7.37894V6.55394C15.3996 6.17424 15.0918 5.86644 14.7121 5.86644Z"
                    fill="#00207D"
                  />
                  <path
                    d="M19.8654 15.0337C19.3447 12.1884 17.0128 10.1057 15.4361 8.99837C15.2014 9.10837 14.9374 9.16709 14.6661 9.16709H7.33273C7.06137 9.16709 6.79744 9.10837 6.56273 8.99837C4.98602 10.1057 2.65403 12.1884 2.13339 15.0337C1.26075 19.8224 3.6221 22.0004 10.9994 22.0004C18.4573 22.0004 20.7381 19.8224 19.8654 15.0337Z"
                    fill="#00207D"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_1254_23240">
                    <rect width="22" height="22" fill="white" />
                  </clipPath>
                </defs>
              </svg>

              <div>
                {COMMON_MODAL[selected_languageCode].AED} -{" "}
                <span>{data?.budget}</span>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-md-6">
              <div className="jobDetailsOffList">
                <h4 className="jobOffcanvasHead">
                  {JOB_POST_INPUT_LABLE[selected_languageCode].TIME_DURATION}
                </h4>
                {/* {data?.time?.days ? data?.time?.days + " " + "days " : ""}
                    {data?.time?.hours
                      ? data?.time?.hours + " " + "hours "
                      : ""}
                    {data?.time?.minutes
                      ? data?.time?.minutes + " " + "minutes "
                      : ""} */}
                {data?.time?.days
                  ? data?.time?.days +
                    " " +
                    `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                  : ""}{" "}
                {data?.time?.hours
                  ? data?.time?.hours +
                    " " +
                    `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                  : ""}{" "}
                {data?.time?.minutes
                  ? data?.time?.minutes +
                    " " +
                    `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                  : ""}
              </div>
            </div>
            {data?.project_end_date && (
              <div className="col-md-6">
                <div className="jobDetailsOffList">
                  <h4 className="jobOffcanvasHead">
                    {
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        .PROJECT_END_DATE
                    }
                  </h4>
                  {moment(data?.project_end_date).format("DD MMM, YYYY")}
                </div>
              </div>
            )}
            {data?.job_complete_date && (
              <div className="col-md-6">
                <div className="jobDetailsOffList">
                  <h4 className="jobOffcanvasHead">
                    {
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        .PROJECT_COMPLETE_DATE
                    }
                  </h4>
                  {moment(data?.job_complete_date).format("DD MMM, YYYY")}
                </div>
              </div>
            )}
            {data?.street_name && (
              <div className="col-md-6">
                <div className="jobDetailsOffList">
                  <h4 className="jobOffcanvasHead">
                    {" "}
                    {JOB_POST_INPUT_LABLE[selected_languageCode].STREET_NAME}
                  </h4>

                  {data?.street_name}
                </div>
              </div>
            )}
            {data?.country && (
              <div className="col-md-6">
                <div className="jobDetailsOffList">
                  <h4 className="jobOffcanvasHead">
                    {JOB_POST_INPUT_LABLE[selected_languageCode].COUNTRY}
                  </h4>

                  {data?.country}
                </div>
              </div>
            )}

            {data?.city && (
              <div className="col-md-6">
                <div className="jobDetailsOffList">
                  <h4 className="jobOffcanvasHead">
                    {JOB_POST_INPUT_LABLE[selected_languageCode].CITY}
                  </h4>

                  {data?.city}
                </div>
              </div>
            )}
            {data?.postal_code ? (
              <div className="col-md-6">
                <div className="jobDetailsOffList">
                  <h4 className="jobOffcanvasHead">
                    {LABELS[selected_languageCode].POSTAL_CODE}
                  </h4>

                  {data?.postal_code}
                </div>
              </div>
            ) : (
              ""
            )}

            {data?.job_id && (
              <div className="col-md-6">
                <div className="jobDetailsOffList">
                  <h4 className="jobOffcanvasHead">
                    {JOB_POST_INPUT_LABLE[selected_languageCode].JOB_ID}
                  </h4>

                  {data?.job_id}
                </div>
              </div>
            )}
            <div className="col-md-12">
              <div className="jobDetailsOffList">
                <h4 className="jobOffcanvasHead">
                  {JOB_POST_INPUT_LABLE[selected_languageCode].JOB_DESCRIPTION}
                </h4>
                {data?.description}
              </div>
            </div>
            {data?.ratings.length ? (
              <>
                <div className="col-md-6">
                  <div className="jobDetailsOffList">
                    <h4 className="jobOffcanvasHead">
                      {LABELS[selected_languageCode].RATING}
                    </h4>
                    <a href="javascript:void(0)" className="provi_userRating">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                          fill="#FBC418"
                        />
                      </svg>
                      {data?.ratings[0].rating}
                    </a>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="jobDetailsOffList">
                    <h4 className="jobOffcanvasHead">
                      {LABELS[selected_languageCode].REVIEW}
                    </h4>
                    <a href="javascript:void(0)" className="provi_userRating">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                          fill="#FBC418"
                        />
                      </svg>
                      {data?.ratings[0].reviews}
                    </a>
                  </div>
                </div>
              </>
            ) : (
              ""
            )}
            {bid_details?.nda_file?.name ? (
              <div>
                <h4 className="jobOffcanvasHead">
                  {" "}
                  {
                    JOB_POST_INPUT_LABLE[selected_languageCode]
                      .SHOW_NDA_DOCUMENT
                  }{" "}
                </h4>
                <JobMediaDisplay
                  data={[
                    {
                      name: bid_details?.nda_file?.name,
                      downloadLink: bid_details.nda_file?.downloadLink,
                    },
                  ]}
                />
              </div>
            ) : (
              ""
            )}
            <div className="col-md-12">
              <div className="jobDetailsOffList">
                {data?.media_name?.length > 0 ? (
                  <>
                    <h4 className="jobOffcanvasHead">
                      {JOB_POST_INPUT_LABLE[selected_languageCode].DOCUMENTS}
                    </h4>
                    <div className="jobDetailsOff_pdf">
                      <JobMediaDisplay
                        data={data?.media_name?.map((it, i) => {
                          return {
                            name: it,
                            downloadLink: data.downloadLinks?.length
                              ? data.downloadLinks[i]
                              : "",
                          };
                        })}
                      />
                    </div>
                  </>
                ) : (
                  " "
                )}
                {/* <h4 className="jobOffcanvasHead">
                      {JOB_POST_INPUT_LABLE[selected_languageCode].DOCUMENTS}
                    </h4> */}
                {/* <div className="jobDetailsOff_pdf">
                      <JobMediaDisplay
                        data={data?.media_name?.map((it, i) => {
                          return {
                            name: it,
                            downloadLink: data.downloadLinks?.length
                              ? data.downloadLinks[i]
                              : "",
                          };
                        })}
                      />
                    </div> */}
              </div>
            </div>
          </div>

          <>
         
            <ViewBidDetails
              selected_languageCode={selected_languageCode}
              data={bid_details}
              job_details={data}
              register={register}
              setModalShow={setModalShow}
              requestbid={requestbid}
            />
            {data?.add_more_task?.length ? (
              <div className="col-12">
                <div className="service_proTitle">
                  <h4>
                    {ROLE_CONTENT[selected_languageCode].NEW_TASK}
                  </h4>
                </div>

                <div className="row g-4">
                  {data?.add_more_task?.map((value, index) => {
                    return (
                      <>
                        <div className="col-md-12">
                          <div className="job_submitedCard">
                            <div className="jobEditId">
                              <p className="mb-0">
                                Job id : {data?.job_id}{" "}
                                <span className="newTag">New</span>
                              </p>
                              <div className="hourlyAED">
                                <div className="hourlyPriceBtn">
                                  {/* {data?.job_quote + " " + "Price"} */}
                                  {data.job_quote[selected_languageCode] +
                                    " " +
                                    JOB_POST_INPUT_LABLE[selected_languageCode]
                                      .PRICE}
                                  {/* Hourly Price */}
                                </div>
                                <div className="hourlyAedDay">
                                  {COMMON_MODAL[selected_languageCode].AED} |
                                  {/* {bid_details?.price} |{" "} */}
                                  {value?.task_budget}
                                  <span>
                                    {" "}
                                    {value?.task_time?.days
                                      ? value?.task_time?.days +
                                        " " +
                                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                                      : ""}
                                    {value?.task_time?.hours
                                      ? value?.task_time?.hours +
                                        " " +
                                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                                      : ""}
                                    {value?.task_time?.minutes
                                      ? value?.task_time?.minutes +
                                        " " +
                                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                                      : ""}{" "}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="jobUserBox mb-2">
                              <div className="jobDlt_userImg">
                                <img
                                  src={
                                    bid_details?.provider_id?.profilePic
                                      ? `${BASEURL}/${bid_details?.provider_id?.profilePic}`
                                      : "/assets/img/userdummy.png"
                                  }
                                  alt=""
                                />
                              </div>
                              <h4 className="jobUserNameText">
                                {/* John Smith*/}
                                {bid_details?.provider_id.fullName}
                              </h4>
                            </div>

                            <p className="jobDescription">
                              {value?.description?.length > 250
                                ? noteShow == index
                                  ? value?.description
                                  : value?.description?.slice(0, 250) + "..."
                                : value?.description}
                              {value?.description?.length > 250 ? (
                                noteShow != index ? (
                                  <a
                                    style={{
                                      color: "var(--theme-primary-green-color)",
                                      cursor: "pointer",
                                    }}
                                    onClick={(e) => {
                                      setNoteShow(null);
                                    }}
                                  >
                                    {
                                      JOB_DETAILS_CONTENT[selected_languageCode]
                                        .SHOW_MORE
                                    }
                                  </a>
                                ) : (
                                  <a
                                    style={{
                                      color: "var(--theme-primary-green-color)",
                                      cursor: "pointer",
                                    }}
                                    onClick={(e) => {
                                      setNoteShow(false);
                                    }}
                                  >
                                    {" "}
                                    {
                                      JOB_DETAILS_CONTENT[selected_languageCode]
                                        .LESS
                                    }
                                  </a>
                                )
                              ) : null}
                            </p>
                            <div>
                              <div className="hourly_aedBox">
                                <span className="jobSubmittedDate">
                                  {/* Job Submitted on : 3 May, 2024 */}
                                  {`${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].BID_SUBMITED_ON}`}
                                  {bid_details?.createdAt &&
                                    moment(
                                      bid_details?.createdAt,
                                      "YYYY-MM-DD"
                                    ).format("D MMM, YYYY")}{" "}
                                </span>
                              </div>

                              <JobMediaDisplay
                                data={value?.task_media_name?.map((val, i) => {
                                  return {
                                    name: val,
                                    downloadLink: value.task_downloadLinks
                                      ?.length
                                      ? value?.task_downloadLinks[i]
                                      : "",
                                  };
                                })}
                              />
                              <div className="pdfDesignBox">
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M8.00002 0.666992C4.92616 0.666992 3.0206 1.34658 1.91621 2.60157C0.824164 3.84254 0.666687 5.48556 0.666687 7.00033C0.666687 8.51854 0.828294 10.1042 1.60517 11.318C2.38064 12.5297 3.68604 13.2541 5.66206 13.3275L6.93335 15.0225C7.46669 15.7337 8.53335 15.7337 9.06669 15.0225L10.338 13.3275C12.314 13.2541 13.6194 12.5297 14.3949 11.318C15.1717 10.1042 15.3334 8.51854 15.3334 7.00033C15.3334 5.48556 15.1759 3.84254 14.0838 2.60157C12.9794 1.34658 11.0739 0.666992 8.00002 0.666992ZM2.00002 7.00033C2.00002 5.51509 2.17588 4.32478 2.91716 3.48241C3.6461 2.65407 5.07388 2.00033 8.00002 2.00033C10.9262 2.00033 12.3539 2.65407 13.0829 3.48241C13.8242 4.32478 14 5.51509 14 7.00033C14 8.48211 13.8283 9.72983 13.2718 10.5993C12.7573 11.4032 11.8338 12.0003 10 12.0003C9.79018 12.0003 9.59259 12.0991 9.46669 12.267L8.00002 14.2225L6.53335 12.267C6.40745 12.0991 6.20986 12.0003 6.00002 12.0003C4.16628 12.0003 3.24269 11.4032 2.7282 10.5993C2.17175 9.72983 2.00002 8.48211 2.00002 7.00033Z"
                                    fill="#1E1E1E"
                                  />
                                </svg>
                                {
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .CHAT
                                }
                              </div>
                            </div>
                            <div className="jobViewDetails">
                              {user &&
                              user?.role == "customer" &&
                              value.task_status == "pending" ? (
                                <div className="job_acceptReject">
                                  <div className="viewJobBtn">
                                    <a
                                      href=""
                                      onClick={(e) => {
                                        e.preventDefault();
                                        setModalShow({
                                          status: "add_more",
                                          view_data: value,
                                          id: data._id,
                                          task_id: value._id,
                                          action_type: "edit",
                                        });
                                      }}
                                      className="viewMoreBTn"
                                      data-bs-toggle="offcanvas"
                                      data-bs-target="#offcanvasRight"
                                      aria-controls="offcanvasRight"
                                    >
                                      {
                                        JOB_DETAILS_CONTENT[
                                          selected_languageCode
                                        ].EDIT_BUTTON
                                      }
                                    </a>
                                  </div>
                                  <button
                                    type="button"
                                    className="job_rejectBTn"
                                    onClick={() =>
                                      setModalShow({
                                        status: "delete_add_more",
                                        id: data._id,
                                        task_id: value._id,
                                      })
                                    }
                                  >
                                    {
                                      JOB_DETAILS_CONTENT[selected_languageCode]
                                        .DELETE_BUTTON
                                    }
                                  </button>
                                </div>
                              ) : user?.role == "provider" &&
                                value.task_status == "pending" ? (
                                <div className="jobLeftButton">
                                  <button
                                    type="button"
                                    className="offcanvas_borderBtn"
                                    onClick={() =>
                                      setModalShow({
                                        status: "reject-task",
                                        id: data._id,
                                        task_id: value._id,
                                        language: selected_languageCode,
                                      })
                                    }
                                  >
                                    {
                                      JOB_DETAILS_CONTENT[selected_languageCode]
                                        .REJECT_BUTTON
                                    }
                                  </button>
                                  <button
                                    type="submit"
                                    className="offcanvas_solidBtn"
                                    onClick={() =>
                                      setModalShow({
                                        status: "accept-task",
                                        id: data._id,
                                        task_id: value._id,
                                        language: selected_languageCode,
                                      })
                                    }
                                  >
                                    {
                                      JOB_DETAILS_CONTENT[selected_languageCode]
                                        .ACCEPT_BUTTON
                                    }
                                  </button>
                                </div>
                              ) : value?.task_status == "reject" ? (
                                <span style={{ color: "red" }}>Rejected</span>
                              ) : (
                                <span style={{ color: "green" }}>Accepted</span>
                              )}

                              {/* {data.status == "reject" ||
                          data.status == "accept" ? (
                            ""
                          ) : (
                            <div className="jobLeftButton">
                              <button
                                type="button"
                                className="offcanvas_borderBtn"
                                onClick={() =>
                                  setModalShow({
                                    status: "reject",
                                    id: data._id,
                                    language: selected_languageCode,
                                  })
                                }
                              >
                                {
                                  JOB_DETAILS_CONTENT[selected_languageCode]
                                    .REJECT_BUTTON
                                }
                              </button>
                              <button
                                type="submit"
                                className="offcanvas_solidBtn"
                                onClick={() =>
                                  setModalShow({
                                    status: "accept",
                                    id: data._id,
                                    language: selected_languageCode,
                                  })
                                }
                              >
                                {
                                  JOB_DETAILS_CONTENT[selected_languageCode]
                                    .ACCEPT_BUTTON
                                }
                              </button>
                            </div>
                          )} */}
                            </div>
                          </div>
                        </div>
                      </>
                    );
                  })}
                </div>
              </div>
            ) : (
              ""
            )}
          </>
        </div>
      )}
    </>
  );
};

export default JobDetailsForProvider;
