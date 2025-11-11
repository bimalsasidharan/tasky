"use client";
import { BASEURL } from "@/apiEndpoints/apis";
import React, { useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import Image from "next/image";
import { HOMEBUTTON_TEXT } from "@/utils/constant";
import Link from "next/link";

const MostPopularService = ({ head, data, languageId }) => {
  const navigationPrevRef = React.useRef(null);
  const navigationNextRef = React.useRef(null);



  const content = useMemo(() => {
    return data?.map((it) => {
      return {
        _id: it?._id,
        name: it?.name,
        image: it?.image,
        slug: it.slug,
        categorySlug: it.categorySlug,
      };
    });
  }, [data, languageId]);

  const headcontent = useMemo(() => {
    return head;
  }, [head]);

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
      <section className="popular_serviceWrapp">
        <div className="container">
          <div className="section-box">
            <h2 className="section-heading">
              {/* Most Popular <span>Service</span> */}
              {headcontent?.title}
            </h2>
            <p
              className="section-subText"
              dangerouslySetInnerHTML={{ __html: headcontent?.description }}
            ></p>
          </div>
          <div className="popular_serviceSlide">
            <div className="swiper popularSwiper">
              <div className="swiper-wrapper">
                <Swiper
                  onSlideChange={onSlideChange}
                  navigation={{
                    prevEl: navigationPrevRef.current,
                    nextEl: navigationNextRef.current,
                  }}
                  modules={[Navigation]}
                  slidesPerView={
                    content && content.length < 4 ? content.length : 4
                  }
                  spaceBetween={30}
                  breakpoints={{
                    200: {
                      slidesPerView: 1,
                    },

                    749: {
                      slidesPerView:
                        content && content.length < 2 ? content.length : 2,
                    },
                    1002: {
                      slidesPerView:
                        content && content.length < 3 ? content.length : 3,
                    },
                    1200: {
                      slidesPerView:
                        content && content.length < 4 ? content.length : 4,
                    },
                  }}
                >
                  {content &&
                    content.map((it, idx) => {
                      return (
                        <SwiperSlide key={idx}>
                          <div className="swiper-slide">
                            <div className="popular_serviCardBox">
                              <figure className="popular_serviImg">
                                {/* <img
                                  src={`${BASEURL}/${it.image}`}
                                  alt=""
                                  loading="lazy"
                                /> */}
                                <Image
                                  width={213}
                                  height={200}
                                  src={`${BASEURL}/${it.image}`}
                                  alt=""
                                />
                              </figure>
                              <div className="popular_serviDetails">
                                <h3 className="popular_serviTitle">
                                  {it.name}
                                </h3>
                                <Link
                                  href={`/services/${it?.categorySlug}/${it?.slug}`}
                                  className="btn-primary font-weight"
                                >
                                  {HOMEBUTTON_TEXT[languageId]?.VIEW_DETAILS}
                                </Link>
                              </div>
                            </div>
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
      </section>
    </>
  );
};

export default MostPopularService;
