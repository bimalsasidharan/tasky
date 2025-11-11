import { BASEURL } from "@/apiEndpoints/apis";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import { COMMON_MODAL, SERVICES_CONTENT } from "@/utils/constant";
import Link from "next/link";
import React from "react";

const ServiceProviderCard = ({
  item,
  selected_languageCode,
  params,
  index,
}) => {
  return (
    <div className="col-12 mb-3" key={index}>
      {/* <--recommended class provid_recommended--> */}

      <div
        className={`provider_cardBox ${
          item?.hasPromotion == true ? "provid_recommended" : ""
        }`}
      >
        {item?.hasPromotion == true ? (
          <span className="recommendedTag">Recommended</span>
        ) : null}
        <div className="provider_cardFlex">
          <div className="provider_userImg">
            <img
              src={
                item.profilePic
                  ? `${BASEURL}/${item.profilePic}`
                  : "/assets/img/userdummy.png"
              }
              alt=""
            />
          </div>
          <div className="provider_userDlt">
            <div className="proName_ratting">
              <a href="#!" className="provi_userName">
                {item.firstName} {item.lastName}
              </a>

              <a href="#!" className="provi_userRating">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                    fill="#FBC418"
                  />
                </svg>
                {item?.totalCompleteJob?.averageRating
                  ? item?.totalCompleteJob?.averageRating.toFixed(1)
                  : 0}
                (
                {item?.totalCompleteJob?.count
                  ? item?.totalCompleteJob?.count
                  : 0}{" "}
                {COMMON_MODAL[selected_languageCode].REVIEWS})
              </a>
            </div>
            <div className="provi_userLevel">
              {SERVICES_CONTENT[selected_languageCode].LEVEL} -{" "}
              {item?.exprience_level}
              {/* {SERVICES_CONTENT[selected_languageCode].LEVEL} */}
              {/* Level - 24 */}
              <span>
                {item?.exprience_level <= 25 ? (
                  <>
                    <Common />
                    {item?.exprience_type}
                    {/* {SERVICES_CONTENT[selected_languageCode].COMMON} */}
                  </>
                ) : item?.exprience_level <= 45 ? (
                  <>
                    <Rare />
                    {item?.exprience_type}
                    {/* {CUSTOMER_PROFILE_CONTENT[selected_languageCode].RARE} */}
                  </>
                ) : item?.exprience_level <= 59 ? (
                  <>
                    <Epic />
                    {item?.exprience_type}
                    {/* {CUSTOMER_PROFILE_CONTENT[selected_languageCode].EPIC} */}
                  </>
                ) : item?.exprience_level > 59 ? (
                  <>
                    <Legendary />
                    {item?.exprience_type}
                    {/* {CUSTOMER_PROFILE_CONTENT[selected_languageCode].LEGENDARY} */}
                  </>
                ) : (
                  " "
                )}
              </span>
            </div>
            <div className="provi_categoText">
              {SERVICES_CONTENT[selected_languageCode].JOB_COMPLETED} :{" "}
              <strong>
                {" "}
                {item?.totalCompleteJob?.count
                  ? `${item?.totalCompleteJob?.count}`
                  : 0}{" "}
              </strong>
            </div>
            <div className="provi_categoText">
              {/* {SERVICES_CONTENT[selected_languageCode].SERVICES} :{" "}
                {otherworkingService.length > 25 ? (
                  <>
                    {show == index
                      ? otherworkingService
                      : otherworkingService.endsWith(",")
                      ? otherworkingService.slice(0, 24) + "..."
                      : otherworkingService.slice(0, 24) + "..."}

                    {show != index ? (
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
                        {SERVICES_CONTENT[selected_languageCode].MORE}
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
                        {SERVICES_CONTENT[selected_languageCode].LESS}
                      </a>
                    )}
                  </>
                ) : (
                  otherworkingService
                )} */}
            </div>
          </div>
        </div>
        <div className="provi_viewDltBox">
          <h4>
            {SERVICES_CONTENT[selected_languageCode].AED} {item.services.price}/
            <span>{SERVICES_CONTENT[selected_languageCode].H}</span>
          </h4>
          {/*recommended button class =>recommended_cardBtn */}
          <Link
            href={`/services/${params?.service_slug}/${params?.subcategory_slug}/${item.slug}`}
            className="btn-primary font-weight"
          >
            {SERVICES_CONTENT[selected_languageCode].VIEW_DETAILS}

            {/* View Details */}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ServiceProviderCard;
