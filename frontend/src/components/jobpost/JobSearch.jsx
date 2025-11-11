"use client";
import React from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import { COMMON_MODAL, MY_PROFILE_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
import { DecodeToken } from "@/utils/helper";
import Cookies from "js-cookie";
import Footer from "../Footer";
const JobSearch = () => {
  const token = Cookies.get("token");
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  let role = DecodeToken(token)?.role;
  return (
    <>
      <BannerSection
        img={"/assets/img/banner-bgImg.png"}
        heading={MY_PROFILE_CONTENT[selected_languageCode]?.TITLE}
        page={
          role === "customer"
            ? `${MY_PROFILE_CONTENT[selected_languageCode]?.ROLE_CUSTOMER}`
            : `${MY_PROFILE_CONTENT[selected_languageCode]?.ROLE_PROVIDER}`
        }
        home={MY_PROFILE_CONTENT[selected_languageCode]?.HOME}
      />

      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-bgColorBox">
                  <div className="searchJoFilterBox">
                    <div className="jobSearch_box">
                      <input className="form-control" type="search" placeholder="Search" />
                      <button type="button" className="jobSearchIcon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" fill="none">
                          <path d="M10.5413 19.25C15.3508 19.25 19.2497 15.3511 19.2497 10.5417C19.2497 5.73218 15.3508 1.83333 10.5413 1.83333C5.73186 1.83333 1.83301 5.73218 1.83301 10.5417C1.83301 15.3511 5.73186 19.25 10.5413 19.25Z" stroke="#0B0967" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M20.1663 20.1667L18.333 18.3333" stroke="#0B0967" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                    <div className="sorting-box">
                      <label className="form-label">Sort:</label>
                      <div className="form-group mb-0">
                        <select className="form-select">
                          <option selected="">Low to High</option>
                          <option value="1">High to Low</option>
                          <option value="2">Two</option>
                          <option value="3">Three</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="jobs_filter_details jobSearchBlock">
                    <div className="row g-3">
                      <div className="col-xl-4">
                        <div className="jobFilter_box">
                          <h2 className="filter_title">Filters</h2>
                          <div className="filter_categoryList">
                            <h3 className="filterCategoryTitle">Job Type</h3>
                            <div className="filter_tabs_select">
                              <ul className="nav nav-tabs" id="myTab" role="tablist">
                                <li className="nav-item" role="presentation">
                                  <button className="nav-link active" id="home-tab" data-bs-toggle="tab" data-bs-target="#homePrice1" type="button" role="tab" aria-controls="homePrice1" aria-selected="true">Hourly Price</button>
                                </li>
                                <li className="nav-item" role="presentation">
                                  <button className="nav-link" id="profile-tab" data-bs-toggle="tab" data-bs-target="#profileFixrate1" type="button" role="tab" aria-controls="profileFixrate1" aria-selected="false">Fix rate</button>
                                </li>
                              </ul>
                              <div className="tab-content" id="myTabContent">
                                <div className="tab-pane fade " id="homePrice1" role="tabpanel" aria-labelledby="home-tab">
                                  <div className="filterRadioBox">
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio1" />
                                      <label className="form-check-label" for="filterRadio1">
                                        Any
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio2" />
                                      <label className="form-check-label" for="filterRadio2">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        0-5k
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio3" />
                                      <label className="form-check-label" for="filterRadio3">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        5-10k
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio4" />
                                      <label className="form-check-label" for="filterRadio4">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        10k-15k
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio5" />
                                      <label className="form-check-label" for="filterRadio5">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        15k above
                                      </label>
                                    </div>
                                  </div>
                                </div>
                                <div className="tab-pane fade show active" id="profileFixrate1" role="tabpanel" aria-labelledby="profile-tab">
                                  <div className="filterRadioBox">
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio1" />
                                      <label className="form-check-label" for="filterRadio1">
                                        Any
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio2" />
                                      <label className="form-check-label" for="filterRadio2">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        0-5k
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio3" />
                                      <label className="form-check-label" for="filterRadio3">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        5-10k
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio4" />
                                      <label className="form-check-label" for="filterRadio4">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        10k-15k
                                      </label>
                                    </div>
                                    <div className="form-check">
                                      <input className="form-check-input" type="radio" name="filterRadio" id="filterRadio5" />
                                      <label className="form-check-label" for="filterRadio5">
                                        <svg width="14" height="16" viewBox="8 4 14 19" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 7L15 12L10 17" stroke="#393F47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                                        15k above
                                      </label>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="filter_categoryList">
                            <h3 className="filterCategoryTitle">Date of posting</h3>
                            <div className="filterRadioBox">
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="posting66" id="posting661" />
                                <label className="form-check-label" for="posting661">
                                  All time
                                </label>
                              </div>
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="posting66" id="posting662" />
                                <label className="form-check-label" for="posting662">
                                  Last 24 hours
                                </label>
                              </div>
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="posting66" id="posting664" />
                                <label className="form-check-label" for="posting664">
                                  Last 3 days
                                </label>
                              </div>
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="posting66" id="posting665" />
                                <label className="form-check-label" for="posting665">
                                  Last 7 days
                                </label>
                              </div>
                            </div>
                          </div>
                          <div className="filter_categoryList">
                            <h3 className="filterCategoryTitle">Experience </h3>
                            <div className="filterRadioBox">
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="postingexp0" id="postingExp1" />
                                <label className="form-check-label" for="postingExp1">
                                  Common
                                </label>
                              </div>
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="postingexp0" id="postingExp2" />
                                <label className="form-check-label" for="postingExp2">
                                  Epic
                                </label>
                              </div>
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="postingexp0" id="postingExp3" />
                                <label className="form-check-label" for="postingExp3">
                                  Rare
                                </label>
                              </div>
                              <div className="form-check">
                                <input className="form-check-input" type="radio" name="postingexp0" id="postingExp4" />
                                <label className="form-check-label" for="postingExp4">
                                  Legendary
                                </label>
                              </div>
                            </div>
                          </div>

                        </div>
                      </div>
                      <div className="col-xl-8">
                        <div className="newJob_card">
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/team3.jpg" alt="" />
                              <span className="newJob_userName">Floyd Miles</span>
                              <div className="provi_userLevel"><span><svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8" />
                                <path d="M10.7469 4.66628C10.5618 4.48115 10.3612 5.05196 10.2841 5.3605C9.89841 8.60019 9.49731 15.0796 10.9783 15.0796C12.4593 15.0796 14.218 11.5313 14.9122 9.75723C15.0665 8.98588 15.3288 7.3506 15.1436 6.98035C14.9122 6.51754 10.9783 4.89768 10.7469 4.66628Z" fill="#34A853" />
                                <path d="M14.9874 6.08266L14.6562 5.87724C14.0134 5.4782 13.2861 5.02609 12.5588 4.66146C11.6732 4.21623 10.9754 4 10.425 4C9.87461 4 9.17678 4.21623 8.29124 4.66146C7.56393 5.02609 6.83662 5.4782 6.19384 5.87724L5.86262 6.08266C5.58243 6.25529 5.35448 6.50087 5.20316 6.79312C5.05184 7.08536 4.98286 7.41326 5.00361 7.7417C5.10091 9.32114 5.43508 10.7345 5.99629 11.9453C6.45134 12.9243 7.05383 13.7715 7.789 14.4654C9.05196 15.6566 10.2687 15.978 10.3198 15.9917C10.3889 16.0088 10.4611 16.0088 10.5302 15.9917C10.5813 15.978 11.798 15.6566 13.061 14.4654C13.7962 13.7715 14.3987 12.9243 14.8537 11.9453C15.4149 10.7345 15.7491 9.32114 15.8464 7.7417C15.8671 7.41326 15.7982 7.08536 15.6468 6.79312C15.4955 6.50087 15.2676 6.25529 14.9874 6.08266ZM15.0002 7.68961C14.9107 9.14914 14.607 10.4504 14.0989 11.5571C13.6949 12.4348 13.1622 13.1945 12.5136 13.8147C11.9366 14.3671 11.3715 14.7062 10.999 14.8929L10.9911 14.8968C10.7307 15.0266 10.425 14.8369 10.425 14.546V5.29638C10.4251 5.23698 10.4386 5.17837 10.4647 5.12498C10.4907 5.07159 10.5286 5.02482 10.5753 4.98819C10.6221 4.95156 10.6765 4.92602 10.7346 4.91352C10.7927 4.90102 10.8528 4.90187 10.9105 4.91601C11.2598 5.00251 11.6824 5.17025 12.1784 5.41923C12.8713 5.76716 13.5819 6.20846 14.208 6.59767L14.5422 6.80407C14.6916 6.89633 14.8131 7.02745 14.8938 7.18342C14.9744 7.3394 15.0112 7.51436 15.0002 7.68961Z" fill="#00207D" />
                              </svg>

                                Epic</span></div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">PHP Developer</h3> <span className="jobHourAgo">2 Days ago</span>
                                </div>
                                <h3 className="job_nameUser"> <strong>AED 250</strong> </h3>
                              </div>
                              <span className="job_fildText">IT Jobs - PHP Developer</span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z" fill="#00207D" />
                                      <path d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z" fill="#00207D" />
                                      <path d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z" fill="#00207D" />
                                    </g>
                                    <defs>
                                      <clipPath id="clip0_1173_6616">
                                        <rect width="18" height="18" fill="white" />
                                      </clipPath>
                                    </defs>
                                  </svg>
                                  <div>
                                    AED - <span>175</span>
                                  </div>
                                </div>
                                <span className="jobFixedPrice">Fixed Price</span>

                              </div>
                              <div className="view_paragrapBox">
                                <p className="job_newDescriptio">
                                  Mollit in laborum tempor Lorem incididunt irure. Aute eu ex ad sunt.
                                  Pariatur sint culpa do ncididunt eiusmod eiusmod culpa. laborum
                                </p>
                                <a href="#!" className="viewMoreBTn" data-bs-toggle="offcanvas" data-bs-target="#offcanvasRight" aria-controls="offcanvasRight">View More</a>
                              </div>
                            </div>
                          </div>
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/team4.jpg" alt="" />
                              <span className="newJob_userName">Devid Miller</span>
                              <div className="provi_userLevel"><span><svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8" />
                                <path d="M13.2417 12.3837C12.9236 12.4598 12.5915 12.5 12.25 12.5C9.9028 12.5 8 10.5972 8 8.25001C8 8.00827 8.02018 7.77125 8.05896 7.54053C8.04086 7.55793 8.02216 7.57396 8.00247 7.58891C7.86217 7.69542 7.68743 7.73496 7.33795 7.81403L7.01977 7.88602C5.78993 8.16428 5.17501 8.30341 5.02871 8.77387C4.88241 9.24435 5.30163 9.73455 6.14005 10.715L6.35696 10.9686C6.59521 11.2472 6.71434 11.3865 6.76793 11.5589C6.82153 11.7312 6.80352 11.9171 6.76749 12.2888L6.7347 12.6272C6.60794 13.9353 6.54456 14.5894 6.92758 14.8801C7.31059 15.1709 7.88634 14.9058 9.03785 14.3756L9.33575 14.2384C9.66295 14.0878 9.82655 14.0125 10 14.0125C10.1735 14.0125 10.3371 14.0878 10.6643 14.2384L10.9622 14.3756C12.1137 14.9058 12.6894 15.1709 13.0725 14.8801C13.4555 14.5894 13.3921 13.9353 13.2653 12.6272L13.2417 12.3837Z" fill="#00207D" />
                                <path d="M8.57658 6.70419L8.41273 6.99812C8.23276 7.32097 8.14278 7.4824 8.00247 7.58891C8.02216 7.57396 8.04086 7.55793 8.05896 7.54052C8.02018 7.77125 8 8.00826 8 8.25C8 10.5972 9.90277 12.5 12.25 12.5C12.5915 12.5 12.9235 12.4598 13.2417 12.3837L13.2325 12.2888C13.1965 11.9171 13.1785 11.7312 13.2321 11.5588C13.2857 11.3865 13.4048 11.2472 13.643 10.9686L13.86 10.715C14.6984 9.73455 15.1176 9.2443 14.9713 8.77387C14.825 8.30341 14.2101 8.16428 12.9802 7.88601L12.6621 7.81402C12.3126 7.73495 12.1378 7.69542 11.9975 7.58891C11.8572 7.4824 11.7672 7.32097 11.5873 6.99812L11.4234 6.70419C10.7901 5.56806 10.4734 5 10 5C9.52657 5 9.20992 5.56807 8.57658 6.70419Z" fill="#34A853" />
                              </svg>
                                Rare</span></div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">Graphic Design</h3> <span className="jobHourAgo">2 Days ago</span>
                                </div>
                                <h3 className="job_nameUser"> <strong>AED 250</strong> </h3>
                              </div>
                              <span className="job_fildText">IT Jobs - Graphic Design</span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z" fill="#00207D" />
                                      <path d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z" fill="#00207D" />
                                      <path d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z" fill="#00207D" />
                                    </g>
                                    <defs>
                                      <clipPath id="clip0_1173_6616">
                                        <rect width="18" height="18" fill="white" />
                                      </clipPath>
                                    </defs>
                                  </svg>
                                  <div>
                                    AED - <span>175</span>
                                  </div>
                                </div>
                                <span className="jobFixedPrice">Fixed Price</span>

                              </div>
                              <div className="view_paragrapBox">
                                <p className="job_newDescriptio">
                                  Mollit in laborum tempor Lorem incididunt irure. Aute eu ex ad sunt.
                                  Pariatur sint culpa do ncididunt eiusmod eiusmod culpa. laborum
                                </p>
                                <a href="#!" className="viewMoreBTn">View More</a>
                              </div>
                            </div>
                          </div>
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/team1.jpg" alt="" />
                              <span className="newJob_userName">Jenny Wilson</span>
                              <div className="provi_userLevel"><span><svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8" />
                                <path d="M13.2417 12.3837C12.9236 12.4598 12.5915 12.5 12.25 12.5C9.9028 12.5 8 10.5972 8 8.25001C8 8.00827 8.02018 7.77125 8.05896 7.54053C8.04086 7.55793 8.02216 7.57396 8.00247 7.58891C7.86217 7.69542 7.68743 7.73496 7.33795 7.81403L7.01977 7.88602C5.78993 8.16428 5.17501 8.30341 5.02871 8.77387C4.88241 9.24435 5.30163 9.73455 6.14005 10.715L6.35696 10.9686C6.59521 11.2472 6.71434 11.3865 6.76793 11.5589C6.82153 11.7312 6.80352 11.9171 6.76749 12.2888L6.7347 12.6272C6.60794 13.9353 6.54456 14.5894 6.92758 14.8801C7.31059 15.1709 7.88634 14.9058 9.03785 14.3756L9.33575 14.2384C9.66295 14.0878 9.82655 14.0125 10 14.0125C10.1735 14.0125 10.3371 14.0878 10.6643 14.2384L10.9622 14.3756C12.1137 14.9058 12.6894 15.1709 13.0725 14.8801C13.4555 14.5894 13.3921 13.9353 13.2653 12.6272L13.2417 12.3837Z" fill="#00207D" />
                                <path d="M8.57658 6.70419L8.41273 6.99812C8.23276 7.32097 8.14278 7.4824 8.00247 7.58891C8.02216 7.57396 8.04086 7.55793 8.05896 7.54052C8.02018 7.77125 8 8.00826 8 8.25C8 10.5972 9.90277 12.5 12.25 12.5C12.5915 12.5 12.9235 12.4598 13.2417 12.3837L13.2325 12.2888C13.1965 11.9171 13.1785 11.7312 13.2321 11.5588C13.2857 11.3865 13.4048 11.2472 13.643 10.9686L13.86 10.715C14.6984 9.73455 15.1176 9.2443 14.9713 8.77387C14.825 8.30341 14.2101 8.16428 12.9802 7.88601L12.6621 7.81402C12.3126 7.73495 12.1378 7.69542 11.9975 7.58891C11.8572 7.4824 11.7672 7.32097 11.5873 6.99812L11.4234 6.70419C10.7901 5.56806 10.4734 5 10 5C9.52657 5 9.20992 5.56807 8.57658 6.70419Z" fill="#34A853" />
                              </svg>
                                Rare</span></div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">Software Engineer</h3> <span className="jobHourAgo">2 Days ago</span>
                                </div>
                                <h3 className="job_nameUser"> <strong>AED 250</strong> </h3>
                              </div>
                              <span className="job_fildText">IT Jobs - Software Engineer</span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z" fill="#00207D" />
                                      <path d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z" fill="#00207D" />
                                      <path d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z" fill="#00207D" />
                                    </g>
                                    <defs>
                                      <clipPath id="clip0_1173_6616">
                                        <rect width="18" height="18" fill="white" />
                                      </clipPath>
                                    </defs>
                                  </svg>
                                  <div>
                                    AED - <span>175</span>
                                  </div>
                                </div>
                                <span className="jobFixedPrice">Fixed Price</span>

                              </div>
                              <div className="view_paragrapBox">
                                <p className="job_newDescriptio">
                                  Mollit in laborum tempor Lorem incididunt irure. Aute eu ex ad sunt.
                                  Pariatur sint culpa do ncididunt eiusmod eiusmod culpa. laborum
                                </p>
                                <a href="#!" className="viewMoreBTn">View More</a>
                              </div>
                            </div>
                          </div>
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/team3.jpg" alt="" />
                              <span className="newJob_userName">Jenny Wilson</span>
                              <div className="provi_userLevel"><span><svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8"></ellipse><path d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z" fill="#00207D"></path><path d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z" fill="#34A853"></path></svg>
                                Common</span></div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">IOS App Development</h3> <span className="jobHourAgo">2 Days ago</span>
                                </div>
                                <h3 className="job_nameUser"> <strong>AED 250</strong> </h3>
                              </div>
                              <span className="job_fildText">IT Jobs - IOS App Development</span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z" fill="#00207D" />
                                      <path d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z" fill="#00207D" />
                                      <path d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z" fill="#00207D" />
                                    </g>
                                    <defs>
                                      <clipPath id="clip0_1173_6616">
                                        <rect width="18" height="18" fill="white" />
                                      </clipPath>
                                    </defs>
                                  </svg>
                                  <div>
                                    AED - <span>175</span>
                                  </div>
                                </div>
                                <span className="jobFixedPrice">Fixed Price</span>

                              </div>
                              <div className="view_paragrapBox">
                                <p className="job_newDescriptio">
                                  Mollit in laborum tempor Lorem incididunt irure. Aute eu ex ad sunt.
                                  Pariatur sint culpa do ncididunt eiusmod eiusmod culpa. laborum
                                </p>
                                <a href="#!" className="viewMoreBTn">View More</a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="loadMoreButton mb-4"><a href="#!" className="loadButton">{COMMON_MODAL[selected_languageCode].LOAD_MORE}</a></div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="offcanvas offcanvas-end serviceOffcanvas" tabindex="-1" id="offcanvasRight" aria-labelledby="offcanvasRightLabel">
        <div className="offcanvas-header">
          <h5 id="offcanvasRightLabel">&nbsp;</h5>
          <button type="button" className="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body">
          <div className="job_searchoffcanvas">
            <div className="jobDetailsOffList">
              <figure className="job_offcanvasImage">
                <img src="/assets/img/softwareImg.png" alt="" />
              </figure>
              <div className="jobNameHoure"><h3 className="job_nameUser">Software Engineer</h3>
                <div className="provi_userLevel pb-0 pt-1">
                  <span><svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8"></ellipse><path d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z" fill="#00207D"></path><path d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z" fill="#34A853"></path></svg>Common</span>
                </div>
              </div>
              <h4 className="job_fildText">ABC Company</h4>
              <h4 className="job_fildText">IT Jobs - Software</h4>
              <div className="jobAed">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_1254_23240)">
                    <path d="M15.0992 0.894644L14.1092 4.76664H7.49446L6.81981 3.168C6.65852 2.69129 7.01046 2.2 7.51646 2.2H10.0391C10.1491 2.2 10.2517 2.178 10.3471 2.14129V2.74264C10.3471 3.11664 10.5965 3.41729 10.8971 3.41729C11.1977 3.41729 11.4471 3.11664 11.4471 2.74264V0.0292875C11.5058 0.0072875 11.5645 0 11.6305 0H14.3805C14.8498 0 15.2018 0.432644 15.0992 0.894644Z" fill="#00207D" />
                    <path d="M14.7121 5.86644H7.28711C6.90741 5.86644 6.59961 6.17424 6.59961 6.55394V7.37894C6.59961 7.75864 6.90741 8.06644 7.28711 8.06644H14.7121C15.0918 8.06644 15.3996 7.75864 15.3996 7.37894V6.55394C15.3996 6.17424 15.0918 5.86644 14.7121 5.86644Z" fill="#00207D" />
                    <path d="M19.8654 15.0337C19.3447 12.1884 17.0128 10.1057 15.4361 8.99837C15.2014 9.10837 14.9374 9.16709 14.6661 9.16709H7.33273C7.06137 9.16709 6.79744 9.10837 6.56273 8.99837C4.98602 10.1057 2.65403 12.1884 2.13339 15.0337C1.26075 19.8224 3.6221 22.0004 10.9994 22.0004C18.4573 22.0004 20.7381 19.8224 19.8654 15.0337Z" fill="#00207D" />
                  </g>
                  <defs>
                    <clipPath id="clip0_1254_23240">
                      <rect width="22" height="22" fill="white" />
                    </clipPath>
                  </defs>
                </svg>

                <div>AED - <span>175</span></div></div>
            </div>
            <div className="jobDetailsOffList">
              <h4 className="jobOffcanvasHead">Job description</h4>
              <p className="jobOffcanvasDesc">Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.</p>
              <ul className="jobOffcan_infoText">
                <li>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</li>
                <li>Maecenas pharetra ligula a est consequat, nec cursus nisi vestibulum.</li>
                <li>Aliquam non velit sed enim aliquam scelerisque sed sed risus.</li>
                <li>Nullam non orci eu neque tincidunt condimentum non sit amet ligula.</li>
                <li>Morbi eu augue non ex euismod tincidunt.</li>
              </ul>
            </div>
            <div className="jobDetailsOffList">
              <h4 className="jobOffcanvasHead">Documents</h4>
              <div className="jobDetailsOff_pdf">
                <a href="#!">
                  <img src="/assets/img/pdf_image.png" alt="" />
                </a>
                <a href="#!">
                  <img src="/assets/img/pdf_image.png" alt="" />
                </a>
              </div>
            </div>
            <div className="jobDetailsOffList">
              <h4 className="jobOffcanvasHead">Submit Bid</h4>
              <div className="jobDetailsOff_pdf">
                <div className="form-check">
                  <input className="form-check-input" type="radio" name="flexRadioDefault" id="flexRadioDefault1" />
                  <label className="form-check-label" for="flexRadioDefault1">
                    Hourly
                  </label>
                </div>
                <div className="form-check">
                  <input className="form-check-input" type="radio" name="flexRadioDefault" id="flexRadioDefault2" />
                  <label className="form-check-label" for="flexRadioDefault2">
                    Fix Rate
                  </label>
                </div>
              </div>
              <div className="jobAssign_flexBox">
                <div className="jobAssign_drop">
                  <div className="dropdown">
                    <button className="jobAssign_btn  dropdown-toggle" type="button" id="dropdownMenuButton1" data-bs-toggle="dropdown" aria-expanded="false">
                      Assign Job
                    </button>
                    <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton1">
                      <li><a className="dropdown-item" href="#">Action</a></li>
                      <li><a className="dropdown-item" href="#">Another action</a></li>
                      <li><a className="dropdown-item" href="#">Something else here</a></li>
                    </ul>
                  </div>
                </div>
                <a href="" className="jobAssign_chat"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_1275_5618)">
                    <path fillRule="evenodd" clipRule="evenodd" d="M8.00033 0.666992C4.92646 0.666992 3.02091 1.34658 1.91652 2.60157C0.82447 3.84254 0.666992 5.48556 0.666992 7.00033C0.666992 8.51854 0.828599 10.1042 1.60548 11.318C2.38094 12.5297 3.68635 13.2541 5.66236 13.3275L6.93366 15.0225C7.46699 15.7337 8.53366 15.7337 9.06699 15.0225L10.3383 13.3275C12.3143 13.2541 13.6197 12.5297 14.3952 11.318C15.1721 10.1042 15.3337 8.51854 15.3337 7.00033C15.3337 5.48556 15.1762 3.84254 14.0841 2.60157C12.9797 1.34658 11.0742 0.666992 8.00033 0.666992ZM2.00033 7.00033C2.00033 5.51509 2.17618 4.32478 2.91747 3.48241C3.64641 2.65407 5.07419 2.00033 8.00033 2.00033C10.9265 2.00033 12.3542 2.65407 13.0832 3.48241C13.8245 4.32478 14.0003 5.51509 14.0003 7.00033C14.0003 8.48211 13.8286 9.72983 13.2721 10.5993C12.7577 11.4032 11.8341 12.0003 10.0003 12.0003C9.79049 12.0003 9.59289 12.0991 9.46699 12.267L8.00033 14.2225L6.53366 12.267C6.40776 12.0991 6.21016 12.0003 6.00033 12.0003C4.16659 12.0003 3.24299 11.4032 2.72851 10.5993C2.17205 9.72983 2.00033 8.48211 2.00033 7.00033Z" fill="#1E1E1E" />
                  </g>
                  <defs>
                    <clipPath id="clip0_1275_5618">
                      <rect width="16" height="16" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
                  Chat</a>
              </div>
              <div className="offCan_inputBox">
                <div className="form-group">
                  <div className="position-relative">
                    <input type="text" className="form-control border-input" placeholder="Enter Price" />
                    <a href="#!" className="edit_rightIcon">
                      <svg width="14" height="15" viewBox="0 0 14 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M7.66107 1.93424L2.33123 7.57569C2.12998 7.78992 1.93523 8.21189 1.89628 8.50403L1.65608 10.6074C1.57168 11.3669 2.117 11.8863 2.87006 11.7565L4.96045 11.3994C5.25258 11.3475 5.66157 11.1332 5.86282 10.9125L11.1927 5.27107C12.1145 4.29728 12.53 3.18717 11.0953 1.83037C9.66707 0.486546 8.58292 0.960454 7.66107 1.93424V1.93424Z" stroke="#55597D" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M6.77129 2.87598C6.90739 3.74644 7.32869 4.54708 7.96905 5.15219C8.60942 5.75731 9.4326 6.13265 10.3094 6.2193M1 13.8797H13" stroke="#55597D" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  </div>
                </div>
                <div className="form-group">
                  <div className="position-relative">
                    <textarea className="form-control border-input textArea_height" placeholder="Add Note"></textarea>
                    <a href="#!" className="edit_rightIcon">
                      <svg width="14" height="15" viewBox="0 0 14 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M7.66107 1.93424L2.33123 7.57569C2.12998 7.78992 1.93523 8.21189 1.89628 8.50403L1.65608 10.6074C1.57168 11.3669 2.117 11.8863 2.87006 11.7565L4.96045 11.3994C5.25258 11.3475 5.66157 11.1332 5.86282 10.9125L11.1927 5.27107C12.1145 4.29728 12.53 3.18717 11.0953 1.83037C9.66707 0.486546 8.58292 0.960454 7.66107 1.93424V1.93424Z" stroke="#55597D" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M6.77129 2.87598C6.90739 3.74644 7.32869 4.54708 7.96905 5.15219C8.60942 5.75731 9.4326 6.13265 10.3094 6.2193M1 13.8797H13" stroke="#55597D" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                    <a href="#!" className="viewMoreBTn textArea_position">
                      <img src="/assets/img/exportSVG.png" alt="" className="me-1" />
                      Add Attachment</a>
                  </div>
                </div>
                <div className="submint_offcanvasBox">
                  <button className="submintBidBtn">Submit Bid</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default JobSearch;
