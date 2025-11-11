import {
  JOB_CONTENT,
  MY_PROFILE_CONTENT,
  JOB_DETAILS_CONTENT,
  JOB_FILTER,
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
  JOB_POST_INPUT_SELECT_LABLE,
} from "@/utils/constant";
import React, { useState } from "react";
import { formatTimeAgo } from "@/utils/helper";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";

const JobinProcessCardsProvider = ({
  data,
  selected_languageCode,
  idx,
  viewMoreHandler,
  job_view_type,
  filter
}) => {
  const [show, setShow] = useState(null);

  return (
    <>
      <div className="job_whiteBox">
        <div className="job_leftImg">
          <img
            src={
              data?.profilePic
                ? ` ${BASEURL}/${data?.profilePic}`
                : "/assets/img/userdummy.png"
            }
            alt=""
          />
          <span className="newJob_userName">
            {data?.user?.length &&
              data?.user?.[0]?.firstName + " " + data?.user?.[0]?.lastName}
          </span>
          <div className="provi_userLevel">
            {data?.user[0]?.exprience_type === "Common" ? (
              <span>
                <Common />
                {JOB_FILTER[selected_languageCode].COMMON}
              </span>
            ) : data?.user?.[0]?.exprience_type === "Rare" ? (
              <span>
                <Rare />
                {JOB_FILTER[selected_languageCode].RARE}
              </span>
            ) : data?.user[0]?.exprience_type === "Epic" ? (
              <span>
                <Epic />
                {JOB_FILTER[selected_languageCode].EPIC}
              </span>
            ) : data?.user[0]?.exprience_type === "Legendary" ? (
              <span>
                <Legendary />
                {JOB_FILTER[selected_languageCode].LEGENDARY}
              </span>
            ) : (
              " "
            )}
           
          </div>
        </div>
        <div className="newJob_infoDlt">
          <div className="job_resumeName">
            <h3 className="job_nameUser">
              {data?.title}({data?.job_id})
            </h3>
            <h3 className="job_nameUser">
              {" "}
              <strong>
                {data?.bids?.length > 0 &&
                  COMMON_MODAL[selected_languageCode].AED}{" "}
                {/* {data?.bids.length ? data?.bids[0]?.price : 0} */}
                {data?.bids?.length
                  ? data?.bids?.[0]?.milestone?.length
                    ? data?.bids?.[0]?.milestone?.reduce(
                        (acum, val) => acum + val.amount,
                        0
                      )
                    : data?.bids?.[0]?.price
                  : ""}
              </strong>{" "}
              {(data?.job_quote["en"] == "Hourly" &&
                data?.bids?.[0]?.duration &&
                "| " +
                  data?.bids?.[0]?.duration +
                  " " +
                  `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`)}
            </h3>
          </div>
          <span className="job_fildText">
            {data?.content?.map((inner, i) => {
              return (
                <span>
                  {data?.categoryContent?.length
                    ? data?.categoryContent[i].name + "-" + inner.name
                    : JOB_CONTENT[selected_languageCode].JOB_OTHER}
                </span>
              );
            })}
          </span>
          <div className="jobHoure_priceDiv">
            <div className="jobAed">
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clipPath="url(#clip0_1173_6616)">
                  <path
                    d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z"
                    fill="#00207D"
                  />
                  <path
                    d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z"
                    fill="#00207D"
                  />
                  <path
                    d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z"
                    fill="#00207D"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_1173_6616">
                    <rect width="18" height="18" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              <div>
                {COMMON_MODAL[selected_languageCode].AED} -
                <span>{data?.budget}</span>
              </div>
            </div>
            <span className="jobFixedPrice">
              {/* Fixed Price */}
              {/* {data?.job_quote} */}
              {data?.job_quote[selected_languageCode] +
                " " +
                JOB_POST_INPUT_LABLE[selected_languageCode].PRICE}
            </span>
            {/* <span className="jobHourAgo">
              
              {formatTimeAgo(data?.createdAt, selected_languageCode)}
            </span> */}
          </div>
          <p className="job_newDescriptio">
            {data?.description?.length > 250
              ? show == idx
                ? data?.description
                : data?.description?.slice(0, 250) + "..."
              : data?.description}

            {data?.description?.length > 250 ? (
              show != idx ? (
                <a
                  style={{
                    color: "var(--theme-primary-green-color)",
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.preventDefault();

                    setShow(idx);
                  }}
                >
                  {JOB_DETAILS_CONTENT[selected_languageCode].SHOW_MORE}
                </a>
              ) : (
                <a
                  style={{
                    color: "var(--theme-primary-green-color)",
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.preventDefault();

                    setShow(null);
                  }}
                >
                  {" "}
                  {JOB_DETAILS_CONTENT[selected_languageCode].LESS}
                </a>
              )
            ) : null}
          </p>

          <div className="job_viewDetails">
            {data?.bids[0]?.duration && (
              <p className="total_price_text">
                Total Price: {COMMON_MODAL[selected_languageCode].AED} -{" "}{((Number(data?.bids?.[0]?.duration) || 0) * (Number(data?.bids?.[0]?.price) || 0)).toFixed(2)}

              </p>
            )}
            <div className="viewJobBtn">
            
              <a
                href="#!"
                onClick={viewMoreHandler}
                className="viewMoreBTn"
                data-bs-toggle="offcanvas"
                data-bs-target="#offcanvasRight"
                aria-controls="offcanvasRight"
              >
                {JOB_DETAILS_CONTENT[selected_languageCode].VIEW_MORE_BUTTON}
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default JobinProcessCardsProvider;
