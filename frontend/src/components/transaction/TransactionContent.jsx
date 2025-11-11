import { JOB_CONTENT, SERVICES_CONTENT } from "@/utils/constant";
import moment from "moment";
import React from "react";

function TransactionContent({ data, selected_languageCode }) {
  return (
    <>
      <li
        className={`notifi_list transaction_notifi_list_box ${
          data?.receiveFrom ? "green_box" : ""
        }`}
      >
        <figure className="notifImg">
          {data?.paidTo !== null && data?.status != "refunded" ? (
            <img src="assets/img/upright.png" alt="" />
          ) : data?.status != "refunded" ? (
            <img src="assets/img/send.png" alt="" />
          ) : data?.status == "refunded" ? (
            <img src="assets/img/refunded-img.png" alt="" />
          ) : (
            " "
          )}
        </figure>
        <div className="notifi_infoBox">
          <div className="notifi_info">
            <div>
              {data?.promotion_plan ? (
                <>
                  <h4>{data?.description}</h4>
                  <span>{data?.promotion_plan?.plan_info?.name}</span>
                </>
              ) : data?.jobs ? (
                <span>
                  {data?.jobs?.category?.Name
                    ? data?.jobs?.category?.Name +
                      "/" +
                      data?.jobs?.subcategory?.Name
                    : JOB_CONTENT[selected_languageCode].JOB_OTHER}
                </span>
              ) : data?.SubscriptinoPlan ? (
                <>
                  <h4>{data?.description}</h4>
                  <span>{data?.SubscriptinoPlan?.subscription_info?.name}</span>
                </>
              ) : (
                " "
              )}
            </div>
            <div className="notifi_info-rightBox">
              <span className="notifTime">
                {moment(data?.sortedDate).format("DD MMM YYYY  h:mm A")}
                <p>
                  {SERVICES_CONTENT[selected_languageCode].AED}{" "}
                  {data?.amount.toFixed(2)}
                </p>
              </span>
              {data.status == "refunded" ? (
                <h3 className="paymentRefunded_label">refunded</h3>
              ) : (
                ""
              )}
            </div>
          </div>

          <div className="notifi-subText">
            <span style={{ textTransform: "capitalize" }}>
              {data?.jobs?.title}{" "}
            </span>
            {data?.jobs?.job_id}
            {data?.paidTo?.length > 0 ? (
              <p>
                {SERVICES_CONTENT[selected_languageCode].PAID_TO} :{" "}
                {data?.paidTo[0]?.fullName}
              </p>
            ) : data?.receiveFrom ? (
              <p>
                {SERVICES_CONTENT[selected_languageCode].RECIEVED_FROM}:{" "}
                {data?.receiveFrom[0]?.fullName}
              </p>
            ) : (
              ""
            )}
            <p>
              {SERVICES_CONTENT[selected_languageCode].PAYMENT_METHOD}:{" "}
              {data?.payment_method ? "Card" : ""}
            </p>
          </div>
        </div>
      </li>
    </>
  );
}

export default TransactionContent;
