"use client";
import React, { useEffect, useMemo } from "react";
import useRequest from "@/hooks/useRequest";
import { BASEURL } from "@/apiEndpoints/apis";
import { CONTACTUS_CONTENT, LOGIN_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Loader from "../Loader";

const BecomeTasker = () => {
  const { request, response, loading } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const router = useRouter();
  const token = Cookies.get("token");

  useEffect(() => {
    request("GET", "user/become_a_tasker/getall");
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
                {LOGIN_CONTENT[selected_languageCode]["Become a Tasker"]}
              </div>
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <a href="/">
                    {CONTACTUS_CONTENT[selected_languageCode]["HOME"]}
                  </a>
                </li>
                <li className="breadcrumb-item" aria-current="page">
                  {LOGIN_CONTENT[selected_languageCode]["Become a Tasker"]}
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </section>

      <section className="about-page section-padding my-60">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-12 col-lg-6 order-lg-1">
              <h2 className="default-heading">
                {" "}
                {data?.become_a_tasker?.content?.title}
              </h2>
              <p
                dangerouslySetInnerHTML={{
                  __html: data?.become_a_tasker?.content?.description,
                }}
              ></p>
            

              <div className="refer-btn">
                {!token && (
                  <a
                    href=""
                    onClick={(e) => {
                      e.preventDefault();
                      sessionStorage.setItem("role", "provider");
                      router.push("/signup");
                    }}
                  >
                    {LOGIN_CONTENT[selected_languageCode]["SIGNUP_LINK"]}
                  </a>
                )}
              </div>
            </div>
            <div className="col-md-12 col-lg-6">
              <figure className="about-figure imgEffect">
                <span className="dot-image">
                  {" "}
                  <img src="assets/img/dots.png" alt="" />
                </span>
                <img
                  src={BASEURL + "/" + data?.become_a_tasker?.image}
                  alt=""
                />
              </figure>
            </div>
          </div>
        </div>
      </section>
      <section className="services-wrapper  fingertips-section mb-60">
        <div className="container">
          <div className="section-box">
            <h2 className="section-heading">
              {data?.flexible_work?.title}
              {/* Flexible work, at your <strong> fingertips</strong> */}
            </h2>
            <p
              dangerouslySetInnerHTML={{
                __html: data?.flexible_work?.description,
              }}
            ></p>
           
          </div>
          <div className="services_cardBalock">
            <div className="row row-gap">
              {data?.flexible_work?.options?.map((it) => {
                return (
                  <div className="col-sm-6 col-md-4">
                    <a className="card-box" href="#">
                      <figure className="card-icons">
                        <img
                          alt=""
                          loading="lazy"
                          width={45}
                          height={45}
                          decoding="async"
                          data-nimg={1}
                          srcSet={BASEURL + "/" + it.image}
                          style={{ color: "transparent" }}
                        />
                      </figure>
                      <h5 className="services_cardTitle">{it.name}</h5>
                      <p
                        dangerouslySetInnerHTML={{
                          __html: it?.description,
                        }}
                      ></p>
                      {/* <p className="services_cardinfo">
                        Work how, when, and where you want. Offer services in
                        50+ categories and set a flexible schedule and work
                        area.
                      </p> */}
                    </a>
                  </div>
                );
              })}

             
            </div>
          </div>
        </div>
      </section>
      <section className="about-page section-padding">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-12 col-lg-5 ">
              <h2 className="default-heading">
                {data?.what_is_tasky?.content?.title}
              </h2>
              <p
                dangerouslySetInnerHTML={{
                  __html: data?.what_is_tasky?.content?.description,
                }}
              ></p>
            
              <div className="refer-btn">
                {!token && (
                  <a
                    href=""
                    onClick={(e) => {
                      e.preventDefault();
                      sessionStorage.setItem("role", "provider");
                      router.push("/signup");
                    }}
                  >
                    {LOGIN_CONTENT[selected_languageCode]["SIGNUP_LINK"]}
                  </a>
                )}
              </div>
            </div>
            <div className="col-md-12 col-lg-7 order-lg-1">
              <figure className="about-figure imgEffect h-310">
                <img src={BASEURL + "/" + data?.what_is_tasky?.image} alt="" />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section className="services-wrapper mb-60">
        <div className="container">
          <div className="section-box">
            <h2 className="default-heading">{data?.getting_started?.title}</h2>
            <p
              dangerouslySetInnerHTML={{
                __html: data?.getting_started?.description,
              }}
            ></p>
           
          </div>
          <div className="services_cardBalock">
            <div className="row row-gap">
              {data?.getting_started?.options?.map((it) => {
                return (
                  <div className="col-md-6">
                    <a className="card-box horizontal-card" href="#">
                      <figure className="card-icons">
                        <img
                          alt=""
                          loading="lazy"
                          width={45}
                          height={45}
                          decoding="async"
                          data-nimg={1}
                          srcSet={BASEURL + "/" + it.image}
                          style={{ color: "transparent" }}
                        />
                      </figure>
                      <div>
                        <h5 className="services_cardTitle">{it.name}</h5>
                        <p
                          dangerouslySetInnerHTML={{
                            __html: it?.description,
                          }}
                        ></p>
                        {/* <p className="services_cardinfo">
                          Create your account. Then download the Tasker app to
                          continue registration.
                        </p> */}
                      </div>
                    </a>
                  </div>
                );
              })}

           
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default BecomeTasker;
