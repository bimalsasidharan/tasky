import React, { useState } from "react";
import {
  COMMON_MODAL,
  JOB_CONTENT,
  JOB_POST_INPUT_LABLE,
  MILESTONE_FORM,
  POST_BANNER_HEADING,
  ROLE_CONTENT,
  SERVICES_CONTENT,
} from "@/utils/constant";
import moment from "moment";
import Link from "next/link";
import {
  JOB_DETAILS_CONTENT,
  JOB_FILTER,
  JOB_POST_INPUT_SELECT_LABLE,
} from "../../../utils/constant";
import JobMediaDisplay from "../JobMediaDisplay";
import { BASEURL } from "@/apiEndpoints/apis";
import CommanModal from "@/components/Modals/CommanModal";
import { useRouter } from "next/navigation";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import ChatIcond from "./ChatIcond";
const JobCompletedCards = ({
  detaildata,
  showMore,
  showLess,
  selected_languageCode,
  detailbid,
  show,
  setModalShow,
  award_bid,
}) => {
  const router = useRouter();
  const [noteShow, setNoteShow] = useState(null);
  const [milestone_view, setmileStone_view] = useState("two");
  const [modalsShow, setModalsShow] = useState(false);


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
             
              </div>
              <div className="job_workMultipal">
               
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
                      {/* Local */}
                    </div>
                  ) : (
                    ""
                  )}
                  <div className="hourlyPriceBtn">
                    {/* {detaildata?.job_quote + " " + "Price"} */}
                    {detaildata.job_quote[selected_languageCode] +
                      " " +
                      JOB_POST_INPUT_LABLE[selected_languageCode].PRICE}
                    {/* Hourly Price */}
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
                <span style={{ fontSize: "12px" }}>
                  {
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      .PROJECT_END_DATE
                  }
                  :{" "}
                  {moment(detaildata?.project_end_date).format("DD MMM, YYYY")}
                </span>

                <span style={{ fontSize: "12px" }}>
                  {
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      .PROJECT_COMPLETE_DATE
                  }
                  :{" "}
                  {moment(detaildata?.job_complete_date).format("DD MMM, YYYY")}
                </span>
              </div>
            </div>
          </div>

          {detaildata.award_provider ? (
            <>
              <div className="col-12">
                <div className="service_proTitle">
                  <h4>
                    {" "}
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
                            <div className="hourlyPriceBtn">
                              {/* Hourly Price */}{" "}
                              {award_bid?.job_quote[selected_languageCode]}{" "}
                              {"Price"}
                            </div>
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
                                  : milestone?.reduce((acum, val) => {
                                      const amount =
                                        parseFloat(val.amount) || 0;

                                      return acum + amount;
                                    }, 0)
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
                            {award_bid?.provider?.reviews?.averageReview +
                              " " +
                              JOB_DETAILS_CONTENT[selected_languageCode].REVIEW}
                            )
                            {/* </>
                            ) : (
                              ""
                            )} */}
                          </div>
                        </div>
                        <p className="jobDescription">
                    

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
                              <div className="table-responsive">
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
                                                    ? "Requested"
                                                    : it.status == "funded"
                                                    ? "Funded"
                                                    : it.status == "realesed"
                                                    ? "Released"
                                                    : it.status == "cancelled"
                                                    ? "Cancelled"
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
                                                  ? "Requested"
                                                  : it.status == "funded"
                                                  ? "Funded"
                                                  : it.status == "realesed"
                                                  ? "Released"
                                                  : it.status == "cancelled"
                                                  ? "Cancelled"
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
                        <div className="hourly_aedBox">
                          <span className="jobSubmittedDate">
                            {`${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].BID_SUBMITED_ON}`}{" "}
                            :{" "}
                            {award_bid?.createdAt &&
                              moment(award_bid?.createdAt, "YYYY-MM-DD").format(
                                "D MMM, YYYY"
                              )}{" "}
                          </span>
                        </div>
                       

                        <div style={{ display: "flex" }}>
                          {award_bid?.media_name?.length ? (
                            <div>
                              <span>
                                {
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .ATTACHEMENT
                                }{" "}
                              </span>
                              <JobMediaDisplay
                                data={award_bid?.media_name?.map((val, i) => {
                                  return {
                                    name: val,
                                    downloadLink: award_bid.downloadLinks
                                      ?.length
                                      ? award_bid?.downloadLinks[i]
                                      : "",
                                  };
                                })}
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
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .SHOW_NDA_DOCUMENT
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
                        <div className="jobViewDetails">
                          <div>
                            <ChatIcond
                              provider={award_bid}
                              selected_languageCode={selected_languageCode}
                              detaildata={detaildata}
                              router={router}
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
                                <b> {award_bid.duration * award_bid?.price} </b>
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
          <div className="mark_asCompletedBtn">
            {!detaildata.is_rating ? (
              <button
                type="button"
                onClick={() =>
                  setModalShow({
                    status: "review_rating",
                    id: detaildata._id,
                    language: selected_languageCode,
                  })
                }
                className="offcanvas_solidBtn"
              >
                {JOB_DETAILS_CONTENT[selected_languageCode].REVIEW_RATING}
              </button>
            ) : null}
          </div>
        </div>
        {/* <div className="loadMoreButton mb-0">
                        <a href="#!" className="loadButton">
                          Load More
                        </a>
                      </div> */}
      </div>
      {modalsShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={"customer_view_milestone"}
          show={modalsShow}
          heading={MILESTONE_FORM[selected_languageCode].VIEW_MILESTONE}
          data={{
            ...modalsShow,
          }}
          onHide={() => setModalsShow(false)}
        />
      )}
    </>
  );
};

export default JobCompletedCards;
