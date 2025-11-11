"use client";
import React, { useEffect, useMemo } from "react";
import useRequest from "@/hooks/useRequest";
import { BASEURL } from "@/apiEndpoints/apis";
import {
  CONTACTUS_CONTENT,
  FOOTER_CONTENT,
  LOGIN_CONTENT,
} from "@/utils/constant";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Loader from "../Loader";
const Customer = () => {
  const { request, response, loading } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const router = useRouter();
  const token = Cookies.get("token");
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    request("GET", "user/how_its_work/getall?key=customer");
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
            {i < 2 ? (
              <section className="about-page section-padding my-60">
                <div className="container">
                  <div className="row align-items-center">
                    <div
                      className={`col-md-12 col-lg-6 ${
                        (i + 1) % 2 != 0 ? "order-lg-1" : ""
                      }`}
                    >
                      <h2 className="default-heading">{it?.content.title}</h2>
                      <p
                        dangerouslySetInnerHTML={{
                          __html: it.content.description,
                        }}
                      ></p>

                      <div className="refer-btn">
                        {i == 0 ? (
                          <>
                            {!token || user.role == "customer" ? (
                              <a
                                href=""
                                onClick={(e) => {
                                  e.preventDefault();
                                  if (!token) {
                                    sessionStorage.setItem("role", "customer");
                                    router.push("/signup");
                                  } else {
                                    router.push("/create-post");
                                  }
                                }}
                              >
                                {
                                  CONTACTUS_CONTENT[selected_languageCode][
                                    "Post a Project"
                                  ]
                                }
                              </a>
                            ) : (
                              ""
                            )}
                          </>
                        ) : (
                          <a href="/services">
                            {
                              CONTACTUS_CONTENT[selected_languageCode][
                                "Search Freelancers"
                              ]
                            }
                          </a>
                        )}
                      </div>
                    </div>
                    <div
                      className={`col-md-12 col-lg-6 ${
                        (i + 1) % 2 == 0 ? "order-lg-1" : ""
                      }`}
                    >
                      <figure className="about-figure imgEffect">
                        <span className="dot-image">
                          {" "}
                          <img src="assets/img/dots.png" alt="" />
                        </span>

                        <img src={`${BASEURL}/${it.image}`} alt="" />
                      </figure>
                    </div>
                  </div>
                </div>
              </section>
            ) : i == 2 ? (
              <section className="about-page section-padding">
                <div className="container">
                  <div className="row align-items-center">
                    <div className="col-md-12 text-center">
                      <h2 className="default-headingTitle">
                        {it.content.external_main_title}
                      </h2>
                      <h2 className="default-heading">{it.content.title}</h2>
                      <p
                        dangerouslySetInnerHTML={{
                          __html: it.content.description,
                        }}
                      ></p>

                      <div className="refer-btn">
                        <a href="/">
                          {" "}
                          {
                            CONTACTUS_CONTENT[selected_languageCode][
                              "Search Freelancers"
                            ]
                          }
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            ) : i == 7 ? (
              <section className="about-page section-padding join-team">
                <div className="container">
                  <div className="row align-items-center">
                    <div className="col-md-12 text-center">
                      <h2 className="default-heading">{it.content.title}</h2>
                      <p
                        className="max-80p"
                        dangerouslySetInnerHTML={{
                          __html: it.content.description,
                        }}
                      ></p>

                      {!token && (
                        <div className="refer-btn join-free-btn">
                          <a href="/role">
                            {" "}
                            {
                              CONTACTUS_CONTENT[selected_languageCode][
                                "Join For Free"
                              ]
                            }{" "}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            ) : (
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
            )}
          </>
        );
      })}

     
    </>
  );
};

export default Customer;
