import { SERVICES_CONTENT, SUBSCRIPTION_PLAN } from "@/utils/constant";
import moment from "moment/moment";
import React from "react";

function PromotionPanContent({
  item,
  setModalsShow,
  selected_languageCode,
  setPromotionPlanName,
  userPromotion_PlanInfo,
}) {
  // function fpr Check purchase plan is active or not
  const isActive = userPromotion_PlanInfo?.some(
    (it) => it?.status === "active" && it.promotion_plan_id?._id === item?._id
  );

  const plan_data = userPromotion_PlanInfo?.find(
    (it) => it?.status === "active" && it.promotion_plan_id?._id === item?._id
  );


  return (
    <div className="col-md-6">
      <div
        className={`job_submitedCard card_box promotion_plan_card subscription_plan_box ${
          isActive ? "active" : ""
        }`}
      >
        <div className="jobEditId promotion_plan_head">
          <div className="job_editRemove">
            <h4 className="job_workName">{item?.plan_info?.name}</h4>
          </div>
          <div className="promotion_price_box">
            <h3 className="paln-price-track">
              {item?.amount} {SERVICES_CONTENT[selected_languageCode].AED}
              <sub>
                {" "}
                / {item?.promotion_days}{" "}
                {SUBSCRIPTION_PLAN[selected_languageCode].VALIDITY_DAYS}{" "}
              </sub>
            </h3>
          </div>
        </div>
        <p className="jobDescription">
          {item?.category?.name} / {item?.subcategory?.name}
        </p>
        <p
          className="jobDescription"
          dangerouslySetInnerHTML={{
            __html: item?.plan_info?.description || "",
          }}
        />

        {isActive && plan_data && (
          <>
            <div className="purchase_expire_date_box pt-2">
              <div className="date_block">
                <h3 className="plan_expir_heading">
                  {SUBSCRIPTION_PLAN[selected_languageCode].PURCHASE_DATE}
                </h3>
                <p className="date_track">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 26 26"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3.25 9.75H22.75M7.58333 3.25V5.41667M18.4167 3.25V5.41667M6.5 13H8.66667M11.9167 13H14.0833M17.3333 13H19.5M6.5 16.25H8.66667M11.9167 16.25H14.0833M17.3333 16.25H19.5M6.5 19.5H8.66667M11.9167 19.5H14.0833M17.3333 19.5H19.5M6.71667 22.75H19.2833C20.4968 22.75 21.1036 22.75 21.567 22.5138C21.9747 22.3062 22.3062 21.9747 22.5138 21.567C22.75 21.1036 22.75 20.4968 22.75 19.2833V8.88333C22.75 7.66988 22.75 7.06316 22.5138 6.59969C22.3062 6.192 21.9747 5.86054 21.567 5.65282C21.1036 5.41667 20.4968 5.41667 19.2833 5.41667H6.71667C5.50322 5.41667 4.89649 5.41667 4.43302 5.65282C4.02533 5.86054 3.69387 6.192 3.48616 6.59969C3.25 7.06316 3.25 7.66988 3.25 8.88333V19.2833C3.25 20.4968 3.25 21.1036 3.48616 21.567C3.69387 21.9747 4.02533 22.3062 4.43302 22.5138C4.89649 22.75 5.50321 22.75 6.71667 22.75Z"
                      stroke="#00207D"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  {moment(plan_data?.purchase_date).format("DD MMMM YYYY")}
                </p>
              </div>

              <div className="date_block">
                <h3 className="plan_expir_heading">
                  {SUBSCRIPTION_PLAN[selected_languageCode].EXPIRY_DATE}
                </h3>
                <p className="date_track">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 26 26"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3.25 9.75H22.75M7.58333 3.25V5.41667M18.4167 3.25V5.41667M6.5 13H8.66667M11.9167 13H14.0833M17.3333 13H19.5M6.5 16.25H8.66667M11.9167 16.25H14.0833M17.3333 16.25H19.5M6.5 19.5H8.66667M11.9167 19.5H14.0833M17.3333 19.5H19.5M6.71667 22.75H19.2833C20.4968 22.75 21.1036 22.75 21.567 22.5138C21.9747 22.3062 22.3062 21.9747 22.5138 21.567C22.75 21.1036 22.75 20.4968 22.75 19.2833V8.88333C22.75 7.66988 22.75 7.06316 22.5138 6.59969C22.3062 6.192 21.9747 5.86054 21.567 5.65282C21.1036 5.41667 20.4968 5.41667 19.2833 5.41667H6.71667C5.50322 5.41667 4.89649 5.41667 4.43302 5.65282C4.02533 5.86054 3.69387 6.192 3.48616 6.59969C3.25 7.06316 3.25 7.66988 3.25 8.88333V19.2833C3.25 20.4968 3.25 21.1036 3.48616 21.567C3.69387 21.9747 4.02533 22.3062 4.43302 22.5138C4.89649 22.75 5.50321 22.75 6.71667 22.75Z"
                      stroke="#00207D"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  {moment(plan_data?.expiry_date).format("DD MMMM YYYY")}
                </p>
              </div>
            </div>
          </>
        )}

        <div className="jobViewDetails">
          {isActive ? (
            <button className="btn btn-primary active-plan">
              {SUBSCRIPTION_PLAN[selected_languageCode].ACTIVATED}
            </button>
          ) : (
            <>
              {item.planSelected_another_user === true ? (
                <>
                  <button
                    className="btn btn-primary"
                    disabled // This will disable the button
                  >
                    {
                      SUBSCRIPTION_PLAN[selected_languageCode]
                        .GET_STARTED_BUTTON
                    }
                  </button>
                </>
              ) : (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setPromotionPlanName(item?.name);
                    setModalsShow({
                      promotion_plan_id: item?._id,
                      amount: item?.amount,
                      type: "days",
                      payment_method: "card",
                      history_key: "promotion",
                      validity_days: item?.promotion_days,
                    });
                  }}
                  className="btn btn-primary"
                >
                  {SUBSCRIPTION_PLAN[selected_languageCode].GET_STARTED_BUTTON}
                </button>
              )}
            </>
          )}
        </div>

        {item.planSelected_another_user === true ? (
          <p
            className="error"
            style={{ textAlign: "center", marginBottom: "0" }}
          >
            {SUBSCRIPTION_PLAN[selected_languageCode].PROMOTION_PLAN_MESSAGE}{" "}
            {moment(item?.promtion_plan_user?.expiry_date).format("DD/MM/YYYY")}
          </p>
        ) : (
          ""
        )}
      </div>
    </div>
  );
}

export default PromotionPanContent;
