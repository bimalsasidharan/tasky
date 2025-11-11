"use client";
import { getAuthContentdata } from "@/lib/slice/sitefeature";
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules"; // Import Autoplay module
const divStyle = {
  backgroundImage:
    "linear-gradient(360deg, black, transparent), url(assets/img/forgotbg.jpg)",
};

import { usePathname } from "next/navigation";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";

const AuthSwiper = ({ img }) => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const navigationPrevRef = React.useRef(null);
  const navigationNextRef = React.useRef(null);
  const { user } = useSelector((state) => state.auth);
  const { authcontentData, selected_languageCode } = useSelector(
    (state) => state.site_feature
  );
  const [data, setData] = useState([]);
  const [image, setImage] = useState("");
  const { request, response, loading } = useRequest();

  useEffect(() => {
    if (!user && selected_languageCode) {
      request(
        "GET",
        `${apis.GETAUTHCONTENT}?key=${
          pathname.replace("/", "").trim() == "otpverification"
            ? "otp"
            : pathname.replace("/", "").trim()
        }&language_Id=${selected_languageCode}`
      );
    }
  }, [selected_languageCode, pathname]);

  useEffect(() => {
    if (response) {
      if (response.status) {
        setData(response?.data?.data);
        setImage(`${BASEURL}/${response?.data?.image?.image}`);
      }
    }
  }, [response]);

  return (
    <>
      <div className="col-sm-12 col-md-6 col-lg-6 hide-mobile">
        {!loading ? (
          <div
            className="login_leftSlide"
            style={{
              backgroundImage: `linear-gradient(360deg, black, transparent), url(${image})`,
            }}
          >
            <div className="login_textSlide">
              <div className="right_relativeSlide">
                <div
                  ref={navigationNextRef}
                  className="login-slideBtn swiper-button-next"
                ></div>
                <div
                  ref={navigationPrevRef}
                  className="login-slideBtn swiper-button-prev"
                ></div>
              </div>
              <Swiper
                navigation={{
                  prevEl: navigationPrevRef.current,
                  nextEl: navigationNextRef.current,
                }}
                modules={[Navigation, Autoplay]} // Add Autoplay module
                slidesPerView={1}
                spaceBetween={30}
                loop={true}
                autoplay={{
                  delay: 2500,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: true,
                }}
                className="swiper loginSwiper"
              >
                {data?.length &&
                  data.map((it, i) => {
                    return (
                      <div key={i} className="swiper-wrapper">
                        <SwiperSlide key={it.id}>
                          <div className="login_slideBox">
                            <h4 className="login_leftTitle">{it.title}</h4>
                            <p
                              className="login_leftDesc"
                              dangerouslySetInnerHTML={{
                                __html: it.description,
                              }}
                            ></p>
                          </div>
                        </SwiperSlide>
                      </div>
                    );
                  })}
              </Swiper>
            </div>
          </div>
        ) : (
          ""
        )}
      </div>
    </>
  );
};

export default AuthSwiper;
