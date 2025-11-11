"use client";
import React, { useState } from "react";
import { BASEURL } from "@/apiEndpoints/apis";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import {
  JOB_DETAILS_CONTENT,
  JOB_FILTER,
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
  HOMEBUTTON_TEXT,
  JOB_POST_INPUT_SELECT_LABLE,
} from "@/utils/constant";
import Link from "next/link";

const DashboardJobCard = ({ data, selected_languageCode }) => {
  const [expandedDescription, setExpandedDescription] = useState({});
  const [show, setShow] = useState(false);

  return (
    <>
      <div className="jobs-filter-head">
        <span className="filter_icon_track">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M9.02474 2.49992C8.68154 1.52892 7.75551 0.833252 6.66699 0.833252C5.57848 0.833252 4.65244 1.52892 4.30925 2.49992L2.50033 2.49992C2.04009 2.49992 1.66699 2.87301 1.66699 3.33325C1.66699 3.79349 2.04009 4.16658 2.50033 4.16658L4.30925 4.16658C4.65244 5.13758 5.57848 5.83325 6.66699 5.83325C7.75551 5.83325 8.68154 5.13758 9.02474 4.16658L17.5003 4.16658C17.9606 4.16658 18.3337 3.79349 18.3337 3.33325C18.3337 2.87301 17.9606 2.49992 17.5003 2.49992L9.02474 2.49992ZM6.66699 2.49992C7.12723 2.49992 7.50033 2.87301 7.50033 3.33325C7.50033 3.79349 7.12723 4.16658 6.66699 4.16658C6.20676 4.16658 5.83366 3.79349 5.83366 3.33325C5.83366 2.87301 6.20676 2.49992 6.66699 2.49992Z"
              fill="#34A853"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M1.66699 16.6666C1.66699 16.2063 2.04009 15.8333 2.50033 15.8333H4.30925C4.65244 14.8623 5.57848 14.1666 6.66699 14.1666C7.75551 14.1666 8.68154 14.8623 9.02474 15.8333H17.5003C17.9606 15.8333 18.3337 16.2063 18.3337 16.6666C18.3337 17.1268 17.9606 17.4999 17.5003 17.4999H9.02474C8.68154 18.4709 7.75551 19.1666 6.66699 19.1666C5.57848 19.1666 4.65244 18.4709 4.30925 17.4999H2.50033C2.04009 17.4999 1.66699 17.1268 1.66699 16.6666ZM6.66699 15.8333C7.12723 15.8333 7.50033 16.2063 7.50033 16.6666C7.50033 17.1268 7.12723 17.4999 6.66699 17.4999C6.20676 17.4999 5.83366 17.1268 5.83366 16.6666C5.83366 16.2063 6.20676 15.8333 6.66699 15.8333Z"
              fill="#34A853"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M17.5003 9.16658H15.6914C15.3482 8.19559 14.4222 7.49992 13.3337 7.49992C12.2451 7.49992 11.3191 8.19559 10.9759 9.16658H2.50033C2.04009 9.16658 1.66699 9.53968 1.66699 9.99992C1.66699 10.4602 2.04009 10.8333 2.50033 10.8333L10.9759 10.8333C11.3191 11.8042 12.2451 12.4999 13.3337 12.4999C14.4222 12.4999 15.3482 11.8042 15.6914 10.8333H17.5003C17.9606 10.8333 18.3337 10.4602 18.3337 9.99992C18.3337 9.53968 17.9606 9.16658 17.5003 9.16658ZM14.167 9.99992C14.167 9.53968 13.7939 9.16658 13.3337 9.16658C12.8734 9.16658 12.5003 9.53968 12.5003 9.99992C12.5003 10.4602 12.8734 10.8333 13.3337 10.8333C13.7939 10.8333 14.167 10.4602 14.167 9.99992Z"
              fill="#34A853"
            />
          </svg>
        </span>
        <h3 className="job-filter-title">
          {COMMON_MODAL[selected_languageCode].JOBS}
        </h3>
      </div>

      {data?.map((val, index) => {
        return (
          <div className="job-card-box">
            <div className="job-card-head">
              <h2 className="job-title">
                {val?.title}
                <h5 className="common_track">
                  {val?.user?.[0]?.exprience_type === "Common" ? (
                    <>
                      <span className="common_icon">
                        <Common />
                      </span>
                      <span className="common_text">
                        {JOB_FILTER[selected_languageCode].COMMON}
                      </span>
                    </>
                  ) : val?.user?.[0]?.exprience_type === "Rare" ? (
                    <>
                      <span className="common_icon">
                        <Rare />
                      </span>
                      <span className="common_text">
                        {JOB_FILTER[selected_languageCode].RARE}
                      </span>
                    </>
                  ) : val?.user?.[0]?.exprience_type === "Epic" ? (
                    <>
                      <span className="common_icon">
                        <Epic />
                      </span>
                      <span className="common_text">
                        {JOB_FILTER[selected_languageCode].EPIC}
                      </span>
                    </>
                  ) : val?.user?.[0]?.exprience_type === "Legendary" ? (
                    <>
                      <span className="common_icon">
                        <Legendary />
                      </span>
                      <span className="common_text">
                        {JOB_FILTER[selected_languageCode].LEGENDARY}
                      </span>
                    </>
                  ) : (
                    " "
                  )}

                  {/* <span className="common_icon">
                      <svg width="12" height="13" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5.84615 0.026123C4.29566 0.026123 2.80867 0.662389 1.7123 1.79495C0.615933 2.92751 1.35549e-07 4.46359 0 6.06527C-1.35549e-07 7.66696 0.615932 9.20304 1.7123 10.3356C2.80866 11.4682 4.29566 12.1044 5.84615 12.1044L5.84615 6.06528V0.026123Z" fill="#00207D"/>
                      <path d="M5.84623 12.1045C7.39672 12.1045 8.88372 11.4682 9.98008 10.3357C11.0765 9.20311 11.6924 7.66702 11.6924 6.06534C11.6924 4.46366 11.0765 2.92758 9.98009 1.79502C8.88372 0.662455 7.39673 0.0261885 5.84623 0.0261883L5.84623 6.06534L5.84623 12.1045Z" fill="#34A853"/>
                      </svg>

                      </span>
                      <span className="common_text">
                        Common
                      </span> */}
                </h5>
              </h2>

              <h3 className="job-price-track">
                {COMMON_MODAL[selected_languageCode].AED} {val?.budget} |{" "}
                <span>
                  <span>
                    {COMMON_MODAL[selected_languageCode].IN}
                    {""}{" "}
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
                </span>
              </h3>
            </div>
            <h4 className="job-position-track">
              {val?.categoryContent?.[0]?.name} / {val?.content?.[0]?.name}
            </h4>
            <div className="job-description-track">
              <div>
                <div key={index}>
                  <p className="job_newDescriptio">
                    {val?.description?.length > 250
                      ? show == index
                        ? val?.description
                        : val?.description?.slice(0, 250) + "..."
                      : val?.description}

                    {val?.description?.length > 250 ? (
                      show != index ? (
                        <a
                          style={{
                            color: "var(--theme-primary-green-color)",
                            cursor: "pointer",
                          }}
                          onClick={(e) => {
                            e.preventDefault();

                            setShow(index);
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
                  {/* {val?.description?.length > 250}
                  {val?.categoryContent?.[0]?.description?.length > 200 && (
                    <a
                      style={{
                        color: "var(--theme-primary-green-color)",
                        cursor: "pointer",
                      }}
                      onClick={() => toggleShowMore(index)} // Pass the index
                    >
                      {expandedDescription[index]
                        ? `${JOB_DETAILS_CONTENT[selected_languageCode].LESS}`
                        : `${JOB_DETAILS_CONTENT[selected_languageCode].SHOW_MORE}`}
                    </a>
                  )} */}
                </div>
              </div>
              <a
                href={`/jobpost/new-jobs?job_quote=${val.job_quote["en"]}&title=${val.title}`}
                className="job_acceptBTn"
              >
                {HOMEBUTTON_TEXT[selected_languageCode].VIEW_DETAILS}
              </a>
            </div>
            <div className="card-footer-box">
              <span className="local-status">{val?.service_location}</span>
              <span className="line-track">|</span>
              <span className="aed-box">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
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
                </svg>
                {COMMON_MODAL[selected_languageCode].AED}-
                <span>{val?.budget}</span>
              </span>
              {val?.service_location == "Local" ? (
                <>
                  <span className="line-track">|</span>
                  <span className="location-track">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 17 17"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M8.39421 4.5C6.92145 4.5 5.72754 5.69391 5.72754 7.16667C5.72754 8.63943 6.92145 9.83333 8.39421 9.83333C9.86697 9.83333 11.0609 8.63943 11.0609 7.16667C11.0609 5.69391 9.86697 4.5 8.39421 4.5ZM7.06087 7.16667C7.06087 6.43029 7.65783 5.83333 8.39421 5.83333C9.13059 5.83333 9.72754 6.43029 9.72754 7.16667C9.72754 7.90305 9.13059 8.5 8.39421 8.5C7.65783 8.5 7.06087 7.90305 7.06087 7.16667Z"
                        fill="#3E3E40"
                      />
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M8.39421 0.5C4.72651 0.5 1.72754 3.41103 1.72754 7.03333C1.72754 9.47783 3.19173 11.8327 4.6384 13.5176C5.37306 14.3733 6.13106 15.0887 6.75568 15.595C7.06713 15.8474 7.35425 16.055 7.59579 16.2036C7.71579 16.2774 7.83541 16.3433 7.94847 16.3931C8.04011 16.4334 8.2067 16.5 8.39421 16.5C8.58171 16.5 8.7483 16.4334 8.83994 16.3931C8.953 16.3433 9.07263 16.2774 9.19263 16.2036C9.43416 16.055 9.72129 15.8474 10.0327 15.595C10.6574 15.0887 11.4154 14.3733 12.15 13.5176C13.5967 11.8327 15.0609 9.47783 15.0609 7.03333C15.0609 3.41103 12.0619 0.5 8.39421 0.5ZM3.06087 7.03333C3.06087 4.1755 5.43448 1.83333 8.39421 1.83333C11.3539 1.83333 13.7275 4.1755 13.7275 7.03333C13.7275 8.98884 12.5251 11.034 11.1384 12.6491C10.4564 13.4434 9.75606 14.1029 9.19318 14.5592C8.91088 14.788 8.67196 14.9585 8.49422 15.0678C8.45618 15.0912 8.42287 15.1106 8.3942 15.1264C8.36554 15.1106 8.33223 15.0912 8.29419 15.0678C8.11645 14.9585 7.87754 14.788 7.59524 14.5592C7.03235 14.1029 6.33202 13.4434 5.65002 12.6491C4.26335 11.034 3.06087 8.98884 3.06087 7.03333Z"
                        fill="#3E3E40"
                      />
                    </svg>
                    {val?.job_location ? <>{val?.job_location}</> : ""}
                    {val?.postal_code ? <>, {val?.postal_code}</> : ""}
                    {/* 2972 Westheimer Rd. Santa Ana, Illinois 85486  */}
                  </span>
                </>
              ) : (
                ""
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};

export default DashboardJobCard;
