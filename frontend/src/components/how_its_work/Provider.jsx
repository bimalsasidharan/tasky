"use client";
import React, { useEffect, useMemo } from "react";
import useRequest from "@/hooks/useRequest";
import { BASEURL } from "@/apiEndpoints/apis";
import { CONTACTUS_CONTENT, FOOTER_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
import Loader from "../Loader";

const Provider = () => {
  const { request, response, loading } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  useEffect(() => {
    request("GET", "user/how_its_work/getall?key=provider");
  }, []);

  const data = useMemo(() => {
    if (response) {
      if (response.data) {
        return response.data;
      } else {
        return [];
      }
    }
  }, [response]);
  return (
    <>
      {loading && <Loader />}
      <section
        className="banner-sectoin"
        style={{
          background:
            'linear-gradient(to right, rgba(4, 2, 115, 0.7), rgba(52, 168, 83, 0.7)), url("/assets/img/banner-bgImg.png")',
        }}
      >
        <div className="container">
          <div className="breadcrumb-box">
            <nav aria-label="breadcrumb">
              <div className="page_banner_heading">
                {FOOTER_CONTENT[selected_languageCode]["How It's Work"]}
              </div>
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <a href="/">
                    {CONTACTUS_CONTENT[selected_languageCode]["HOME"]}
                  </a>
                </li>
                <li className="breadcrumb-item" aria-current="page">
                  {FOOTER_CONTENT[selected_languageCode]["How It's Work"]}
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </section>

      {data?.map((it, i) => {
        return (
          <>
            <section className="about-page section-padding ">
              <div className="container">
                <div className="row align-items-center">
                  <div
                    className={`col-md-12 col-lg-6 left-line ${
                      (i + 1) % 2 == 0 ? "right-side-shap order-lg-1" : ""
                    } `}
                  >
                    <h2 className="default-heading">{it.content.title}</h2>
                    <p
                      dangerouslySetInnerHTML={{
                        __html: it.content.description,
                      }}
                    ></p>
                  </div>
                  <div
                    className={`col-md-12 col-lg-6 ${
                      (i + 1) % 2 != 0 ? "order-lg-1" : ""
                    }  `}
                  >
                    <figure className="about-figure roundShap h-350">
                      <img src={`${BASEURL}/${it.image}`} alt="" />
                    </figure>
                  </div>
                </div>
              </div>
            </section>
          </>
        );
      })}

     
    </>
  );
};

export default Provider;
