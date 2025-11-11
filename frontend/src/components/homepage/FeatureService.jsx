"use client";
import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFlip, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-flip";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { HOMEBUTTON_TEXT } from "@/utils/constant";
import CommanModal from "../Modals/CommanModal";
import Cookies from "js-cookie";
import { useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import FeatureServiceCard from "./FeatureServiceCard";
const FeatureService = ({ languageId, data }) => {
  const [featueData, setFeatureData] = useState(null);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { current_latitude, current_longitude } = useSelector(
    (state) => state.setting
  );
  const { request, response, loading } = useRequest();
  const [modalShow, setModalShow] = useState(false);
  let token = Cookies.get("token");
  const navigationPrevRef = React.useRef(null);
  const navigationNextRef = React.useRef(null);

  useEffect(() => {
    if (selected_languageCode) {
      request(
        "GET",
        `${apis.GET_FEATURES_SERVICE}?latitude=${
          current_latitude ?? 0
        }&longitude=${
          current_longitude ?? 0
        }&selected_languageCode=${selected_languageCode}`
      );
    }
  }, [selected_languageCode, current_latitude, current_longitude]);

  useEffect(() => {
    if (response?.data) {
      setFeatureData(response?.data);
    }
  }, [response]);

  useEffect(() => {
    if (featueData?.length < 4 && navigationNextRef.current) {
      navigationNextRef.current.style.pointerEvents = "none";
      navigationNextRef.current.style.opacity = 0.5;
    }
  }, [navigationNextRef.current, featueData]);

  const onSlideChange = (swiper) => {
    if (swiper.isEnd) {
      // Disable next button (right ar  row) on the last slide
      navigationNextRef.current.style.pointerEvents = "none";
      navigationNextRef.current.style.opacity = 0.5;
    } else {
      // Enable next button (right arrow) on other slides
      navigationNextRef.current.style.pointerEvents = "auto";
      navigationNextRef.current.style.opacity = null;
    }
  };
  return (
    <>
      {featueData && featueData.length ? (
        <section className="featured_serviceWrapp section-padding">
          <div className="container">
            {data ? (
              <div className="featured_serviceBlock">
                <div className="featured_serviceBox">
                  <h2 className="section-heading">
                    {/* Featured Service <span> Provider</span> */}
                    {data?.title}
                  </h2>
                  
                  <p
                    className="section-subText"
                    dangerouslySetInnerHTML={{ __html: data?.description }}
                  ></p>
                </div>
                <div className="featured_service_rightBox">
                  <a
                    href="/feature-provider?page=1&page_size=10"
                    className="btn-primary font-weight"
                    //data-bs-toggle="modal"
                    data-bs-target="#LoginSing"
                  >
                    {HOMEBUTTON_TEXT[languageId].VIEW_ALL}
                  </a>
                
                </div>
              </div>
            ) : (
              ""
            )}

            <div className="featured-slideContent">
              <div className="swiper featuredSwiper featuredSwiper_box">
                <div className="swiper-wrapper">
                  <Swiper
                    onSlideChange={onSlideChange}
                    grabCursor={true}
                    pagination={true}
                    navigation={{
                      prevEl: navigationPrevRef.current,
                      nextEl: navigationNextRef.current,
                    }}
                    modules={[EffectFlip, Pagination, Navigation]}
                    className="mySwiper"
                  
                    spaceBetween={30}
                    breakpoints={{
                      320: {
                        slidesPerView: 1,
                      },
                      575: {
                        slidesPerView: 2,
                      },
                      768: {
                        slidesPerView: 3,
                      },
                      1200: {
                        slidesPerView: 4,
                      },
                    }}
                  >
                    {featueData &&
                      featueData.map((it) => {
                        return (
                          <SwiperSlide>
                            <div className="swiper-slide">
                              <FeatureServiceCard data={it} />
                            </div>
                          </SwiperSlide>
                        );
                      })}
                  
                  </Swiper>
                </div>
              </div>
              <div className="swiper-buttonBox">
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
          <CommanModal
            type={"login-signup"}
            show={modalShow}
            onHide={() => setModalShow(false)}
          />
        </section>
      ) : (
        ""
      )}
    </>
  );
};

export default FeatureService;
