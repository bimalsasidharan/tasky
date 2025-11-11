"use client";
import { BASEURL } from "@/apiEndpoints/apis";
import { getTeamData } from "@/lib/slice/sitefeature";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { ABOUTUS_CONTENT } from "@/utils/constant";
import Image from "next/image";

const TeamSection = () => {
  const navigationPrevRef = React.useRef(null);
  const navigationNextRef = React.useRef(null);

  const {
    language,
    selected_languageCode,
    aboutData,
    selected_languageId,
    teamData,
  } = useSelector((state) => state.site_feature);
  const dispatch = useDispatch();
  const [teamshowdata, setteamshowdata] = useState([]);


  useEffect(() => {
    if (aboutData) {
 

      setteamshowdata(aboutData?.teamdata);
    }
  }, [aboutData]);
  return (
    <>
      <section className="team-section section-padding">
        <div className="container">
          <div className="section-box">
            <h2 className="section-heading">
              {ABOUTUS_CONTENT[selected_languageCode]?.MEET_TEAM}
            </h2>
            <p className="section-subText">
              {ABOUTUS_CONTENT[selected_languageCode]?.MEET_TEAM_DESC}
            </p>
          </div>

          <div className="team-slideContent">
            <Swiper
              navigation={{
                prevEl: navigationPrevRef.current,
                nextEl: navigationNextRef.current,
              }}
              modules={[Navigation]}
              slidesPerView={4}
              spaceBetween={30}
              breakpoints={{
                200: {
                  slidesPerView: 1,
                },

                749: {
                  slidesPerView: 2,
                },
                1002: {
                  slidesPerView: 3,
                },
                1200: {
                  slidesPerView: 4,
                },
              }}
            >
              {teamshowdata?.map((item, index) => {
                return (
                  <div className="team-slideContent">
                    <SwiperSlide>
                      <div className="swiper teamSwiper">
                        <div className="swiper-wrapper">
                          <div className="swiper-slide">
                            <div className="team-Box">
                              <>
                                <figure className="team-pic">
                                  <Image
                                    src={`${BASEURL}/${item?.image}`}
                                    width={200}
                                    height={200}
                                    alt=""
                                  />
                                  {/* <img
                                    src={`${BASEURL}/${item?.image}`}
                                    alt=""
                                  /> */}
                                </figure>
                                <h3 className="teamName">
                                  {item?.content?.name}
                                </h3>
                                <h4 className="team-desig">
                                  {item?.content?.role}
                                </h4>
                              </>
                            </div>
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  </div>
                );
              })}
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
            </Swiper>
          </div>
        </div>
      </section>
    </>
  );
};

export default TeamSection;
