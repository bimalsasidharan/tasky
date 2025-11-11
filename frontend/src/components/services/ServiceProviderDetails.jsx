"use client";
import React, { useEffect, useMemo, useState } from "react";
import BannerSection from "../BannerSection";
import { COMMON_MODAL, SERVICES_CONTENT, JOB_FILTER } from "@/utils/constant";
import { useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import SwiperCore from "swiper";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import { redirect, useParams, useRouter } from "next/navigation";
import Link from "next/link";
import MessageIcon from "../homepage/MessageIcon";
import Loader from "../Loader";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import ReviewSection from "./ReviewSection";
import CommanModal from "../Modals/CommanModal";

const ServiceProviderDetails = () => {
  const params = useParams();
  const { user } = useSelector((state) => state.auth);

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const querySearch = new URLSearchParams(window.location.search);
  const [modalShow, setModalShow] = useState(false);

  const navigationPrevRef = React.useRef(null);
  const navigationNextRef = React.useRef(null);
  const [ratingCount, setRatingCount] = useState([]);
  const [intial_Rating, setintial_Rating] = useState(null);
  const router = useRouter();
  const { request, response, loading } = useRequest();

  useEffect(() => {
    if (params?.service_provider_slug && selected_languageCode) {
      request(
        "GET",
        `${apis.GET_SERVICE_PROVIDER_DETAILS}/${params?.service_provider_slug}?language=${selected_languageCode}&subcategory_slug=${params?.subcategory_slug}`
      );
    }
  }, [
    params?.service_provider_slug,
    selected_languageCode,
    params?.subcategory_slug,
  ]);

  const data = useMemo(() => {
    if (response) {
      if (response.status == true) {
        if (!response.data) {
          router.push("/services");
        }
        let obj = {
          ...response.average_Rating,
          total_completejob: response.total_completejob,
        };
        setintial_Rating(obj);
        setRatingCount(response.rating_count);
        return response.data;
      } else {
        redirect("/services");
      }
    }
  }, [response]);

  console.log(data, "check data here thei ")

  const booknow = (id, subCategory, category, country) => {
    if (typeof window !== "undefined") {
      const data = sessionStorage.getItem("booknowinfo")
        ? JSON.parse(sessionStorage.getItem("booknowinfo"))
        : {};
      sessionStorage.setItem(
        "booknowinfo",
        JSON.stringify({
          subCategory,
          category,
          // category: params?.service_slug,
          // subCategory: params?.subcategory_slug,
          provider: id,
          country
        })
      );
    }
  };

  return (
    <>
      <BannerSection
        heading={
          SERVICES_CONTENT[selected_languageCode]?.SERVICE_PROVIDER_DETAILS
        }
        page={SERVICES_CONTENT[selected_languageCode]?.SERVICE_PROVIDER_DETAILS}
        // home={SERVICES_CONTENT[selected_languageCode]?.HOME}
        breadcums={[
          { path: "/", name: SERVICES_CONTENT[selected_languageCode]?.HOME },

          {
            path: `/services/${params?.service_slug}/${params?.subcategory_slug}`,
            name: SERVICES_CONTENT[selected_languageCode]?.SERVICE_PROVIDER,
          },
        ]}
      />
      {loading ? <Loader /> : null}

      <MessageIcon />
      <section className="services-wrapper section-padding pb-0">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-5 col-xl-6">
              <div className="proviDltImg proviDlUserImg pt-0">
                <img
                  className={data?.profilePic ? `` : "dummyimage"}
                  src={
                    data?.profilePic
                      ? `${BASEURL}/${data?.profilePic}`
                      : "/assets/img/userdummy.png"
                  }
                  alt=""
                />
                {querySearch.get("recomend") == "true" ? (
                  <span className="recomme_tag">
                    {SERVICES_CONTENT[selected_languageCode].RECOMMENDED}
                    {/* Recommended */}
                  </span>
                ) : (
                  ""
                )}
              </div>
            </div>
            <div className="col-lg-7 col-xl-6">
              <div className="proviDetailsBox">
                <div className="proviDetailsName">
                  <div className="proviNameBox">
                    <h3>
                      {SERVICES_CONTENT[selected_languageCode].NAME} :{" "}
                      {data?.firstName} {data?.lastName}
                      {/* John Doe */}
                    </h3>
                    <div className="provi_userLevel">
                      {SERVICES_CONTENT[selected_languageCode].LEVEL}-
                      {/* Level - 24 */}
                      {data?.exprience_level}
                      {data?.exprience_type === "Common" ? (
                        <span>
                          <Common />
                          {JOB_FILTER[selected_languageCode].COMMON}
                        </span>
                      ) : data?.exprience_type === "Rare" ? (
                        <span>
                          <Rare />
                          {JOB_FILTER[selected_languageCode].RARE}
                        </span>
                      ) : data?.exprience_type === "Epic" ? (
                        <span>
                          <Epic />
                          {JOB_FILTER[selected_languageCode].EPIC}
                        </span>
                      ) : data?.exprience_type === "Legendary" ? (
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
                        />
                      </svg>
                      <h4>
                        {intial_Rating?.averageRating
                          ? intial_Rating?.averageRating.toFixed(1)
                          : 0}
                      </h4>
                      ({intial_Rating?.count ? intial_Rating?.count : 0}{" "}
                      {COMMON_MODAL[selected_languageCode].REVIEWS})
                    </div>
                  </div>
                  <h4 className="proviAedText">
                    {SERVICES_CONTENT[selected_languageCode].AED}{" "}
                    {data?.services?.price}/
                    <span>{SERVICES_CONTENT[selected_languageCode].H}</span>
                  </h4>
                </div>
                <div className="total_proBox">
                  <div className="total_checkMark">
                    <img src={"/assets/img/complete_mark.png"} alt="" />
                  </div>
                  <div className="total_proCompleted">
                    <h4>{intial_Rating?.total_completejob}</h4>
                    <span>
                      {" "}
                      {
                        COMMON_MODAL[selected_languageCode]
                          .TOTAL_PROJECT_COMPLETED
                      }
                    </span>
                  </div>
                </div>
                <div>
                  <p>{data?.description}</p>
                 
                </div>
                <div className="serviceBookNow">
                  {user && user?.role == "customer" && (
                    <Link
                      onClick={(e) => {
                        if (!user) {
                          e.preventDefault();
                          setModalShow(true);
                        }

                        if (user?.role == "provider") {
                          return e.preventDefault();
                        }
                        booknow(
                          data?._id,
                          data?.services?.subCategory[0]?._id,
                          data?.services?.category,
                          data?.country
                        );
                        sessionStorage.setItem(
                          "afterloginRedirectUrl",
                          "/create-post"
                        );
                      }}
                      href={"/create-post"}
                      className="btn-primary bookNowFont"
                    >
                      {SERVICES_CONTENT[selected_languageCode].BOOK_NOW}
                      {/* Book Now */}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ReviewSection
        initial_rating={intial_Rating?.averageRating?.toFixed(1) ?? 0}
        initial_reviews={intial_Rating?.count ?? 0}
        user_id={data?._id}
        ratingCounting={ratingCount}
      />

      {data?.otherservices && (
        <section className="services-wrapper">
          <div className="container">
            <div className="servicesOfferDiv mt-0">
              <h2 className="default-heading">
                {SERVICES_CONTENT[selected_languageCode].OTHER_SERVICE}
                {/* Other Services */}
              </h2>
              <div className="car_slide_box p-0 arrow_whiteSpace">
                <div className="swiper review_Swiper_slide">
                  <Swiper
                    navigation={{
                      prevEl: navigationPrevRef.current,
                      nextEl: navigationNextRef.current,
                    }}
                    modules={[Navigation]}
                    // slidesPerView={2}
                    spaceBetween={18}
                    onSwiper={(swiper) => {
                      // Ensure swiper updates the navigation references
                      setTimeout(() => {
                        if (
                          navigationPrevRef.current &&
                          navigationNextRef.current
                        ) {
                          swiper.params.navigation.prevEl =
                            navigationPrevRef.current;
                          swiper.params.navigation.nextEl =
                            navigationNextRef.current;
                          swiper.navigation.destroy(); // Destroy the old navigation
                          swiper.navigation.init(); // Initialize the new navigation
                          swiper.navigation.update(); // Update the swiper with the new navigation
                        }
                      });
                    }}
                
                        breakpoints={{
                      320: {
                        slidesPerView: 1,
                      },
                      575: {
                        slidesPerView: 2,
                      },
                      768: {
                        slidesPerView:3
                      },
                      992: {
                        slidesPerView:4
                      },
                      1920: {
                        slidesPerView:4
                      },
                    }}
                  >
                    <div className="swiper-wrapper">
                      {/* {content?.map((item, "index") => ( */}
                      {data &&
                        data?.otherservices?.map((it) => {
                          return (
                            <SwiperSlide>
                              <div className="swiper-slide" key={"index"}>
                                <div className="popular_serviCardBox">
                                  <figure className="popular_serviImg">
                                    <img
                                      src={`${BASEURL}/${
                                        data?.othersubCategory?.find(
                                          (val) =>
                                            val?._id == it?.subCategory[0]
                                        )?.image
                                      }`}
                                      alt=""
                                    />
                                  </figure>
                                  <div className="popular_serviDetails">
                                    <h3 className="popular_serviTitle">
                                      {/* Cleaning Service */}
                                      {
                                        data?.othersubCategory?.find(
                                          (val) =>
                                            val?._id == it?.subCategory[0]
                                        )?.content[0]?.name
                                      }
                                    </h3>
                                    <div className="cleaning_serviceFlex">
                                      <Link
                                        onClick={(e) => {
                                          if (!user) {
                                            e.preventDefault();
                                            setModalShow(true);
                                          }

                                          if (user?.role == "provider") {
                                            return e.preventDefault();
                                          }
                                          booknow(
                                            data?._id,
                                            it?.subCategory[0],
                                            it?.category
                                          );
                                          sessionStorage.setItem(
                                            "afterloginRedirectUrl",
                                            "/create-post"
                                          );
                                          // setModalShow(true);
                                        }}
                                        href={"/create-post"}
                                        className="btn-primary font-weight"
                                      >
                                        {
                                          SERVICES_CONTENT[
                                            selected_languageCode
                                          ].BOOK_NOW
                                        }
                                        {/* Book Now */}
                                      </Link>
                                      <h4>
                                        {
                                          SERVICES_CONTENT[
                                            selected_languageCode
                                          ].AED
                                        }{" "}
                                        {it?.price}/
                                        <span>
                                          {
                                            SERVICES_CONTENT[
                                              selected_languageCode
                                            ].H
                                          }
                                        </span>
                                      </h4>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </SwiperSlide>
                          );
                        })}
                      {/* ))} */}
                    </div>
                  </Swiper>
                </div>
                <div
                  ref={navigationPrevRef}
                  className="swiper-button-prev outer-swiper"
                ></div>
                <div
                  ref={navigationNextRef}
                  className="swiper-button-next outer-swiper"
                ></div>
              </div>
            </div>
          </div>
        </section>
      )}

      <CommanModal
        type={"refer"}
        show={modalShow}
        onHide={() => setModalShow(false)}
      />
    </>
  );
};

export default ServiceProviderDetails;
