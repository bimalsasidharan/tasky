import { BASEURL } from "@/apiEndpoints/apis";
import { JOB_CONTENT, SERVICES_CONTENT } from "@/utils/constant";
import moment from "moment";
import React from "react";

function EarningContent({ data, selected_languageCode }) {
  const date = new Date(data?.release_date);
  const arabicDate = new Intl.DateTimeFormat("ar-SA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  }).format(date);
  return (
    <>
      <li className="notifi_list">
        <figure className="notifImg">
          <img
            src={
              data?.jobs?.user?.[0]?.profilePic
                ? `${BASEURL}/${data?.jobs?.user[0]?.profilePic}`
                : "/assets/img/userdummy.png"
            }
            alt=""
          />
        </figure>
        <div className="notifi_infoBox">
          <div className="notifi_info">
            <div className="user_name_details_track">
              <h4 className="job_name">{data?.jobs?.title}</h4>
              <span className="job_description_track">
                {data?.jobs?.category?.Name
                  ? data?.jobs?.category?.Name +
                    "/" +
                    data?.jobs?.subcategory?.Name
                  : JOB_CONTENT[selected_languageCode].JOB_OTHER}
              </span>
            </div>
            <div>
              <span className="notifTime">
                {selected_languageCode == "en"
                  ? moment(data?.release_date).format("DD MMM YYYY h:mm A")
                  : arabicDate}
              </span>
              {/* <h3 className="paymentRefunded_label">refunded</h3> */}
            </div>
            {data?.status == "refunded" ? (
              <h3 className="paymentRefunded_label">refunded</h3>
            ) : (
              ""
            )}
          </div>

          <div className="notifi-subText">
            <p className="job_description_track">
              <span style={{ textTransform: "capitalize" }}>
                {data?.jobs?.title}{" "}
              </span>
              {data?.jobs?.job_id}
            </p>

            {data?.paidTo ? (
              <p className="job_description_track">
                {SERVICES_CONTENT[selected_languageCode].PAID_TO} :{" "}
                {data.paidTo[0]?.fullName}
              </p>
            ) : data?.receiveFrom ? (
              <p className="job_description_track">
                {SERVICES_CONTENT[selected_languageCode].SOURCE_FROM}{" "}
                {data?.task_id
                  ? "Additional Tasks"
                  : data?.milestone_id
                  ? data?.milestone_name
                  : "Job"}
              </p>
            ) : (
              ""
            )}
            <p className="job_description_track">
              {SERVICES_CONTENT[selected_languageCode].PAYMENT_METHOD} :{" "}
              {data?.payment_method}
            </p>
            <p className="job_description_track">
              {SERVICES_CONTENT[selected_languageCode].TOTAL_AMOUNT} :{" "}
              {SERVICES_CONTENT[selected_languageCode].AED}{" "}
              {data?.totalAmount?.toFixed(2)}
            </p>
            <p className="job_description_track">
              {SERVICES_CONTENT[selected_languageCode].PLATFORM_FEE} :{" "}
              {SERVICES_CONTENT[selected_languageCode].AED}{" "}
              {data?.platformFee?.toFixed(2)}
            </p>
          </div>

          <div className="project_status_box">
            <div className="project_status_left">
              <div className="project_status_content">
                <label className="project_status_label">
                  {SERVICES_CONTENT[selected_languageCode].PROJECT_START}
                </label>
                <p className="project_date_box">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 26 26"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3.25 9.75H22.75M7.58333 3.25V5.41667M18.4167 3.25V5.41667M6.5 13H8.66667M11.9167 13H14.0833M17.3333 13H19.5M6.5 16.25H8.66667M11.9167 16.25H14.0833M17.3333 16.25H19.5M6.5 19.5H8.66667M11.9167 19.5H14.0833M17.3333 19.5H19.5M6.71667 22.75H19.2833C20.4968 22.75 21.1036 22.75 21.567 22.5138C21.9747 22.3062 22.3062 21.9747 22.5138 21.567C22.75 21.1036 22.75 20.4968 22.75 19.2833V8.88333C22.75 7.66988 22.75 7.06316 22.5138 6.59969C22.3062 6.192 21.9747 5.86054 21.567 5.65282C21.1036 5.41667 20.4968 5.41667 19.2833 5.41667H6.71667C5.50322 5.41667 4.89649 5.41667 4.43302 5.65282C4.02533 5.86054 3.69387 6.192 3.48616 6.59969C3.25 7.06316 3.25 7.66988 3.25 8.88333V19.2833C3.25 20.4968 3.25 21.1036 3.48616 21.567C3.69387 21.9747 4.02533 22.3062 4.43302 22.5138C4.89649 22.75 5.50321 22.75 6.71667 22.75Z"
                      stroke="#3E3E40"
                      stroke-width="2"
                      stroke-linecap="round"
                    />
                  </svg>
                  {moment(data?.jobs?.job_start_date).format("DD MMMM YYYY")}
                </p>
              </div>

              <div className="project_status_content">
                <label className="project_status_label">
                  {SERVICES_CONTENT[selected_languageCode].PROJECT_COMPLETE}
                </label>

                <p className="project_date_box">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 26 26"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3.25 9.75H22.75M7.58333 3.25V5.41667M18.4167 3.25V5.41667M6.5 13H8.66667M11.9167 13H14.0833M17.3333 13H19.5M6.5 16.25H8.66667M11.9167 16.25H14.0833M17.3333 16.25H19.5M6.5 19.5H8.66667M11.9167 19.5H14.0833M17.3333 19.5H19.5M6.71667 22.75H19.2833C20.4968 22.75 21.1036 22.75 21.567 22.5138C21.9747 22.3062 22.3062 21.9747 22.5138 21.567C22.75 21.1036 22.75 20.4968 22.75 19.2833V8.88333C22.75 7.66988 22.75 7.06316 22.5138 6.59969C22.3062 6.192 21.9747 5.86054 21.567 5.65282C21.1036 5.41667 20.4968 5.41667 19.2833 5.41667H6.71667C5.50322 5.41667 4.89649 5.41667 4.43302 5.65282C4.02533 5.86054 3.69387 6.192 3.48616 6.59969C3.25 7.06316 3.25 7.66988 3.25 8.88333V19.2833C3.25 20.4968 3.25 21.1036 3.48616 21.567C3.69387 21.9747 4.02533 22.3062 4.43302 22.5138C4.89649 22.75 5.50321 22.75 6.71667 22.75Z"
                      stroke="#3E3E40"
                      stroke-width="2"
                      stroke-linecap="round"
                    />
                  </svg>
                  {data?.jobs?.job_complete_date
                    ? moment(data?.jobs?.job_complete_date).format(
                        "DD MMMM YYYY"
                      )
                    : SERVICES_CONTENT[selected_languageCode].NOT_COMPLETED_YET}
                </p>
              </div>
            </div>
            <div className="project_status_right">
              <span className="project_price_label">
                {SERVICES_CONTENT[selected_languageCode].AED}{" "}
                {data?.amount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </li>
    </>
  );
}

export default EarningContent;
