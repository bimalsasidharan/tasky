"use client";
import BackToTop from "@/components/BackToTop";
import BannerSection from "@/components/BannerSection";
import DashSidebar from "@/components/DashSidebar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import CustomerProfile from "@/components/auth/customer/CustomerProfile";
import ServiceProviderProfile from "@/components/auth/service-provider/Service-ProviderProfile";
import { MY_PROFILE_CONTENT, REFER_MODAL_CONTENT } from "@/utils/constant";

import MessageIcon from "@/components/homepage/MessageIcon";
import Cookies from "js-cookie";

import React, { useEffect, useMemo, useState } from "react";

import { store } from "@/lib/store";
import { DecodeToken } from "@/utils/helper";
import { useSelector } from "react-redux";
import dynamic from "next/dynamic";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import CommanModal from "../Modals/CommanModal";

const Referal = () => {

  const [modalShow, setModalShow] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, settotalCount] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  const token = Cookies.get("token");
  const [referalData, setreferalData] = useState([]);
  const { request, response } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
 
  let role = DecodeToken(token)?.role;
  const itemPerPage = 8;

  useEffect(() => {
    if (user) {
      request(
        "GET",
        `${apis.GET_REFRAL_ACCOUNTS}/${user._id}?page=${currentPage}&limit=${itemPerPage}`
      );
    }
  }, [user]);

  useMemo(() => {
    if (response) {
      if (response.status == true) {
        if (response?.sumofPoints?.length) {
          setTotalPoints(response?.sumofPoints[0]?.totalPoints);
        }
        settotalCount(response.totalCount);
        setreferalData((pre) => [...pre, ...response.data]);
      }
    }
  }, [response]);

  const loadMore = () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    request(
      "GET",
      `${apis.GET_REFRAL_ACCOUNTS}/${user.unique_code}?page=${nextPage}&limit=${itemPerPage}`
    );
  };

  return (
    <>
   
      <BannerSection
        img={"/assets/img/banner-bgImg.png"}
        heading={MY_PROFILE_CONTENT[selected_languageCode]?.REFERAL}
        page={
          role === "customer"
            ? `${MY_PROFILE_CONTENT[selected_languageCode]?.REFERAL}`
            : `${MY_PROFILE_CONTENT[selected_languageCode]?.REFERAL}`
        }
        home={
          user?.role == "customer"
            ? MY_PROFILE_CONTENT[selected_languageCode]?.HOME
            : MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD
        }
      />

      {/* <MessageIcon /> */}
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-borderBox">
                  <div className="referrals_block">
                    <div className="referrals_pointBox">
                      <div className="referrals_expoint">
                        <div className="referral_icon">
                          <svg
                            width="41"
                            height="41"
                            viewBox="0 0 41 41"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M20.339 40.678C31.5719 40.678 40.678 31.5719 40.678 20.339C40.678 9.10607 31.5719 0 20.339 0C9.10607 0 0 9.10607 0 20.339C0 31.5719 9.10607 40.678 20.339 40.678Z"
                              fill="#F29C1F"
                            />
                            <path
                              d="M20.3398 37.288C29.7005 37.288 37.2889 29.6996 37.2889 20.3388C37.2889 10.978 29.7005 3.38965 20.3398 3.38965C10.979 3.38965 3.39062 10.978 3.39062 20.3388C3.39062 29.6996 10.979 37.288 20.3398 37.288Z"
                              fill="#F0C419"
                            />
                            <path
                              d="M20.3397 38.136C10.5151 38.125 2.55407 30.164 2.54305 20.3394C2.53469 17.557 3.18581 14.8122 4.44305 12.3301C4.491 12.2272 4.55912 12.135 4.64337 12.059C4.72762 11.983 4.82628 11.9246 4.9335 11.8875C5.04072 11.8503 5.15431 11.835 5.26754 11.8426C5.38077 11.8501 5.49133 11.8804 5.59266 11.9315C5.69399 11.9825 5.78403 12.0535 5.85743 12.14C5.93083 12.2266 5.98611 12.327 6.01997 12.4353C6.05383 12.5436 6.0656 12.6576 6.05457 12.7705C6.04354 12.8835 6.00994 12.9931 5.95576 13.0928C4.81871 15.3387 4.23003 17.8221 4.23796 20.3394C4.23796 23.3297 5.07066 26.2609 6.64274 28.8045C8.21482 31.3482 10.4642 33.4039 13.1388 34.7412C15.8133 36.0785 18.8075 36.6446 21.7857 36.376C24.7639 36.1075 27.6085 35.0149 30.0007 33.2207C30.0897 33.154 30.191 33.1054 30.2988 33.0778C30.4066 33.0501 30.5188 33.044 30.629 33.0598C30.7392 33.0755 30.8452 33.1128 30.9409 33.1695C31.0367 33.2262 31.1203 33.3012 31.1871 33.3902C31.2539 33.4793 31.3025 33.5806 31.3301 33.6884C31.3577 33.7962 31.3638 33.9084 31.3481 34.0186C31.3324 34.1287 31.2951 34.2347 31.2384 34.3305C31.1817 34.4262 31.1067 34.5099 31.0176 34.5767C27.9422 36.8967 24.1921 38.1468 20.3397 38.136ZM35.4549 28.8614C35.3101 28.8612 35.1678 28.8239 35.0415 28.753C34.9152 28.6821 34.8092 28.5801 34.7335 28.4566C34.6579 28.3331 34.6152 28.1923 34.6094 28.0476C34.6037 27.9029 34.6351 27.7592 34.7007 27.6301C35.8523 25.3728 36.449 22.8734 36.4414 20.3394C36.4414 17.3491 35.6087 14.4179 34.0366 11.8742C32.4645 9.33053 30.2151 7.27488 27.5406 5.93759C24.866 4.60029 21.8718 4.0342 18.8936 4.30274C15.9154 4.57129 13.0709 5.66386 10.6786 7.45802C10.4988 7.59288 10.2728 7.65078 10.0503 7.619C9.82782 7.58721 9.62706 7.46834 9.4922 7.28853C9.35734 7.10872 9.29944 6.88271 9.33123 6.66021C9.36301 6.43771 9.48188 6.23695 9.66169 6.10209C12.8771 3.69239 16.8133 2.44145 20.8299 2.55273C24.8465 2.66401 28.7073 4.13097 31.7844 6.71501C34.8615 9.29905 36.9738 12.8482 37.7778 16.7851C38.5818 20.722 38.0301 24.8151 36.2125 28.3987C36.1414 28.5383 36.0329 28.6555 35.8992 28.7372C35.7654 28.8189 35.6116 28.8619 35.4549 28.8614Z"
                              fill="#E57E25"
                            />
                            <path
                              d="M21.8933 8.63935L24.2272 13.5597C24.3469 13.8198 24.5287 14.0464 24.7566 14.2198C24.9844 14.3931 25.2514 14.5078 25.534 14.5538L30.7119 15.3351C31.0418 15.4007 31.3478 15.5545 31.5972 15.7802C31.8466 16.0059 32.0302 16.295 32.1284 16.6167C32.2265 16.9384 32.2356 17.2807 32.1547 17.6072C32.0737 17.9337 31.9058 18.2321 31.6687 18.4707L27.9543 22.2351C27.7472 22.4486 27.5933 22.7078 27.5049 22.9918C27.4166 23.2758 27.3963 23.5766 27.4458 23.8699L28.3272 29.2088C28.3968 29.5333 28.3733 29.8708 28.2593 30.1824C28.1452 30.4941 27.9454 30.7671 27.6829 30.97C27.4203 31.1729 27.1057 31.2975 26.7754 31.3292C26.4451 31.361 26.1126 31.2987 25.8162 31.1495L21.1382 28.5927C20.8934 28.4581 20.6185 28.3875 20.3391 28.3875C20.0596 28.3875 19.7847 28.4581 19.5399 28.5927L14.8619 31.1495C14.5655 31.2987 14.233 31.361 13.9027 31.3292C13.5724 31.2975 13.2578 31.1729 12.9952 30.97C12.7327 30.7671 12.5329 30.4941 12.4189 30.1824C12.3048 29.8708 12.2813 29.5333 12.3509 29.2088L13.2323 23.8699C13.2818 23.5766 13.2615 23.2758 13.1732 22.9918C13.0848 22.7078 12.9309 22.4486 12.7238 22.2351L9.00939 18.4707C8.77231 18.2321 8.60435 17.9337 8.52341 17.6072C8.44247 17.2807 8.45157 16.9384 8.54973 16.6167C8.6479 16.295 8.83147 16.0059 9.08089 15.7802C9.33032 15.5545 9.63626 15.4007 9.96617 15.3351L15.1441 14.5538C15.427 14.5081 15.6943 14.3935 15.9225 14.2201C16.1507 14.0468 16.3327 13.82 16.4526 13.5597L18.7865 8.64444C18.9179 8.34198 19.1347 8.08443 19.4104 7.90335C19.686 7.72228 20.0085 7.62554 20.3382 7.625C20.668 7.62446 20.9908 7.72014 21.267 7.90032C21.5432 8.08049 21.7609 8.33733 21.8933 8.63935Z"
                              fill="#F29C1F"
                            />
                          </svg>
                        </div>
                        <div className="referral_totalPoint">
                          {totalPoints}{" "}
                          <span>
                            (
                            {
                              REFER_MODAL_CONTENT[selected_languageCode]
                                .EXPOINTS
                            }
                            )
                          </span>
                        </div>
                      </div>
                      <div className="div">
                        <button
                          className="btn-primary"
                          onClick={() => setModalShow(true)}
                          type="button"
                        >
                          {REFER_MODAL_CONTENT[selected_languageCode].REFER_NOW}{" "}
                        </button>
                      </div>
                    </div>
                  </div>
                  <ul className="referral_items">
                    {referalData &&
                      referalData.map((it) => {
                        return (
                          <li className="referral_list">
                            <figure className="referralImg">
                              <img
                                src={
                                  it?.refered_user?.profilePic
                                    ? `${BASEURL}/${it?.refered_user?.profilePic}`
                                    : "/assets/img/userdummy.png"
                                }
                                alt=""
                              />
                            </figure>
                            <div className="referral_infoBox">
                              <div className="referral_expointDiv">
                                <a href="#!" className="referral_name">
                                  {/* John Smith */}
                                  {it?.refered_user?.firstName}{" "}
                                  {it?.refered_user?.lastName}
                                </a>
                                <ul className="referral_infoMail">
                                  <li>
                                    <svg
                                      width="20"
                                      height="15"
                                      viewBox="0 0 20 15"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M0.833984 2.5C0.833984 1.11929 1.95327 0 3.33398 0H16.6673C18.048 0 19.1673 1.11929 19.1673 2.5V12.5C19.1673 13.8807 18.048 15 16.6673 15H3.33398C1.95327 15 0.833984 13.8807 0.833984 12.5V2.5ZM3.33398 1.66667C2.87375 1.66667 2.50065 2.03976 2.50065 2.5V3.69484L10.0007 8.19484L17.5006 3.69484V2.5C17.5006 2.03976 17.1276 1.66667 16.6673 1.66667H3.33398ZM17.5006 5.63849L10.8581 9.624C10.3303 9.94068 9.67096 9.94068 9.14316 9.624L2.50065 5.63849V12.5C2.50065 12.9602 2.87375 13.3333 3.33398 13.3333H16.6673C17.1276 13.3333 17.5006 12.9602 17.5006 12.5V5.63849Z"
                                        fill="#7A7A7D"
                                      />
                                    </svg>
                                    {/* johnsmith@gmail.com */}
                                    {it?.refered_user?.email}
                                  </li>
                                  <li>
                                    <svg
                                      width="17"
                                      height="17"
                                      viewBox="0 0 17 17"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M1.9556 1.52361C2.82844 0.301633 4.58295 0.191868 5.56202 1.3826C5.64828 1.4875 5.73575 1.59401 5.82358 1.70096C6.30157 2.28297 6.7903 2.87805 7.15251 3.2991C7.62215 3.84501 7.72784 4.65741 7.33544 5.31141L6.13925 7.30506C6.23737 7.46562 6.37033 7.65723 6.54041 7.87577C6.84372 8.26548 7.23127 8.69812 7.66347 9.13032C8.39131 9.85816 9.20616 10.5454 9.90756 11.0098L11.9078 9.80967C12.5196 9.44258 13.2972 9.50565 13.8419 9.96651L15.8103 11.6321C16.9384 12.5866 16.8661 14.3481 15.6636 15.2071C13.8091 16.5317 11.3167 16.8467 9.27461 15.6004C7.86685 14.7412 6.14183 13.5283 4.59859 11.9851C3.20279 10.5892 2.17588 9.14361 1.45106 7.92844C0.208011 5.84447 0.642044 3.36259 1.9556 1.52361ZM4.27466 2.44112C4.01707 2.12785 3.57073 2.12987 3.31182 2.49234C2.28154 3.93474 2.05975 5.69543 2.88243 7.07466C3.55186 8.19696 4.49759 9.52703 5.7771 10.8065C7.19739 12.2268 8.80544 13.3615 10.1429 14.1778C11.521 15.0189 13.2888 14.8552 14.6949 13.8509C15.0132 13.6235 15.0324 13.1571 14.7337 12.9044L12.7653 11.2388L10.3306 12.6996C10.0729 12.8543 9.7518 12.8581 9.4904 12.7097C8.53347 12.1663 7.41499 11.2389 6.48496 10.3088C6.01541 9.83928 5.57965 9.35491 5.22514 8.89941C4.88051 8.4566 4.5755 7.99426 4.4115 7.57388C4.31776 7.33359 4.34057 7.06344 4.47327 6.84227L5.90628 4.45391C5.90628 4.45391 5.91048 4.44673 5.90899 4.432C5.90739 4.41618 5.9005 4.39935 5.88905 4.38603C5.5131 3.94903 5.00911 3.33533 4.53217 2.75457C4.44512 2.64856 4.35897 2.54366 4.27466 2.44112Z"
                                        fill="#7A7A7D"
                                      />
                                    </svg>
                                    {/* +1 9876543210 */}
                                    {it?.refered_user?.contact}
                                  </li>
                                </ul>
                              </div>
                              <div className="referralExpoint">
                                <h4 className="referExpoint">{it.points}</h4>
                                <span>
                                  {
                                    REFER_MODAL_CONTENT[selected_languageCode]
                                      .EXPOINTS
                                  }
                                </span>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                  
                  </ul>
                  {totalCount > referalData?.length ? (
                    <div className="loadMoreButton mb-0 mt-4">
                      <a
                        onClick={(e) => {
                          e.preventDefault();
                          loadMore();
                        }}
                        style={{ cursor: "pointer" }}
                        className="loadButton"
                      >
                        Load More
                      </a>
                    </div>
                  ) : (
                    ""
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <CommanModal
          type={"refer"}
          show={modalShow}
          onHide={() => setModalShow(false)}
        />
      </section>
    </>
  );
};

export default Referal;
