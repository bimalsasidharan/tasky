import React, { useEffect, useState } from "react";
import {
  COMMON_MODAL,
  JOB_CONTENT,
  JOB_FILTER,
  JOB_POST_INPUT_LABLE,
  MILESTONE_FORM,
  POST_BANNER_HEADING,
  SERVICES_CONTENT,
} from "@/utils/constant";
import moment from "moment";
import Link from "next/link";
import {
  JOB_DETAILS_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
} from "../../../utils/constant";
import JobMediaDisplay from "../JobMediaDisplay";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import CommanModal from "@/components/Modals/CommanModal";
import { ROLE_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import useRequest from "@/hooks/useRequest";
import toast from "react-hot-toast";
import ChatIcond from "./ChatIcond";
const JobinProcessCards = ({
  detaildata,
  showMore,
  showLess,
  selected_languageCode,
  detailbid,
  show,
  setModalShow,
  award_bid,
  request,
  api_call_request,
  loading,
  params,
}) => {
  const { user } = useSelector((state) => state.auth);
  const router = useRouter();
  const [noteShow, setNoteShow] = useState(null);
  const [milestone_view, setmileStone_view] = useState("two");
  const [modalsShow, setModalsShow] = useState(false);

  const {
    request: requestPayment,
    response: responsePayment,
    loading: loadingPayment,
  } = useRequest();

  const {
    request: requestPaymentRealeased,
    response: responsePaymentRealeased,
    loading: loadingPaymentRealeased,
  } = useRequest();

  const {
    request: requestMileStonePayment,
    response: responseMileStonePayment,
    loading: loadingMileStonePayment,
  } = useRequest();

  const change_milestone_status = (milestone_index, status, bid_id) => {
    request("POST", apis.CHANGE_MILESTONE_STATUS, {
      milestone_index,
      status,
      bid_id,
      language: selected_languageCode,
    });
  };

  useEffect(() => {
    if (responsePayment) {
      if (responsePayment.status) {
        api_call_request(
          "GET",
          `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
        );
        toast.success(responsePayment.message);
        setModalsShow(false);
      }
    }
  }, [responsePayment]);
  useEffect(() => {
    if (responseMileStonePayment) {
      if (responseMileStonePayment.status) {
        toast.success(responseMileStonePayment.message);
        setModalsShow(false);
        api_call_request(
          "GET",
          `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
        );
      }
    }
  }, [responseMileStonePayment]);

  useEffect(() => {
    if (responsePaymentRealeased) {
      if (responsePaymentRealeased.status) {
        toast.success(responsePaymentRealeased.message);
        setModalsShow(false);
        api_call_request(
          "GET",
          `${apis.GET_JOB_DETAILS}/${params.id}?language=${selected_languageCode}`
        );
      }
    }
  }, [responsePaymentRealeased]);

 

  return (
    <>
      <div className="job_submitedBox job_submitDetails">
        <div className="row g-4">
          <div className="col-md-12">
            <div className="job_submitedCard">
              <div className="jobEditId">
                <h4 className="job_workName">
                  {/* Designing Work */}
                  {detaildata?.title} {`${detaildata?.job_id}`}
                </h4>
                <div className="job_editRemove">
                  {detaildata?.request_for_fund ? (
                    <span style={{ color: "#198754", fontSize: "18px"}}>
                      {" "}
                     {`${
                        JOB_POST_INPUT_LABLE[selected_languageCode]
                          .REQUESTED_FOR_FUND
                      } (${detaildata?.request_for_fund_count > 0 ? detaildata?.request_for_fund_count : ""})`}
                    </span>
                  ) : (
                    ""
                  )}
                </div>
                {detaildata?.total_bid_receive <= 0 ? (
                  <div className="job_editRemove">
                    <Link href={`/jobpost/edit/${detaildata?._id}`}>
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
                      onClick={() => setModalShow(detaildata?._id)}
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
              <div className="job_workMultipal">
                {/* Graphic Design/Logo Design */}
                {/* {detaildata?.categoryContent &&
                detaildata.categoryContent.length > 0
                  ? detaildata.categoryContent[0]?.name
                  : ""}
                /
                {detaildata?.subcategorycontent &&
                detaildata.subcategorycontent.length > 0
                  ? detaildata.subcategorycontent[0]?.name
                  : ""} */}
                {detaildata.categoryContent?.length > 0
                  ? detaildata.categoryContent[0]?.name +
                    " / " +
                    detaildata.subcategorycontent[0]?.name
                  : JOB_CONTENT[selected_languageCode].JOB_OTHER}
              </div>
              <p className="jobDescription">
                {detaildata?.description?.length > 250
                  ? show
                    ? detaildata?.description
                    : detaildata?.description?.slice(0, 250) + "..."
                  : detaildata?.description}
                {detaildata?.description?.length > 250 ? (
                  !show ? (
                    <a
                      style={{
                        color: "var(--theme-primary-green-color)",
                        cursor: "pointer",
                      }}
                      onClick={showMore}
                    >
                      {JOB_DETAILS_CONTENT[selected_languageCode].SHOW_MORE}
                    </a>
                  ) : (
                    <a
                      style={{
                        color: "var(--theme-primary-green-color)",
                        cursor: "pointer",
                      }}
                      onClick={showLess}
                    >
                      {" "}
                      {JOB_DETAILS_CONTENT[selected_languageCode].LESS}
                    </a>
                  )
                ) : null}
              </p>

              {detaildata?.job_status && <span className="jobSubmittedDate">
              {JOB_DETAILS_CONTENT[selected_languageCode].STATUS}: {detaildata?.job_status === "in_process"? "In Progress":""}
                </span>}
              <div className="hourly_aedBox">
                <span className="jobSubmittedDate">
                  {
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      .JOB_SUBMITED_ON
                  }{" "}
                  :{" "}
                  {detaildata?.createdAt &&
                    moment(detaildata?.createdAt, "YYYY-MM-DD").format(
                      "D MMM, YYYY"
                    )}{" "}
                </span>
                <div className="hourlyPrice_local">
                  {detaildata?.service_location == "Local" ? (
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
                      {detaildata?.city}
                    </div>
                  ) : (
                    ""
                  )}
                  <div className="hourlyPriceBtn">
                    {detaildata.job_quote[selected_languageCode] +
                      " " +
                      JOB_POST_INPUT_LABLE[selected_languageCode].PRICE}
                  </div>
                </div>
              </div>

              <JobMediaDisplay
                data={detaildata?.media_name?.map((it, i) => {
                  return {
                    name: it,
                    downloadLink: detaildata.downloadLinks?.length
                      ? detaildata?.downloadLinks[i]
                      : "",
                  };
                })}
              />

              <div className="jobViewDetails">
                <div className="hourlyAedDay">
                  {COMMON_MODAL[selected_languageCode].AED} {detaildata?.budget}{" "}
                  |{" "}
                  <span>
                    {/* in 2 days in{" "} */}
                    {detaildata?.time?.days
                      ? detaildata?.time?.days +
                        " " +
                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                      : ""}{" "}
                    {detaildata?.time?.hours
                      ? detaildata?.time?.hours +
                        " " +
                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                      : ""}{" "}
                    {detaildata?.time?.minutes
                      ? detaildata?.time?.minutes +
                        " " +
                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                      : ""}
                  </span>
                </div>
                <span>
                  {
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      .PROJECT_END_DATE
                  }
                  :{" "}
                  {moment(detaildata?.project_end_date).format("DD MMM, YYYY")}
                </span>
              </div>
            </div>
          </div>

          {detaildata.award_provider ? (
            <>
              <div className="col-12">
                <div className="service_proTitle">
                  <h4>
                    {ROLE_CONTENT[selected_languageCode].PROVIDER}
                    {/* Service Provider */}
                  </h4>
                </div>
                <div className="row g-4">
                  {award_bid ? (
                    <div className="col-md-12">
                      <div className="job_submitedCard">
                        <div className="jobEditId">
                          <div className="jobUserBox">
                            <div className="jobDlt_userImg">
                              <img
                                src={
                                  award_bid?.provider?.profilePic
                                    ? `${BASEURL}/${award_bid?.provider?.profilePic}`
                                    : "/assets/img/userdummy.png"
                                }
                                alt=""
                              />
                            </div>
                            <h4 className="jobUserNameText">
                              {/* John Smith*/}
                              {award_bid?.provider.fullName}
                            </h4>
                          </div>
                          <div className="hourlyAED">
                            <div className="hourlyAedDay">
                              {COMMON_MODAL[selected_languageCode].AED}{" "}
                              {/* {award_bid?.price} |{" "} */}
                              {award_bid?.milestone?.length
                                ? award_bid?.job_quote["en"] == "Hourly"
                                  ? award_bid?.milestone?.reduce(
                                      (acum, val) => {
                                        const amount =
                                          parseFloat(val.amount) || 0;
                                        const duration =
                                          parseFloat(val.duration) || 0;

                                        return acum + amount * duration;
                                      },
                                      0
                                    )
                                  : award_bid?.milestone?.reduce(
                                      (acum, val) => {
                                        const amount =
                                          parseFloat(val.amount) || 0;

                                        return acum + amount;
                                      },
                                      0
                                    )
                                : award_bid?.price}
                              {award_bid.duration
                                ? " |" +
                                  " " +
                                  MILESTONE_FORM[selected_languageCode][
                                    "TOTAL_HOURS"
                                  ] +
                                  " " +
                                  award_bid.duration
                                : ""}
                            </div>
                          </div>
                        </div>
                        <div className="level_reviewDiv">
                          <div className="provi_userLevel p-0">
                            {SERVICES_CONTENT[selected_languageCode].LEVEL} -{" "}
                            {award_bid?.provider?.exprience_level}
                            {award_bid?.provider?.exprience_type ===
                            "Common" ? (
                              <span>
                                <Common />
                                {JOB_FILTER[selected_languageCode].COMMON}
                              </span>
                            ) : award_bid?.provider?.exprience_type ===
                              "Rare" ? (
                              <span>
                                <Rare />
                                {JOB_FILTER[selected_languageCode].RARE}
                              </span>
                            ) : award_bid?.provider?.exprience_type ===
                              "Epic" ? (
                              <span>
                                <Epic />
                                {JOB_FILTER[selected_languageCode].EPIC}
                              </span>
                            ) : award_bid?.provider?.exprience_type ===
                              "Legendary" ? (
                              <span>
                                <Legendary />
                                {JOB_FILTER[selected_languageCode].LEGENDARY}
                              </span>
                            ) : (
                              " "
                            )}
                          </div>
                          <div className="ratingDltBox">
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M15.4884 7.0422L12.3173 9.8097L13.2672 13.93C13.3175 14.1454 13.3031 14.3708 13.226 14.5781C13.1488 14.7854 13.0123 14.9654 12.8334 15.0955C12.6545 15.2256 12.4413 15.3001 12.2203 15.3096C11.9993 15.3192 11.7804 15.2634 11.591 15.1492L7.9973 12.9695L4.41136 15.1492C4.22192 15.2634 4.00303 15.3192 3.78205 15.3096C3.56107 15.3001 3.34781 15.2256 3.16894 15.0955C2.99006 14.9654 2.85351 14.7854 2.77635 14.5781C2.69919 14.3708 2.68485 14.1454 2.73511 13.93L3.68363 9.81392L0.511832 7.0422C0.344072 6.89752 0.222765 6.70652 0.163121 6.49317C0.103478 6.27981 0.108154 6.0536 0.176562 5.84289C0.244971 5.63218 0.374067 5.44636 0.547662 5.30873C0.721257 5.1711 0.931623 5.08779 1.15238 5.06923L5.33316 4.70712L6.96511 0.814625C7.05034 0.610379 7.19408 0.435913 7.37826 0.313197C7.56243 0.190481 7.7788 0.125 8.00011 0.125C8.22143 0.125 8.43779 0.190481 8.62197 0.313197C8.80614 0.435913 8.94989 0.610379 9.03511 0.814625L10.672 4.70712L14.8514 5.06923C15.0721 5.08779 15.2825 5.1711 15.4561 5.30873C15.6297 5.44636 15.7588 5.63218 15.8272 5.84289C15.8956 6.0536 15.9003 6.27981 15.8406 6.49317C15.781 6.70652 15.6597 6.89752 15.4919 7.0422H15.4884Z"
                                fill="#FBC418"
                              ></path>
                            </svg>
                            {award_bid?.provider?.reviews?.averageRating
                              ? award_bid?.provider?.reviews?.averageRating?.toFixed(
                                  1
                                )
                              : 0}
                            (
                            {award_bid?.provider?.reviews?.count +
                              " " +
                              JOB_DETAILS_CONTENT[selected_languageCode].REVIEW}
                            )
                          </div>
                        </div>

                        <p className="jobDescription">
                          {/* Lorem ipsum dolor sit amet consectetur.
                                    Fusce mattis lorem cursus in. Eget nibh
                                    tempus vestibulum massa sit urna convallis
                                    sodales duis. Sapien mattis ipsum sit nisl
                                    malesuada ac fringilla. Felis aenean
                                    lobortis elementum porttitor orci ipsum. */}
                          {/* {award_bid?.note} */}
                          {award_bid?.note?.length > 250
                            ? noteShow
                              ? award_bid?.note
                              : award_bid?.note?.slice(0, 250) + "..."
                            : award_bid?.note}
                          {award_bid?.note?.length > 250 ? (
                            !noteShow ? (
                              <a
                                style={{
                                  color: "var(--theme-primary-green-color)",
                                  cursor: "pointer",
                                }}
                                onClick={(e) => {
                                  setNoteShow(true);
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

                        {award_bid?.milestone?.length ? (
                          <div className="work_millstoneBox">
                            <h4 className="work_millstoneTitle">
                              {
                                JOB_DETAILS_CONTENT[selected_languageCode]
                                  .WORK_WITH_MILESTONE
                              }
                              {/* Work with millstone */}
                            </h4>
                            <div className="tableBGBox">
                              <div
                                className={`table-responsive ${
                                  award_bid?.milestone?.length > 4
                                    ? ""
                                    : "table-auto-none"
                                }`}
                              >
                                <table className="table">
                                  <thead>
                                    <tr>
                                      <th scope="col">
                                        {
                                          MILESTONE_FORM[selected_languageCode]
                                            .MILESTONE
                                        }
                                      </th>
                                      <th scope="col">
                                        {
                                          MILESTONE_FORM[selected_languageCode]
                                            .MILESTONE_DESCRIPTION
                                        }
                                      </th>
                                      <th scope="col">
                                        {detaildata?.job_quote["en"] == "Fixed"
                                          ? MILESTONE_FORM[
                                              selected_languageCode
                                            ].DATE
                                          : MILESTONE_FORM[
                                              selected_languageCode
                                            ].TOTAL_HOURS}
                                      </th>

                                      <th scope="col">
                                        {
                                          MILESTONE_FORM[selected_languageCode]
                                            .MILESTONE_AMOUNT
                                        }
                                      </th>
                                      {detaildata?.job_quote["en"] ==
                                        "Hourly" && (
                                        <th scope="col">
                                          {
                                            MILESTONE_FORM[
                                              selected_languageCode
                                            ].TOTAL_PRICE
                                          }
                                        </th>
                                      )}
                                      {detaildata?.job_quote["en"] ==
                                        "Hourly" && (
                                        <th scope="col">
                                          {
                                            MILESTONE_FORM[
                                              selected_languageCode
                                            ].DATE
                                          }
                                        </th>
                                      )}
                                      <th scope="col">
                                        {
                                          MILESTONE_FORM[selected_languageCode]
                                            .STATUS
                                        }
                                      </th>
                                      <th scope="col">
                                        {
                                          MILESTONE_FORM[selected_languageCode]
                                            .OTHER
                                        }
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {award_bid?.milestone?.map((it, i) => {
                                      if (milestone_view !== "all") {
                                        if (i <= 1) {
                                          return (
                                            <tr>
                                              <td>{it.milestone_name}</td>
                                              <td>
                                                <p className="tableDescription">
                                                  {it.description?.slice(0, 25)}
                                                  ...
                                                </p>
                                              </td>
                                              <td>
                                                {it.date
                                                  ? moment(
                                                      it.date,
                                                      "YYYY-MM-DD"
                                                    ).format("D MMM YYYY")
                                                  : it?.duration}
                                              </td>

                                              <td>
                                                {
                                                  COMMON_MODAL[
                                                    selected_languageCode
                                                  ].AED
                                                }{" "}
                                                {it.amount}
                                              </td>

                                              {it.duration && (
                                                <td>
                                                  {
                                                    COMMON_MODAL[
                                                      selected_languageCode
                                                    ].AED
                                                  }{" "}
                                                  {it.duration
                                                    ? it.amount * it.duration
                                                    : it.amount}
                                                </td>
                                              )}
                                              {it.endDate && (
                                                <td>
                                                  {moment(
                                                    it.endDate,
                                                    "YYYY-MM-DD"
                                                  ).format("DD MMM YYYY")}
                                                </td>
                                              )}
                                              <td>
                                                <div
                                                  className={`table_status  ${
                                                    it.status == "requested"
                                                      ? "table_requested"
                                                      : it.status == "funded"
                                                      ? "table_funded"
                                                      : it.status == "realesed"
                                                      ? "table_released"
                                                      : it.status == "cancelled"
                                                      ? "table_cancelled"
                                                      : ""
                                                  }`}
                                                >
                                                  {it.status == "requested"
                                                    ? `${MILESTONE_FORM[selected_languageCode].REQUESTED}`
                                                    : it.status == "funded"
                                                    ? `${MILESTONE_FORM[selected_languageCode].FUNDED}`
                                                    : it.status == "realesed"
                                                    ? `${MILESTONE_FORM[selected_languageCode].RELEASED}`
                                                    : it.status == "cancelled"
                                                    ? `${MILESTONE_FORM[selected_languageCode].CANCELED}`
                                                    : ""}
                                                </div>
                                              </td>
                                              <td>
                                                <div className="table_flexDiv">
                                                  <a
                                                    href=""
                                                    onClick={(e) => {
                                                      e.preventDefault();
                                                      setModalsShow({
                                                        type: "view",
                                                        resetData: {
                                                          ...it,
                                                          index: i,
                                                        },
                                                        bid_id: award_bid?._id,
                                                      });
                                                    }}
                                                    className="table_linkTag"
                                                  >
                                                    {
                                                      MILESTONE_FORM[
                                                        selected_languageCode
                                                      ].VIEW
                                                    }
                                                    {/* View */}
                                                  </a>

                                                  {it?.status != "realesed" ? (
                                                    <div className="table_dropBox">
                                                      <div className="dropdown">
                                                        <a
                                                          className="dropdown-toggle table_editIcon"
                                                          href="#"
                                                          role="button"
                                                          data-bs-toggle="dropdown"
                                                          aria-expanded="false"
                                                        >
                                                          <svg
                                                            width="14"
                                                            height="14"
                                                            viewBox="0 0 14 14"
                                                            fill="none"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                          >
                                                            <path
                                                              fill-rule="evenodd"
                                                              clip-rule="evenodd"
                                                              d="M5.83268 7.00065C5.83268 7.64498 6.35502 8.16732 6.99935 8.16732C7.64368 8.16732 8.16602 7.64498 8.16602 7.00065C8.16602 6.35632 7.64368 5.83398 6.99935 5.83398C6.35502 5.83398 5.83268 6.35632 5.83268 7.00065Z"
                                                              stroke="currentColor"
                                                              stroke-width="1.16667"
                                                              stroke-linecap="round"
                                                              stroke-linejoin="round"
                                                            />
                                                            <path
                                                              fill-rule="evenodd"
                                                              clip-rule="evenodd"
                                                              d="M5.83268 11.6667C5.83268 12.311 6.35502 12.8333 6.99935 12.8333C7.64368 12.8333 8.16602 12.311 8.16602 11.6667C8.16602 11.0223 7.64368 10.5 6.99935 10.5C6.35502 10.5 5.83268 11.0223 5.83268 11.6667Z"
                                                              stroke="currentColor"
                                                              stroke-width="1.16667"
                                                              stroke-linecap="round"
                                                              stroke-linejoin="round"
                                                            />
                                                            <path
                                                              fill-rule="evenodd"
                                                              clip-rule="evenodd"
                                                              d="M5.83268 2.33268C5.83268 2.97701 6.35502 3.49935 6.99935 3.49935C7.64368 3.49935 8.16602 2.97701 8.16602 2.33268C8.16602 1.68835 7.64368 1.16602 6.99935 1.16602C6.35502 1.16602 5.83268 1.68835 5.83268 2.33268Z"
                                                              stroke="currentColor"
                                                              stroke-width="1.16667"
                                                              stroke-linecap="round"
                                                              stroke-linejoin="round"
                                                            />
                                                          </svg>
                                                        </a>

                                                        <ul className="dropdown-menu dropdown-menu-end ">
                                                          <li>
                                                            {it?.status !=
                                                            "funded" ? (
                                                              <a
                                                                className="dropdown-item"
                                                                href="#"
                                                                onClick={(
                                                                  e
                                                                ) => {
                                                                  e.preventDefault();
                                                                  setModalsShow(
                                                                    {
                                                                      type: "MileStone_Payment",
                                                                      milestone_id:
                                                                        it?._id,
                                                                      job_payment_type:
                                                                        "milestone",
                                                                      job_id:
                                                                        award_bid?.job_id,
                                                                      payment_method:
                                                                        "card",
                                                                      amount:
                                                                        it?.amount,
                                                                      bid_id:
                                                                        award_bid?._id,
                                                                    }
                                                                  );
                                                                }}
                                                              >
                                                                {
                                                                  MILESTONE_FORM[
                                                                    selected_languageCode
                                                                  ].FUNDED
                                                                }
                                                                {/* Funded  */}
                                                              </a>
                                                            ) : (
                                                              ""
                                                            )}
                                                          </li>
                                                          <li>
                                                            {it?.status ==
                                                              "funded" && (
                                                              <a
                                                                className="dropdown-item"
                                                                href="#"
                                                                onClick={(
                                                                  e
                                                                ) => {
                                                                  e.preventDefault();
                                                                  setModalsShow(
                                                                    {
                                                                      status:
                                                                        "payment_realeased",
                                                                      milestone_id:
                                                                        it?._id,
                                                                      type: "milestone",
                                                                      job_id:
                                                                        award_bid?.job_id,
                                                                      milestone_name:
                                                                        it?.milestone_name,
                                                                      job_payment_type:
                                                                        "milestone",
                                                                
                                                                      bid_id:
                                                                        award_bid?._id,
                                                                    }
                                                                  );
                                                                }}
                                                              >
                                                                {
                                                                  MILESTONE_FORM[
                                                                    selected_languageCode
                                                                  ].RELEASED
                                                                }
                                                              </a>
                                                            )}
                                                          </li>
                                                          <li>
                                                            <a
                                                              className="dropdown-item"
                                                              href=""
                                                              onClick={(e) => {
                                                                e.preventDefault();

                                                                e.preventDefault();
                                                                change_milestone_status(
                                                                  i,
                                                                  "cancelled",
                                                                  award_bid?._id
                                                                );
                                                              }}
                                                            >
                                                              {
                                                                MILESTONE_FORM[
                                                                  selected_languageCode
                                                                ].CANCELED
                                                              }
                                                              {/* Canceled */}
                                                            </a>
                                                          </li>
                                                        </ul>
                                                      </div>
                                                    </div>
                                                  ) : (
                                                    ""
                                                  )}
                                                </div>
                                              </td>
                                            </tr>
                                          );
                                        }
                                      } else {
                                        return (
                                          <tr>
                                            <td>{it.milestone_name}</td>
                                            <td>
                                              {moment(
                                                it.date,
                                                "YYYY-MM-DD"
                                              ).format("D MMM YYYY")}
                                            </td>
                                            <td>
                                              <p className="tableDescription">
                                                {it.description?.slice(0, 25)}
                                                ...
                                              </p>
                                            </td>
                                            <td>
                                              {
                                                COMMON_MODAL[
                                                  selected_languageCode
                                                ].AED
                                              }{" "}
                                              {it.amount}
                                            </td>
                                            <td>
                                              <div
                                                className={`table_status  ${
                                                  it.status == "requested"
                                                    ? "table_requested"
                                                    : it.status == "funded"
                                                    ? "table_funded"
                                                    : it.status == "realesed"
                                                    ? "table_released"
                                                    : it.status == "cancelled"
                                                    ? "table_cancelled"
                                                    : ""
                                                }`}
                                              >
                                                {it.status == "requested"
                                                  ? `${MILESTONE_FORM[selected_languageCode].REQUESTED}`
                                                  : it.status == "funded"
                                                  ? `${MILESTONE_FORM[selected_languageCode].FUNDED}`
                                                  : it.status == "realesed"
                                                  ? `${MILESTONE_FORM[selected_languageCode].RELEASED}`
                                                  : it.status == "cancelled"
                                                  ? `${MILESTONE_FORM[selected_languageCode].CANCELED}`
                                                  : ""}
                                              </div>
                                            </td>
                                            <td>
                                              <div className="table_flexDiv">
                                                <a
                                                  href=""
                                                  onClick={(e) => {
                                                    e.preventDefault();
                                                    setModalsShow({
                                                      type: "view",
                                                      resetData: {
                                                        ...it,
                                                        index: i,
                                                      },
                                                      bid_id: award_bid?._id,
                                                    });
                                                  }}
                                                  className="table_linkTag"
                                                >
                                                  {
                                                    MILESTONE_FORM[
                                                      selected_languageCode
                                                    ].VIEW
                                                  }
                                                </a>

                                                {it?.status != "realesed" ? (
                                                  <div className="table_dropBox">
                                                    <div className="dropdown">
                                                      <a
                                                        className="dropdown-toggle table_editIcon"
                                                        href="#"
                                                        role="button"
                                                        data-bs-toggle="dropdown"
                                                        aria-expanded="false"
                                                      >
                                                        <svg
                                                          width="14"
                                                          height="14"
                                                          viewBox="0 0 14 14"
                                                          fill="none"
                                                          xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                          <path
                                                            fill-rule="evenodd"
                                                            clip-rule="evenodd"
                                                            d="M5.83268 7.00065C5.83268 7.64498 6.35502 8.16732 6.99935 8.16732C7.64368 8.16732 8.16602 7.64498 8.16602 7.00065C8.16602 6.35632 7.64368 5.83398 6.99935 5.83398C6.35502 5.83398 5.83268 6.35632 5.83268 7.00065Z"
                                                            stroke="currentColor"
                                                            stroke-width="1.16667"
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                          />
                                                          <path
                                                            fill-rule="evenodd"
                                                            clip-rule="evenodd"
                                                            d="M5.83268 11.6667C5.83268 12.311 6.35502 12.8333 6.99935 12.8333C7.64368 12.8333 8.16602 12.311 8.16602 11.6667C8.16602 11.0223 7.64368 10.5 6.99935 10.5C6.35502 10.5 5.83268 11.0223 5.83268 11.6667Z"
                                                            stroke="currentColor"
                                                            stroke-width="1.16667"
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                          />
                                                          <path
                                                            fill-rule="evenodd"
                                                            clip-rule="evenodd"
                                                            d="M5.83268 2.33268C5.83268 2.97701 6.35502 3.49935 6.99935 3.49935C7.64368 3.49935 8.16602 2.97701 8.16602 2.33268C8.16602 1.68835 7.64368 1.16602 6.99935 1.16602C6.35502 1.16602 5.83268 1.68835 5.83268 2.33268Z"
                                                            stroke="currentColor"
                                                            stroke-width="1.16667"
                                                            stroke-linecap="round"
                                                            stroke-linejoin="round"
                                                          />
                                                        </svg>
                                                      </a>

                                                      <ul className="dropdown-menu dropdown-menu-end ">
                                                        <li>
                                                          {it?.status !=
                                                          "funded" ? (
                                                            <a
                                                              className="dropdown-item"
                                                              href="#"
                                                              onClick={(e) => {
                                                                e.preventDefault();
                                                                setModalsShow({
                                                                  type: "MileStone_Payment",
                                                                  milestone_id:
                                                                    it?._id,
                                                                  job_payment_type:
                                                                    "milestone",
                                                                  job_id:
                                                                    award_bid?.job_id,
                                                                  payment_method:
                                                                    "card",
                                                                  amount:
                                                                    it?.amount,
                                                                  bid_id:
                                                                    award_bid?._id,
                                                                });
                                                              }}
                                                            >
                                                              {
                                                                MILESTONE_FORM[
                                                                  selected_languageCode
                                                                ].FUNDED
                                                              }
                                                              {/* Funded  */}
                                                            </a>
                                                          ) : (
                                                            ""
                                                          )}
                                                        </li>
                                                        <li>
                                                          {it?.status ==
                                                            "funded" && (
                                                            <a
                                                              className="dropdown-item"
                                                              href="#"
                                                              onClick={(e) => {
                                                                e.preventDefault();
                                                                setModalsShow({
                                                                  status:
                                                                    "payment_realeased",
                                                                  milestone_id:
                                                                    it?._id,
                                                                  type: "milestone",
                                                                  job_id:
                                                                    award_bid?.job_id,
                                                                  milestone_name:
                                                                    it?.milestone_name,
                                                                  job_payment_type:
                                                                    "milestone",
                                                                  // amount:
                                                                  //   it?.amount,
                                                                  bid_id:
                                                                    award_bid?._id,
                                                                });
                                                              }}
                                                            >
                                                              {
                                                                MILESTONE_FORM[
                                                                  selected_languageCode
                                                                ].RELEASED
                                                              }
                                                              {/* Released */}
                                                            </a>
                                                          )}
                                                        </li>
                                                        <li>
                                                          <a
                                                            className="dropdown-item"
                                                            href=""
                                                            onClick={(e) => {
                                                              e.preventDefault();

                                                              e.preventDefault();
                                                              change_milestone_status(
                                                                i,
                                                                "cancelled",
                                                                award_bid?._id
                                                              );
                                                            }}
                                                          >
                                                            {
                                                              MILESTONE_FORM[
                                                                selected_languageCode
                                                              ].CANCELED
                                                            }
                                                            {/* Canceled */}
                                                          </a>
                                                        </li>
                                                      </ul>
                                                    </div>
                                                  </div>
                                                ) : (
                                                  ""
                                                )}
                                              </div>
                                            </td>
                                          </tr>
                                        );
                                      }
                                    })}
                                  </tbody>
                                </table>
                              </div>
                              {award_bid?.milestone.length > 2 ? (
                                milestone_view === "all" ? (
                                  <a
                                    href=""
                                    className="viewAllMill"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setmileStone_view("");
                                    }}
                                  >
                                    {
                                      MILESTONE_FORM[selected_languageCode]
                                        .VIEW_LESS_MILESTONE
                                    }
                                    {/* View All Millstone */}
                                  </a>
                                ) : (
                                  <a
                                    href=""
                                    className="viewAllMill"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setmileStone_view("all");
                                    }}
                                  >
                                    {
                                      MILESTONE_FORM[selected_languageCode]
                                        .VIEW_ALL_MILESTONE
                                    }
                                    {/* View All Millstone */}
                                  </a>
                                )
                              ) : (
                                ""
                              )}
                            </div>
                          </div>
                        ) : (
                          ""
                        )}

                        <div className="jobViewDetails">
                          <div>
                            <div className="hourly_aedBox">
                              <span className="jobSubmittedDate">
                                {/* Job Submitted on : 3 May, 2024 */}
                                {`${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].BID_SUBMITED_ON}`}{" "}
                                :{" "}
                                {award_bid?.createdAt &&
                                  moment(
                                    award_bid?.createdAt,
                                    "YYYY-MM-DD"
                                  ).format("D MMM, YYYY")}{" "}
                              </span>
                            </div>

                            <div style={{ display: "flex" }}>
                              {award_bid?.media_name?.length ? (
                                <div>
                                  <span>
                                    {
                                      JOB_POST_INPUT_LABLE[
                                        selected_languageCode
                                      ].ATTACHEMENT
                                    }{" "}
                                  </span>
                                  <JobMediaDisplay
                                    data={award_bid?.media_name?.map(
                                      (val, i) => {
                                        return {
                                          name: val,
                                          downloadLink: award_bid.downloadLinks
                                            ?.length
                                            ? award_bid?.downloadLinks[i]
                                            : "",
                                        };
                                      }
                                    )}
                                  />
                                </div>
                              ) : (
                                ""
                              )}
                              {award_bid?.nda_file?.name ? (
                                <div>
                                  <span>
                                    {" "}
                                    {
                                      JOB_POST_INPUT_LABLE[
                                        selected_languageCode
                                      ].SHOW_NDA_DOCUMENT
                                    }{" "}
                                  </span>
                                  <JobMediaDisplay
                                    data={[
                                      {
                                        name: award_bid?.nda_file?.name,
                                        downloadLink:
                                          award_bid.nda_file?.downloadLink,
                                      },
                                    ]}
                                  />
                                </div>
                              ) : (
                                ""
                              )}{" "}
                            </div>

                            <ChatIcond
                              router={router}
                              selected_languageCode={selected_languageCode}
                              detaildata={detaildata}
                              provider={award_bid}
                            />
                          </div>
                          <div className="job_rightInfoText">
                            {" "}
                            {detaildata.job_quote["en"] == "Fixed" &&
                            detaildata?.time?.days
                              ? detaildata?.time?.days +
                                " " +
                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                              : ""}{" "}
                            {detaildata.job_quote["en"] == "Fixed" &&
                            detaildata?.time?.hours
                              ? detaildata?.time?.hours +
                                " " +
                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                              : ""}{" "}
                            {detaildata.job_quote["en"] == "Fixed" &&
                            detaildata?.time?.minutes
                              ? detaildata?.time?.minutes +
                                " " +
                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                              : ""}{" "}
                            {detaildata.job_quote["en"] == "Hourly" &&
                            award_bid?.time?.days
                              ? award_bid?.time?.days +
                                " " +
                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                              : ""}{" "}
                            {detaildata.job_quote["en"] == "Hourly" &&
                            award_bid?.time?.hours
                              ? award_bid?.time?.hours +
                                " " +
                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                              : ""}{" "}
                            {detaildata.job_quote["en"] == "Hourly" &&
                            award_bid?.time?.minutes
                              ? award_bid?.time?.minutes +
                                " " +
                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                              : ""}{" "}
                            {award_bid.duration && award_bid?.price && (
                              <div>
                                Total Price:{" "}
                                <b>
                                  {" "}
                                  {award_bid.duration ||
                                    1 * award_bid?.price}{" "}
                                </b>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    ""
                  )}
                </div>
              </div>
            </>
          ) : (
            ""
          )}
          {detaildata?.add_more_task?.length ? (
            <div className="col-12">
              <div className="service_proTitle">
                <h4>
                  {ROLE_CONTENT[selected_languageCode].NEW_TASK}
                  {/* Service Provider */}
                </h4>
              </div>

              <div className="row g-4">
                {detaildata?.add_more_task?.map((value, index) => {
                  return (
                    <>
                      <div className="col-md-12">
                        <div className="job_submitedCard">
                          <div className="jobEditId">
                            <p className="mb-0">
                              Job id : {detaildata?.job_id}{" "}
                              <span className="newTag">
                                {value?.task_title}
                              </span>
                            </p>
                            <div className="hourlyAED">
                              <div className="hourlyPriceBtn">
                                {/* {detaildata?.job_quote + " " + "Price"} */}
                                {detaildata.job_quote[selected_languageCode] +
                                  " " +
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .PRICE}
                                {/* Hourly Price */}
                              </div>
                              <div className="hourlyAedDay">
                                {COMMON_MODAL[selected_languageCode].AED}
                                {/* {award_bid?.price} |{" "} */}
                                {value?.task_budget}|{" "}
                                <span>
                                  {" "}
                                  {value?.task_time?.days
                                    ? value?.task_time?.days +
                                      " " +
                                      `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                                    : ""}{" "}
                                  {value?.task_time?.hours
                                    ? value?.task_time?.hours +
                                      " " +
                                      `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                                    : ""}{" "}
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
                                  award_bid?.provider?.profilePic
                                    ? `${BASEURL}/${award_bid?.provider?.profilePic}`
                                    : "/assets/img/userdummy.png"
                                }
                                alt=""
                              />
                            </div>
                            <h4 className="jobUserNameText">
                              {/* John Smith*/}
                              {award_bid?.provider.fullName}
                            </h4>
                          </div>

                          <p className="jobDescription">
                            {value?.description?.length > 250
                              ? noteShow
                                ? value?.description
                                : value?.description?.slice(0, 250) + "..."
                              : value?.description}
                            {value?.description?.length > 250 ? (
                              !noteShow ? (
                                <a
                                  style={{
                                    color: "var(--theme-primary-green-color)",
                                    cursor: "pointer",
                                  }}
                                  onClick={(e) => {
                                    setNoteShow(true);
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
                                {`${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].BID_SUBMITED_ON}`}{" "}
                                :{" "}
                                {award_bid?.createdAt &&
                                  moment(
                                    award_bid?.createdAt,
                                    "YYYY-MM-DD"
                                  ).format("D MMM, YYYY")}{" "}
                              </span>
                            </div>

                            <JobMediaDisplay
                              data={value?.task_media_name?.map((val, i) => {
                                return {
                                  name: val,
                                  downloadLink: value.task_downloadLinks?.length
                                    ? value?.task_downloadLinks[i]
                                    : "",
                                };
                              })}
                            />
                            
                            <div className="request_fund">
                              <ChatIcond
                                router={router}
                                selected_languageCode={selected_languageCode}
                                detaildata={detaildata}
                                provider={award_bid}
                              />
                              {value?.request_for_fund ? (
                                <span style={{ color: "#198754" , fontSize: "18px"}}>
                                  {" "}
                                 { `${
                                    JOB_POST_INPUT_LABLE[selected_languageCode]
                                      .REQUESTED_FOR_FUND
                                  } (${value?.request_for_fund_count > 0 ? value?.request_for_fund_count : ""})`}
                                </span>
                              ) : (
                                ""
                              )}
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
                                        id: detaildata._id,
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
                                      JOB_DETAILS_CONTENT[selected_languageCode]
                                        .EDIT_BUTTON
                                    }
                                  </a>
                                </div>
                                <button
                                  type="button"
                                  className="job_rejectBTn"
                                  onClick={() =>
                                    setModalShow({
                                      status: "delete_add_more",
                                      id: detaildata._id,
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
                            ) : value.task_status === "accept" ? (
                              value.payment_paid === "complete" ? (
                                <p>The Task Payment Release Successfully.</p>
                              ) : value.payment_paid == "funded" ? (
                                <button
                                  type="button"
                                  className="btn btn-primary m-2"
                                  onClick={() =>
                                    setModalsShow({
                                      // type: "Accept_Payment",
                                      job_id: detaildata._id,
                                      job_payment_type: "addtitional_task",
                                      task_id: value?._id,
                                      milestone_id: "",
                                      status: "payment_realeased",
                                      payment_method: "card",
                                    })
                                  }
                                >
                                  {
                                    MILESTONE_FORM[selected_languageCode]
                                      .RELEASE_PAYMENT
                                  }
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-primary m-2"
                                  onClick={() =>
                                    setModalsShow({
                                      type: "payment_card",
                                      job_id: detaildata._id,
                                      job_payment_type: "addtitional_task",
                                      task_id: value?._id,
                                      payment_method: "card",
                                    })
                                  }
                                >
                                  {
                                    SERVICES_CONTENT[selected_languageCode]
                                      .PAYMENT_FUNDED
                                  }
                                </button>
                              )
                            ) : user?.role == "provider" &&
                              value.task_status == "pending" ? (
                              <div className="jobLeftButton">
                                <button
                                  type="button"
                                  className="offcanvas_borderBtn"
                                  onClick={() =>
                                    setModalShow({
                                      status: "reject-task",
                                      id: detaildata._id,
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
                                      id: detaildata._id,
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
                            ) : (
                              ""
                            )}
                            {value.task_status == "reject" && (
                              <span style={{ color: "red" }}>Rejected</span>
                            )}
                           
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

          <div className="mark_addMore">
            <button
              type="button"
              class="offcanvas_borderBtn"
              onClick={() =>
                setModalShow({
                  status: "add_more",
                  action_type: "add",
                  id: detaildata._id,
                  language: selected_languageCode,
                })
              }
            >
              {MILESTONE_FORM[selected_languageCode].ADD_MORE_TASK}
              {/* Add more Task */}
            </button>
          </div>
          <div className="mark_asCompletedBtn mark_asCompletedBtn_bx">
            {award_bid?.payment_term === "one_time" ? (
              detaildata?.payment_status == "complete" ? (
                <p>Payment Release Successfully.</p>
              ) : detaildata?.payment_status == "funded" ? (
                <button
                  type="button"
                  className="offcanvas_solidBtn mr-2"
                  onClick={() => {
                    setModalsShow({
                      // type: "Accept_Payment",
                      job_payment_type: "complete_job",

                      status: "payment_realeased",
                      job_id: detaildata?._id,
                    });
                  }}
                >
                  {MILESTONE_FORM[selected_languageCode].RELEASE_PAYMENT}
                </button>
              ) : (
                <>
                  <p>
                    {SERVICES_CONTENT[selected_languageCode].PAYMENT_FUNDED_MSG}
                  </p>
                  <button
                    type="button"
                    className="offcanvas_solidBtn mr-2"
                    onClick={() => {
                      setModalsShow({
                        // type: "Accept_Payment",
                        type: "payment_card",
                        payment_method: "card",
                        job_id: detaildata?._id,
                        bid_id: award_bid?._id,
                        job_payment_type: "complete_job",
                      });
                    }}
                  >
                    {SERVICES_CONTENT[selected_languageCode].PAYMENT_FUNDED}
                  </button>

               
                </>
              )
            ) : (
              ""
            )}
            {/* {detaildata?.payment_status == "complete" ? ( */}
            <button
              type="button"
              onClick={() =>
                setModalShow({
                  status: "mark_as_completed",
                  id: detaildata._id,
                  language: selected_languageCode,
                })
              }
              className="offcanvas_solidBtn"
            >
              {COMMON_MODAL[selected_languageCode].MARK_AS_COMPLETED}
            </button>
         
          </div>
        </div>
      
      </div>

      {modalsShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={
            modalsShow?.type == "payment_card"
              ? "payment_card"
              : modalsShow?.type == "add_more"
              ? "add_more"
              : modalsShow?.type == "MileStone_Payment"
              ? "payment_card"
              : modalsShow?.status == "payment_realeased"
              ? "payment_realeased"
              : "customer_view_milestone"
          }
          apiType="POST"
          api={
            modalsShow?.status == "payment_realeased"
              ? apis.PAYMENT_RELEASE
              : apis.CREATE_AMOUNT_FUND
          }
          show={modalsShow}
          heading={
            modalsShow?.type == "add_more"
              ? MILESTONE_FORM[selected_languageCode]["ADD_MORE_TASK"]
              : modalsShow?.type == "payment_card"
              ? JOB_DETAILS_CONTENT[selected_languageCode]["PAYMENT_CARD"]
              : ""
          }
          data={{
            ...modalsShow,
          }}
          onHide={() => setModalsShow(false)}
          request={
            modalsShow?.type == "payment_card"
              ? requestPayment
              : modalsShow.type == "MileStone_Payment"
              ? requestMileStonePayment
              : modalsShow?.status == "payment_realeased"
              ? requestPaymentRealeased
              : request
          }
          loading={
            modalsShow?.type == "payment_card"
              ? loadingPayment
              : modalsShow?.type == "MileStone_Payment"
              ? loadingMileStonePayment
              : modalsShow?.status == "payment_realeased"
              ? loadingPaymentRealeased
              : loading
          }
        />
      )}
    </>
  );
};

export default JobinProcessCards;
