import React from "react";
import {
  JOB_SUBMITTED_CONTENT,
  SERVICES_CONTENT,
  HOMEBUTTON_TEXT,
  JOB_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
  JOB_DETAILS_CONTENT,
  ROLE_CONTENT,
  MILESTONE_FORM,
  JOB_FILTER,
} from "@/utils/constant";
import Link from "next/link";
import { BASEURL } from "@/apiEndpoints/apis";
import { usePathname } from "next/navigation";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";

const JobViewCardFroCustomer = ({
  setShow,
  show,
  data,
  idx,
  selected_languageCode,
  setModalShow,
}) => {
  const pathname = usePathname();


  return (
    <>
      {" "}
      <div className="col-md-6">
        <div className="job_submitedCard">
          {/* <div className="jobEditId">
            <span>Job Id : #659832</span>
            <div className="job_editRemove">
              <button type="button">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M9.17188 14.8299L14.8319 9.16992" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M14.8319 14.8299L9.17188 9.16992" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </div>
          </div>
          <h4 className="job_workName">Designing Work</h4>
          <div className="job_workMultipal">Graphic Design/Logo Design</div>
          <p className="jobDescription">
            Lorem ipsum dolor sit amet consectetur. Magna accumsan nullam erat
            quam netus bibendum{" "}
          </p>
          <div className="hourly_aedBox">
            <div className="hourlyAedDay">
              AED 120 | <span>in 2 days </span>
            </div>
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
                Local
              </div>
              <div className="hourlyPriceBtn">Hourly Price</div>
            </div>
          </div> */}
          <div className="jobEditId">
            <span>Job Id : {data?.job_id}</span>
            {data?.total_bid_receive <= 0 ? (
              <div className="job_editRemove">
                <Link href={`/jobpost/edit/${data._id}`}>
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
                <button type="button" onClick={() => setModalShow(data._id)}>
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
          <h4 className="job_workName">{data?.title}</h4>
          <div className="job_workMultipal">
            {data?.content?.map((inner, i) => {
              return (
                <span>
                  {data?.categoryContent[i].name} /{inner.name}
                </span>
              );
            })}
          </div>

          <p className="jobDescription">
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

          <div className="hourly_aedBox">
            <div className="hourlyAedDay">
              {COMMON_MODAL[selected_languageCode].AED} {data?.budget} |{" "}
              <span>
                in{" "}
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
              </span>
            </div>
            <div className="hourlyPrice_local">
              {data.service_location == "Local" ? (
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

                  {data.city}
                </div>
              ) : (
                ""
              )}
              <div className="hourlyPriceBtn">
                {data.job_quote[selected_languageCode] +
                  " " +
                  JOB_POST_INPUT_LABLE[selected_languageCode].PRICE}
              </div>
            </div>
          </div>

          <div className="serviceProvider_flexDiv">
            <h4 className="serviceProviderTitle">
              {MILESTONE_FORM[selected_languageCode].SERVICE_PROVIDER}
              {/* Service Provider : */}
            </h4>
            <div class="jobUserBox">
              <div class="jobDlt_userImg">
                <img
                  src={
                    data?.provider[0]?.profilePic
                      ? ` ${BASEURL}/${data?.provider[0]?.profilePic}`
                      : "/assets/img/userdummy.png"
                  }
                  alt=""
                />
              </div>
              <div className="right_dltUseRating">
                <h4 class="jobUserNameText">{data?.provider[0]?.fullName}</h4>
                <div class="level_reviewDiv mb-0 mt-1">
                  <div class="provi_userLevel p-0">
                    {/* {MILESTONE_FORM[selected_languageCode].LEVEL} */}
                    {/* Level - 24 */}
                    {/* {data?.provider[0]?.exprience_type === "Common"} */}
                    {SERVICES_CONTENT[selected_languageCode].LEVEL} -{" "}
                    {data?.provider[0]?.exprience_level}
                    <span>
                      {data?.provider[0]?.exprience_type === "Common" ? (
                        <span>
                          <Common />
                          {JOB_FILTER[selected_languageCode].COMMON}
                        </span>
                      ) : data?.provider[0]?.exprience_type === "Rare" ? (
                        <span>
                          <Rare />
                          {JOB_FILTER[selected_languageCode].RARE}
                        </span>
                      ) : data?.provider[0]?.exprience_type === "Epic" ? (
                        <span>
                          <Epic />
                          {JOB_FILTER[selected_languageCode].EPIC}
                        </span>
                      ) : data?.provider[0]?.exprience_type === "Legendary" ? (
                        <span>
                          <Legendary />
                          {JOB_FILTER[selected_languageCode].LEGENDARY}
                        </span>
                      ) : (
                        " "
                      )}
                    </span>
                    {/* <span>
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
                          fill="white"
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
                    </span> */}
                  </div>
                  <div class="ratingDltBox">
                    <>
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
                      {data?.provider[0]?.averageRating
                        ? data?.provider[0]?.averageRating.toFixed(1)
                        : 0}
                      (
                      {data?.provider[0]?.count +
                        " " +
                        JOB_DETAILS_CONTENT[selected_languageCode].REVIEW}
                      )
                    </>

                    {/* 4.5(152 {JOB_DETAILS_CONTENT[selected_languageCode].REVIEW}) */}
                  </div>
                </div>
              </div>
            </div>
            <div className="jobViewDetails">
              <span className="bidReceivedText">&nbsp;</span>

              <div class="jobLeftButton">
                {pathname.includes("job-completed") ? (
                  !data.is_rating ? (
                    <a
                      href="#!"
                      onClick={(e) => {
                        e.preventDefault();
                        setModalShow({
                          status: "review_rating",
                          id: data._id,
                          language: selected_languageCode,
                        });
                      }}
                      className="btn-border padd_borderBtn"
                    >
                      {" "}
                      {JOB_DETAILS_CONTENT[selected_languageCode].RATING}
                    </a>
                  ) : null
                ) : (
                  ""
                )}
                <Link
                  href={`/jobpost/jobdetails/${data?._id}`}
                  className="btn-primary font-weight"
                >
                  {HOMEBUTTON_TEXT[selected_languageCode].VIEW_DETAILS}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default JobViewCardFroCustomer;
