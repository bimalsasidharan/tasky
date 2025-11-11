"use client";

import React from "react";
import "react-phone-input-2/lib/style.css";
import { CUSTOMER_PROFILE_CONTENT } from "@/utils/constant";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";

const ProfileLevelSlider = ({ user, selected_languageCode }) => {
  const getProgressWidth = (level) => {
    if (level >= 1 && level <= 25) {
      return level * 1.33;
    } else if (level >= 26 && level <= 45) {
      return 33.33 + (level - 25) * 1.67;
    } else if (level >= 46 && level <= 59) {
      return 66.66 + (level - 45) * 2.38;
    } else if (level >= 60) {
      return 100;
    }
    return 0;
  };

  return (
    <>
      <div className="current-level">
        {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.LEVEL} -{" "}
        {user?.exprience_level}
        <div className="level-icon">
         
          {user?.exprience_level >= 1 && user?.exprience_level <= 25 ? (
            <>
              <Common />
              <span className="level-label">
                {CUSTOMER_PROFILE_CONTENT[selected_languageCode]["COMMAN"]}
              </span>
            </>
          ) : user?.exprience_level >= 26 && user?.exprience_level <= 45 ? (
            <>
              <Rare />
              <span className="level-label">
                {CUSTOMER_PROFILE_CONTENT[selected_languageCode]["RARE"]}
              </span>
            </>
          ) : user?.exprience_level >= 46 && user?.exprience_level <= 59 ? (
            <>
              <Epic />
              <span className="level-label">
                {CUSTOMER_PROFILE_CONTENT[selected_languageCode]["EPIC"]}
              </span>
            </>
          ) : user?.exprience_level >= 60 ? (
            <>
              <Legendary />
              <span className="level-label">
                {CUSTOMER_PROFILE_CONTENT[selected_languageCode]["LEGENDARY"]}
              </span>
            </>
          ) : (
            ""
          )}
        </div>
      </div>

      <div className="points-bar">
        {/* <!-- Points BAR --> */}
        <div
          className="progress"
          role="progressbar"
          aria-label="Success example"
          aria-valuenow="25"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className="progress-bar bg-success"
            style={{
              width: `${getProgressWidth(user?.exprience_level)}%`,
            }}
          >
            <span>
              {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.EXPEREINCE}
              {/* <br /> */}
              {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.POINTS}{" "}
              {/* 38 */}
              {user?.total_exp_points}
            </span>
          </div>
        </div>

        <ul className="pointsbar">
          <li className="active-level">
            <div className="level_icons">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7.7945 0C5.72727 -2.53002e-08 3.74471 0.842815 2.28296 2.34303C0.821204 3.84325 1.80723e-07 5.87799 0 7.99962C-1.80723e-07 10.1213 0.821204 12.156 2.28296 13.6562C3.74471 15.1564 5.72727 15.9992 7.7945 15.9992L7.7945 7.99962V0Z"
                  fill="#00207D"
                />
                <path
                  d="M7.79437 16C9.8616 16 11.8442 15.1572 13.3059 13.657C14.7677 12.1567 15.5889 10.122 15.5889 8.00038C15.5889 5.87875 14.7677 3.84402 13.3059 2.3438C11.8442 0.843578 9.8616 0.000762437 7.79437 0.000762255L7.79437 8.00038L7.79437 16Z"
                  fill="#34A853"
                />
              </svg>
            </div>
            {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.COMMAN}{" "}
            <span className="levelText_Track">
              {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.LEVEL}
              <span>: 1 - 25 </span>
            </span>
          </li>
          <li>
            <div className="level_icons">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M13.1857 11.8139C12.6767 11.9356 12.1454 12 11.5991 12C7.84387 12 4.79962 8.95572 4.79962 5.20051C4.79962 4.81375 4.83191 4.43455 4.89395 4.06543C4.865 4.09328 4.83508 4.11892 4.80358 4.14283C4.57911 4.31323 4.29954 4.37649 3.74042 4.503L3.23138 4.61818C1.26379 5.06336 0.279996 5.28595 0.045934 6.03863C-0.188128 6.79134 0.482564 7.57559 1.82394 9.14411L2.17097 9.54992C2.55214 9.99564 2.74273 10.2185 2.82847 10.4942C2.91421 10.77 2.8854 11.0673 2.82776 11.6621L2.7753 12.2035C2.5725 14.2963 2.4711 15.3427 3.08388 15.8078C3.69665 16.273 4.61777 15.8489 6.46005 15.0007L6.93666 14.7812C7.46014 14.5402 7.72188 14.4197 7.99937 14.4197C8.27687 14.4197 8.53861 14.5402 9.06209 14.7812L9.53869 15.0007C11.3809 15.8489 12.3021 16.273 12.9149 15.8078C13.5277 15.3427 13.4262 14.2963 13.2234 12.2035L13.1857 11.8139Z"
                  fill="#00207D"
                />
                <path
                  d="M5.72177 2.72649L5.45963 3.19673C5.1717 3.71326 5.02774 3.97152 4.80327 4.14192C4.83477 4.118 4.86469 4.09237 4.89364 4.06452C4.8316 4.43364 4.79932 4.81285 4.79932 5.1996C4.79932 8.95481 7.84351 11.9991 11.5988 11.9991C12.1451 11.9991 12.6763 11.9347 13.1854 11.813L13.1707 11.6612C13.113 11.0664 13.0842 10.7691 13.17 10.4933C13.2557 10.2176 13.4463 9.99473 13.8274 9.54901L14.1745 9.1432C15.5159 7.57468 16.1865 6.79035 15.9525 6.03771C15.7184 5.28504 14.7346 5.06245 12.767 4.61726L12.258 4.50209C11.6989 4.37558 11.4193 4.31233 11.1948 4.14192C10.9704 3.97152 10.8264 3.71326 10.5385 3.19674L10.2764 2.72648C9.26308 0.908825 8.75648 0 7.9991 0C7.24164 0 6.73504 0.908833 5.72177 2.72649Z"
                  fill="#34A853"
                />
              </svg>
            </div>
            {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.RARE}{" "}
            <span className="levelText_Track">
              {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.LEVEL}
              <span>: 26 - 45 </span>
            </span>
          </li>
          <li>
            <div className="level_icons">
              <svg
                width="15"
                height="16"
                viewBox="0 0 15 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7.66001 0.888027C7.41327 0.641285 7.14597 1.40207 7.04316 1.81331C6.52911 6.13128 5.99451 14.7672 7.96844 14.7672C9.94237 14.7672 12.2864 10.038 13.2117 7.67342C13.4173 6.64533 13.7669 4.46578 13.5201 3.9723C13.2117 3.35545 7.96844 1.19645 7.66001 0.888027Z"
                  fill="#34A853"
                />
                <path
                  d="M13.3115 2.77583L12.8701 2.50205C12.0133 1.9702 11.0439 1.36761 10.0746 0.881612C8.89428 0.288194 7.9642 0 7.23062 0C6.49703 0 5.56695 0.288194 4.38667 0.881612C3.41729 1.36761 2.44791 1.9702 1.59119 2.50205L1.14973 2.77583C0.776286 3.00592 0.47246 3.33324 0.27078 3.72276C0.0690997 4.11227 -0.0228388 4.54931 0.0048095 4.98707C0.134497 7.09219 0.579888 8.97593 1.32788 10.5898C1.9344 11.8946 2.73741 13.0237 3.71727 13.9486C5.40059 15.5363 7.02233 15.9646 7.09045 15.983C7.18252 16.0057 7.27872 16.0057 7.37078 15.983C7.4389 15.9646 9.06065 15.5363 10.744 13.9486C11.7238 13.0237 12.5268 11.8946 13.1334 10.5898C13.8813 8.97593 14.3267 7.09219 14.4564 4.98707C14.4841 4.54931 14.3921 4.11227 14.1905 3.72276C13.9888 3.33324 13.6849 3.00592 13.3115 2.77583ZM13.3285 4.91764C13.2093 6.86295 12.8046 8.59735 12.1273 10.0724C11.5889 11.2422 10.8789 12.2548 10.0143 13.0814C9.24536 13.8176 8.49212 14.2695 7.99564 14.5184L7.98516 14.5237C7.63802 14.6966 7.23062 14.4438 7.23062 14.056V1.72785C7.23072 1.64868 7.24881 1.57057 7.28352 1.49941C7.31822 1.42826 7.36864 1.36591 7.43096 1.31709C7.49329 1.26826 7.56589 1.23424 7.64328 1.21757C7.72068 1.20091 7.80085 1.20204 7.87775 1.22089C8.34322 1.33617 8.90651 1.55974 9.56761 1.8916C10.4911 2.35533 11.4383 2.94351 12.2727 3.46226L12.7181 3.73735C12.9172 3.86032 13.0792 4.03509 13.1867 4.24297C13.2943 4.45086 13.3433 4.68406 13.3285 4.91764Z"
                  fill="#00207D"
                />
              </svg>
            </div>
            {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.EPIC}{" "}
            <span className="levelText_Track">
              {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.LEVEL}{" "}
              <span> : 45 - 59 </span>
            </span>
          </li>

          <li>
            <div className="level_icons">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clipPath="url(#clip0_1010_16820)">
                  <path
                    d="M8.06449 2.15113C7.97139 2.13627 7.9823 1.99902 8.07655 1.99902H13.8087C13.9143 1.99902 14 2.08469 14 2.19036V7.92248C14 8.01673 13.8628 8.02763 13.8479 7.93453L13.0952 3.22137C13.0691 3.05801 12.941 2.92993 12.7777 2.90383L8.06449 2.15113Z"
                    fill="#00207D"
                    stroke="#34A853"
                    strokeWidth="2.17673"
                    strokeLinecap="round"
                  />
                  <path
                    d="M1.66028 8.94177C1.5734 8.92788 1.58357 8.7998 1.67155 8.7998H7.02152C7.12013 8.7998 7.2001 8.87977 7.2001 8.97838V14.3284C7.2001 14.4163 7.07202 14.4265 7.05813 14.3396L6.35561 9.94066C6.33125 9.78819 6.21171 9.66865 6.05924 9.64429L1.66028 8.94177Z"
                    fill="#00207D"
                    stroke="#00207D"
                    strokeWidth="2.17673"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4.8643 5.35133C4.7712 5.33644 4.7821 5.19922 4.87635 5.19922H10.6085C10.7141 5.19922 10.7998 5.2849 10.7998 5.39055V11.1227C10.7998 11.2169 10.6626 11.2278 10.6477 11.1347L9.93873 6.69536C9.88654 6.36868 9.63034 6.11249 9.30366 6.06029L4.8643 5.35133Z"
                    fill="#00207D"
                    stroke="#34A853"
                    strokeWidth="2.17673"
                    strokeLinecap="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_1010_16820">
                    <rect width="16" height="16" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            </div>
            {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.LEGENDARY}{" "}
            <span className="levelText_Track">
              {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.LEVEL}{" "}
              <span> : 60+ </span>
            </span>
          </li>
        </ul>
      </div>
    </>
  );
};

export default ProfileLevelSlider;
