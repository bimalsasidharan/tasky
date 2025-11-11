"use client";
import React, { useEffect, useMemo } from "react";
import BannerSection from "../BannerSection";
import {
  CONTACTUS_CONTENT,
  SERVICES_CONTENT,
  SERVICE_PAGE,
} from "@/utils/constant";
import { useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import SwiperCore from "swiper";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import Loader from "../Loader";
import Link from "next/link";
import { redirect } from "next/navigation";
import { capitalizeWords } from "@/utils/helper";
import MessageIcon from "../homepage/MessageIcon";
import Image from "next/image";
const ServicesDetails = ({ params }) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const navigationPrevRef = React.useRef(null);
  const navigationNextRef = React.useRef(null);
  const navigationPrevRefService = React.useRef(null);
  const navigationNextRefService = React.useRef(null);
  const { request, response, loading } = useRequest();
  let banertext =
    typeof window !== "undefined" && sessionStorage.getItem("banertext");
  banertext = JSON.parse(banertext);
  useEffect(() => {
    if (params?.service_slug && selected_languageCode) {
      request(
        "GET",
        `${apis.GET_SINGLE_CATEGORY}/${params?.service_slug}?language=${selected_languageCode}`
      );
    }
  }, [params?.service_slug, selected_languageCode]);
  const next = (id) => {
    if (typeof window !== "undefined") {
      const data = sessionStorage.getItem("booknowinfo")
        ? JSON.parse(sessionStorage.getItem("booknowinfo"))
        : {};
      sessionStorage.setItem(
        "booknowinfo",
        JSON.stringify({
          ...data,
          subCategory: id,
        })
      );
    }
  };

  const data = useMemo(() => {
    if (response) {
      if (response.status == true) {
        return response?.data;
      } else {
        redirect("/services");
      }
    }
  }, [response]);

  return (
    <div>
      <BannerSection
        heading={data?.category?.content?.name}
        page={data?.category?.content?.name}
        // home={SERVICES_CONTENT[selected_languageCode]?.HOME}
        breadcums={[
          { path: "/", name: SERVICES_CONTENT[selected_languageCode]?.HOME },
          {
            path: "/services",
            name: SERVICES_CONTENT[selected_languageCode]?.SERVICES,
          },
        ]}
      />
      <MessageIcon />
      {loading ? <Loader /> : null}

      <section className="services-wrapper section-padding pb-0">
        <div className="container">
          <div className="row gx-4">
            <div className="col-md-12 col-lg-6">
              <figure className="about-figure">
                <img src={`${BASEURL}/${data?.category?.image}`} alt="" />
              </figure>
            </div>
            <div className="col-md-12 col-lg-6">
              <div className="homeServiceDiv1">
                <h2 className="default-heading">
                  {data?.category?.content?.name}{" "}
                </h2>
                <p
                  dangerouslySetInnerHTML={{
                    __html: data?.category?.content?.description,
                  }}
                ></p>
                {/* <p>
                  Lorem ipsum dolor sit amet consectetur. Ornare et et laoreet
                  iaculis sagittis molestie nascetur arcu odio. Duis ut donec
                  nunc vitae leo ullamcorper suspendisse proin. Lobortis sit in
                  bibendum nisl et aliquam scelerisque cras. Accumsan ut feugiat
                  magna amet donec. Eleifend lacus pharetra nam quis nunc. Vel
                  accumsan ultricies lobortis aliquam morbi dolor. Felis nisl
                  ipsum in nullam. Vitae dolor in feugiat in id nisl.
                </p>
                <p>
                  Lorem ipsum dolor sit amet consectetur. Leo viverra purus diam
                  lacus. Mauris lectus id eget at pharetra. Libero sapien amet
                  dui arcu at quam. Tempus nullam dolor elementum id morbi morbi
                  commodo arcu. Facilisis aenean interdum pretium enim arcu
                  vulputate. Elementum urna vitae magna sed. Pellentesque tellus
                  rutrum amet fermentum cursus viverra velit nibh.
                </p>
                <p>
                  Lorem ipsum dolor sit amet consectetur. Ornare egestas est ut
                  magna luctus praesent. Accumsan in malesuada turpis lectus
                  fringilla nisl id vulputate. Orci mauris sapien condimentum
                  id. Velit volutpat sollicitudin et sit lacinia laoreet magna
                  lacinia sit. Id tristique convallis ut nunc magna risus. Enim
                  dolor sit augue pulvinar egestas. Vitae metus aliquet
                  ultricies tempor eleifend. Morbi duis dictumst turpis rhoncus
                  convallis turpis dictum. Aliquam accumsan nunc cras aliquet
                  donec tortor. Phasellus gravida praesent nulla accumsan tempor
                  nunc a. Tellus convallis pharetra nulla ut cras diam
                  pellentesque.
                </p> */}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="faqSection">
        <div className="container">
          <h2 className="default-heading">
            {CONTACTUS_CONTENT[selected_languageCode]["FAQ"]}
          </h2>
          <div
            className="accordion accordion-flush faq_content_box"
            id="accordionFlushExample"
          >
            {data?.category?.faq
              ? data?.category?.faq?.map((it, i) => {
                  return (
                    <div className={`accordion-item active `}>
                      <h2 className={`accordion-header`}>
                        <button
                          className={`accordion-button ${
                            i > 0 ? "collapsed" : ""
                          }`}
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#flush-collapse${i}`}
                          aria-expanded="false"
                          aria-controls={`flush-collapse${i}`}
                          // onClick={() => {
                          //   setactive("show");
                          // }}
                        >
                          {it?.question}
                        </button>
                      </h2>
                      <div
                        id={`flush-collapse${i}`}
                        className={`accordion-collapse collapse ${
                          i == 0 ? "show" : ""
                        }`}
                        data-bs-parent="#accordionFlushExample"
                      >
                        <div className="accordion-body">
                          <div className="accordion_desc">
                            <p
                              dangerouslySetInnerHTML={{ __html: it?.answer }}
                            ></p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              : null}
          </div>
        </div>
      </section>

      <section className="services-wrapper pt-0">
        <div className="container">
          <div className="servicesOfferDiv">
            {data && data?.subcategory?.length ? (
              <>
                <h2 className="default-heading">
                  {SERVICE_PAGE[selected_languageCode].SERVICE_OFFER}
                  {/* Services we offer */}
                </h2>
                <div className="car_slide_box p-0 arrow_whiteSpace">
                  <div className="swiper review_Swiper_slide">
                    <Swiper
                      modules={[Navigation]}
                      slidesPerView={4}
                      spaceBetween={18}
                      navigation={{
                        prevEl: navigationPrevRefService.current,
                        nextEl: navigationNextRefService.current,
                      }}
                      onSwiper={(swiper) => {
                        setTimeout(() => {
                          swiper.params.navigation.prevEl =
                            navigationPrevRefService.current;
                          swiper.params.navigation.nextEl =
                            navigationNextRefService.current;
                          swiper.navigation.init();
                          swiper.navigation.update();
                        });
                      }}
                      breakpoints={{
                        320: {
                          slidesPerView:
                            data?.subcategory?.length < 1
                              ? data?.subcategory?.length
                              : 1,
                        },
                        768: {
                          slidesPerView:
                            data?.subcategory?.length < 2
                              ? data?.subcategory?.length
                              : 2,
                        },
                        991: {
                          slidesPerView:
                            data?.subcategory?.length < 3
                              ? data?.subcategory?.length
                              : 3,
                        },
                        1440: {
                          slidesPerView:
                            data?.subcategory?.length < 4
                              ? data?.subcategory?.length
                              : 4,
                        },
                      }}
                    >
                      {data &&
                        data?.subcategory?.map((it, i) => (
                          <SwiperSlide key={i}>
                            <div className="swiper-slide">
                              <div className="popular_serviCardBox">
                                <figure className="popular_serviImg">
                                  <img src={`${BASEURL}/${it?.image}`} alt="" />
                                </figure>
                                <div className="popular_serviDetails">
                                  <h3 className="popular_serviTitle">
                                    {it.name}{" "}
                                    <span className="service_subText">
                                      ({it?.count}{" "}
                                      {
                                        SERVICE_PAGE[selected_languageCode]
                                          .PROVIDER
                                      }
                                      )
                                    </span>
                                  </h3>
                                  <Link
                                    href={`/services/${params?.service_slug}/${it.slug}?key=list`}
                                    className="btn-primary font-weight"
                                  >
                                    {
                                      SERVICE_PAGE[selected_languageCode]
                                        .CONTINUE_BUTTON
                                    }
                                    {/* Continue */}
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </SwiperSlide>
                        ))}
                    </Swiper>
                  </div>
                  <div
                    ref={navigationPrevRefService}
                    className="swiper-button-prev outer-swiper"
                  ></div>
                  <div
                    ref={navigationNextRefService}
                    className="swiper-button-next outer-swiper"
                  ></div>
                </div>
              </>
            ) : (
              ""
            )}
          </div>
          <div className="ExploreOfferDiv">
            {data && data?.exploreOtherCategory?.length && (
              <>
                <h2 className="default-heading mb-0">
                  {SERVICE_PAGE[selected_languageCode].EXPLORE_CATEGORY}
                  {/* Explore Other Categories We Offer */}
                </h2>
                <div className="car_slide_box p-0 arrow_whiteSpace">
                  <div className="swiper review_Swiper_slide">
                    <Swiper
                      navigation={{
                        prevEl: navigationPrevRef.current,
                        nextEl: navigationNextRef.current,
                      }}
                      modules={[Navigation]}
                      slidesPerView={3}
                      spaceBetween={23}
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
                          slidesPerView: 2,
                        },
                        575: {
                          slidesPerView: 2,
                        },
                        1200: {
                          slidesPerView: 3,
                        },
                      }}
                    >
                      {data?.exploreOtherCategory?.map((it, i) => {
                        return (
                          <SwiperSlide key={i}>
                            <div className="swiper-slide">
                              <a
                                href={`/services/${it.slug}`}
                                className="card-box"
                              >
                                <figure className="card-icons">
                                  <img src={`${BASEURL}/${it?.image}`} alt="" />
                                </figure>
                                <h5 className="services_cardTitle">
                                  {it.name}
                                </h5>
                              </a>
                            </div>
                          </SwiperSlide>
                        );
                      })}
                    </Swiper>
                  </div>
                  <div
                    ref={navigationPrevRef}
                    className="swiper-button-prev cate outer-swiper"
                  ></div>
                  <div
                    ref={navigationNextRef}
                    className="swiper-button-next cate outer-swiper"
                  ></div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesDetails;
