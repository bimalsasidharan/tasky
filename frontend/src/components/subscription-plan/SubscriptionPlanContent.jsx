import { BASEURL } from "@/apiEndpoints/apis";
import { SERVICES_CONTENT, SUBSCRIPTION_PLAN } from "@/utils/constant";
import moment from "moment";
import React, { useState } from "react";

function SubscriptionPlanContent({
  items,
  i,
  setModalsShow,
  toggelAmount,
  amountType,
  userSubscription_info,
  selected_languageCode,
  user,
}) {
  const [primaryCls, setprimaryCls] = useState("monthly");

  return (
    <>
      <div className="year-month-btn">
        <button
          className={`btn ${primaryCls == "monthly" ? "btn-primary" : ""}`}
          onClick={() => {
            setprimaryCls("monthly");
            toggelAmount("monthly");
          }}
        >
          {SUBSCRIPTION_PLAN[selected_languageCode].MONTHLY}
        </button>
        <button
          className={`btn ${primaryCls == "yearly" ? "btn-primary" : ""}`}
          onClick={() => {
            setprimaryCls("yearly");
            toggelAmount("yearly");
          }}
        >
          {SUBSCRIPTION_PLAN[selected_languageCode].YEARLY}
        </button>
      </div>

      <div className="job_submitedCard card_box subscription-plan-main-box">
        <div className="row g-4">
          {items?.map((item, index) => {
            let minLevel = 0;
            let maxLevel = Infinity;

            // if (item.levels.includes("-")) {
            //   const [min, max] = item.levels
            //     .split("-")
            //     .map((lvl) => parseInt(lvl.trim(), 10));
            //   minLevel = min;
            //   maxLevel = max;
            // } else {
            //   minLevel = parseInt(item.levels.trim(), 10);
            //   maxLevel = minLevel;
            // }
            if (
              typeof item.levels === "string" &&
              item.levels.includes(" - ")
            ) {
              const [min, max] = item.levels
                .split("-")
                .map((lvl) => parseInt(lvl.trim(), 10));
              minLevel = min;
              maxLevel = max;
            } else if (item.levels) {
              minLevel = parseInt(item.levels.trim(), 10);
              maxLevel = minLevel;
            }

            // let canSubscribe = false;

            // if (!userSubscription_info) {
            //   // No subscription yet → allow
            //   canSubscribe = true;
            // } else if (userSubscription_info.plan_id?._id === item._id) {
            //   // Already subscribed → block
            //   canSubscribe = false;
            // } else if (
            //   user?.exprience_level >= minLevel &&
            //   user?.exprience_level <= maxLevel
            // ) {
            //   // In correct range → allow
            //   canSubscribe = true;
            // } else if (user?.exprience_level < minLevel) {
            //   // Lower than plan → allow (unlockable in future)
            //   canSubscribe = true;
            // }
            // else: higher than plan → block
            // ........................................................................
            // let canSubscribe = false;

            // if (!userSubscription_info) {
            //   // No subscription yet → allow
            //   canSubscribe = true;
            // } else if (
            //   userSubscription_info.plan_id?._id === item._id &&
            //   userSubscription_info.plan_type !== primaryCls
            // ) {
            //   // Same plan but different type (monthly ↔ yearly) → allow upgrade
            //   canSubscribe = true;
            // } else if (
            //   userSubscription_info.plan_id?._id === item._id &&
            //   userSubscription_info.plan_type === primaryCls
            // ) {
            //   // Same plan and same type → block (already active)
            //   canSubscribe = false;
            // } else if (
            //   user?.exprience_level >= minLevel &&
            //   user?.exprience_level <= maxLevel
            // ) {
            //   // In correct range → allow
            //   canSubscribe = true;
            // } else if (user?.exprience_level < minLevel) {
            //   // Lower than plan → allow (unlockable in future)
            //   canSubscribe = true;
            // }
            // else: higher than plan → block
            // ..................................................................................

            let canSubscribe = false;

            if (!userSubscription_info) {
              // No subscription yet → allow
              canSubscribe = true;
            } else if (
              userSubscription_info?.plan_id?._id === item._id &&
              userSubscription_info?.plan_type !== primaryCls
            ) {
              // Same plan but different type
              // Allow only upgrade from monthly → yearly
              if (
                userSubscription_info?.plan_type === "monthly" &&
                primaryCls === "yearly"
              ) {
                canSubscribe = true; 
              } else {
                canSubscribe = false; 
              }
            } else if (
              userSubscription_info?.plan_id?._id === item?._id &&
              userSubscription_info?.plan_type === primaryCls
            ) {
              // Same plan and same type → block (already active)
              canSubscribe = false;
            } else if (
              user?.exprience_level >= minLevel &&
              user?.exprience_level <= maxLevel
            ) {
              // In correct range → allow
              canSubscribe = true;
            } else if (user?.exprience_level < minLevel) {
              // Lower than plan → allow (unlockable in future)
              canSubscribe = true;
            }
            // else: higher than plan → block

            return (
              <>
                {/* <div className="row g-4"> */}
                <div className="col-md-6 col-xl-6 col-lg-12">
                  <div
                    className={`subscription_plan_box ${
                      userSubscription_info?.status === "active" &&
                      userSubscription_info?.plan_id.name === item?.name &&
                      userSubscription_info.plan_type == primaryCls
                        ? "active"
                        : ""
                    }`}
                  >
                    <div className="jobEditId">
                      <div className="subscription-plan-head">
                        <img
                          width={70}
                          height={70}
                          src={`${BASEURL}/${item.image}`}
                          alt="Subscription Plan"
                        />
                        <div className="card_title">
                          <div className="job_editRemove">
                            <h4 className="job_workName">
                              {item?.subscription_info?.name}
                            </h4>
                          </div>
                          <div className="job_workMultipal">
                            {SERVICES_CONTENT[selected_languageCode]["LEVEL"]}:{" "}
                            {item?.levels}
                          </div>
                        </div>
                      </div>
                      <div className="paln-price-box">
                        <h3 className="paln-price-track">
                          {primaryCls == "monthly" ? (
                            <>
                              {item?.amount?.monthly}{" "}
                              {SERVICES_CONTENT[selected_languageCode].AED}{" "}
                              <sub>
                                /{" "}
                                {
                                  SUBSCRIPTION_PLAN[selected_languageCode]
                                    .MONTHLY
                                }
                              </sub>
                            </>
                          ) : (
                            <>
                              {item?.amount?.yearly}{" "}
                              {SERVICES_CONTENT[selected_languageCode].AED}{" "}
                              <sub>
                                /{" "}
                                {
                                  SUBSCRIPTION_PLAN[selected_languageCode]
                                    .YEARLY
                                }
                              </sub>
                            </>
                          )}
                        </h3>
                      </div>
                    </div>
                    <div>
                      <p
                        className="jobDescription"
                        dangerouslySetInnerHTML={{
                          __html: item?.subscription_info?.description || "",
                        }}
                      />
                    </div>
                    <div>
                      {item?.subscription_features?.map((it, index) => (
                        <div key={index}>
                          <ul className="list_box">
                            <li
                              className={`list_items ${
                                index === 0 ? "whatsincludes" : ""
                              }`}
                            >
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 14 14"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M7.439 13.2635C11.0456 13.2635 13.9692 10.3399 13.9692 6.73331C13.9692 3.12669 11.0456 0.203125 7.439 0.203125C3.83238 0.203125 0.908813 3.12669 0.908813 6.73331C0.908813 10.3399 3.83238 13.2635 7.439 13.2635Z"
                                  fill="#00207D"
                                />
                                <path
                                  d="M4.4837 7.15417L6.17242 8.84288L10.3942 4.62109"
                                  stroke="white"
                                  strokeWidth="1.08836"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              {it}
                            </li>
                          </ul>
                        </div>
                      ))}
                    </div>

                    {userSubscription_info?.status === "active" &&
                    userSubscription_info?.plan_id.name ===
                      item?.subscription_info?.name &&
                    userSubscription_info.plan_type == primaryCls ? (
                      <div className="purchase_expire_date_box">
                        <div className="date_block">
                          <h3 className="plan_expir_heading">
                            {
                              SUBSCRIPTION_PLAN[selected_languageCode]
                                .PURCHASE_DATE
                            }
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
                                stroke-width="2"
                                stroke-linecap="round"
                              />
                            </svg>
                            {/* 18 April 2024 */}
                            {moment(userSubscription_info.purchase_date).format(
                              "DD MMMM YYYY"
                            )}
                          </p>
                        </div>
                        <div className="date_block">
                          <h3 className="plan_expir_heading">
                            {
                              SUBSCRIPTION_PLAN[selected_languageCode]
                                .RENEW_DATE
                            }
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
                                stroke-width="2"
                                stroke-linecap="round"
                              />
                            </svg>
                            {/* 18 April 2025 */}
                            {moment(userSubscription_info.expiry_date).format(
                              "DD MMMM YYYY"
                            )}
                          </p>
                        </div>
                      </div>
                    ) : (
                      ""
                    )}

                    <div>
                      {userSubscription_info?.status === "active" &&
                      userSubscription_info?.plan_id.name === item?.name &&
                      userSubscription_info.plan_type === primaryCls ? (
                        <div className="jobViewDetails">
                          <button className="btn btn-primary active-plan">
                            {SUBSCRIPTION_PLAN[selected_languageCode].ACTIVATED}
                          </button>
                        </div>
                      ) : canSubscribe ? (
                        <div className="jobViewDetails">
                          <a
                            href=""
                            onClick={(e) => {
                              e.preventDefault();
                              setModalsShow({
                                account_type: item?.name || "default",
                                plan_id: item?._id,
                                amount:
                                  amountType === "monthly"
                                    ? item?.amount.monthly
                                    : item?.amount.yearly,
                                type: amountType,
                                payment_method: "card",
                                history_key: "subscription",
                              });
                            }}
                            className="btn btn-primary m-2"
                          >
                            {
                              SUBSCRIPTION_PLAN[selected_languageCode]
                                .GET_STARTED_BUTTON
                            }
                          </a>
                        </div>
                      ) : (
                        "" // don’t show button if not eligible
                      )}
                    </div>
                  </div>
                </div>
              </>
            );
          })}
        </div>
      </div>
      {/* </div> */}
    </>
  );
}

export default SubscriptionPlanContent;
