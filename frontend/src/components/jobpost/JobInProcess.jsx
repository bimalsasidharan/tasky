"use client";
import React, { useState } from "react";
import BannerSection from "../BannerSection";
import { MY_PROFILE_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
import DashSidebar from "../DashSidebar";

const JobInProcess = () => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [toggleclass, settoggelclass] = useState("hide");
  return (
    <>
      <BannerSection img={"/assets/img/banner-bgImg.png"} heading={MY_PROFILE_CONTENT[selected_languageCode]?.TITLE}
        page={MY_PROFILE_CONTENT[selected_languageCode]?.TITLE} home={MY_PROFILE_CONTENT[selected_languageCode]?.HOME} />
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-bgColorBox">
                  <div className="searchJoFilterBox">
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
                  <div className="jobs_filter_details">
                    <div className="row g-3">
                      <div className="col-12">
                        <div className="newJob_card">
                          {/* Jobs In-Process 1 */}
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/job_img02.png" alt="" />
                              <span className="newJob_userName">
                                Devid Miller
                              </span>
                              <div className="provi_userLevel">
                                <span>
                                  <svg width="20" height="21" viewBox="0 0 20 21" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8" />
                                    <path
                                      d="M10.7469 4.66628C10.5618 4.48115 10.3612 5.05196 10.2841 5.3605C9.89841 8.60019 9.49731 15.0796 10.9783 15.0796C12.4593 15.0796 14.218 11.5313 14.9122 9.75723C15.0665 8.98588 15.3288 7.3506 15.1436 6.98035C14.9122 6.51754 10.9783 4.89768 10.7469 4.66628Z"
                                      fill="#34A853" />
                                    <path
                                      d="M14.9874 6.08266L14.6562 5.87724C14.0134 5.4782 13.2861 5.02609 12.5588 4.66146C11.6732 4.21623 10.9754 4 10.425 4C9.87461 4 9.17678 4.21623 8.29124 4.66146C7.56393 5.02609 6.83662 5.4782 6.19384 5.87724L5.86262 6.08266C5.58243 6.25529 5.35448 6.50087 5.20316 6.79312C5.05184 7.08536 4.98286 7.41326 5.00361 7.7417C5.10091 9.32114 5.43508 10.7345 5.99629 11.9453C6.45134 12.9243 7.05383 13.7715 7.789 14.4654C9.05196 15.6566 10.2687 15.978 10.3198 15.9917C10.3889 16.0088 10.4611 16.0088 10.5302 15.9917C10.5813 15.978 11.798 15.6566 13.061 14.4654C13.7962 13.7715 14.3987 12.9243 14.8537 11.9453C15.4149 10.7345 15.7491 9.32114 15.8464 7.7417C15.8671 7.41326 15.7982 7.08536 15.6468 6.79312C15.4955 6.50087 15.2676 6.25529 14.9874 6.08266ZM15.0002 7.68961C14.9107 9.14914 14.607 10.4504 14.0989 11.5571C13.6949 12.4348 13.1622 13.1945 12.5136 13.8147C11.9366 14.3671 11.3715 14.7062 10.999 14.8929L10.9911 14.8968C10.7307 15.0266 10.425 14.8369 10.425 14.546V5.29638C10.4251 5.23698 10.4386 5.17837 10.4647 5.12498C10.4907 5.07159 10.5286 5.02482 10.5753 4.98819C10.6221 4.95156 10.6765 4.92602 10.7346 4.91352C10.7927 4.90102 10.8528 4.90187 10.9105 4.91601C11.2598 5.00251 11.6824 5.17025 12.1784 5.41923C12.8713 5.76716 13.5819 6.20846 14.208 6.59767L14.5422 6.80407C14.6916 6.89633 14.8131 7.02745 14.8938 7.18342C14.9744 7.3394 15.0112 7.51436 15.0002 7.68961Z"
                                      fill="#00207D" />
                                  </svg>
                                  Epic
                                </span>
                              </div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">
                                    Software Engineer
                                  </h3>{" "}
                                  <span className="jobHourAgo">20 Minute</span>
                                </div>
                                <h3 className="job_nameUser">
                                  {" "}
                                  <strong>AED 250</strong>{" "}
                                </h3>
                              </div>
                              <span className="job_fildText">
                                IT Jobs - Software Engineer
                              </span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path
                                        d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z"
                                        fill="#00207D" />
                                      <path
                                        d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z"
                                        fill="#00207D" />
                                      <path
                                        d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z"
                                        fill="#00207D" />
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
                                <span className="jobFixedPrice">
                                  Fixed Price
                                </span>
                              </div>
                              <p className="job_newDescriptio">
                                Mollit in laborum tempor Lorem incididunt
                                irure. Aute eu ex ad sunt. Pariatur sint culpa
                                do ncididunt eiusmod eiusmod culpa. laborum
                              </p>
                              <div className="job_viewDetails mt-2">
                                <div className="viewJobBtn"><a href="#!" className="viewMoreBTn">View More</a></div></div>
                            </div>
                          </div>
                          {/* Jobs In-Process 2 */}
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/job_img01.png" alt="" />
                              <span className="newJob_userName">
                                Jenny Wilson
                              </span>
                              <div className="provi_userLevel">
                                <span>
                                  <svg width="20" height="21" viewBox="0 0 20 21" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8"></ellipse>
                                    <path
                                      d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                                      fill="#00207D"></path>
                                    <path
                                      d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                                      fill="#34A853"></path>
                                  </svg>
                                  Common
                                </span>
                              </div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">
                                    Graphic Design
                                  </h3>{" "}
                                  <span className="jobHourAgo">20 Minute</span>
                                </div>
                                <h3 className="job_nameUser">
                                  {" "}
                                  <strong>AED 250</strong>{" "}
                                </h3>
                              </div>
                              <span className="job_fildText">
                                IT Jobs - Graphic Design
                              </span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path
                                        d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z"
                                        fill="#00207D" />
                                      <path
                                        d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z"
                                        fill="#00207D" />
                                      <path
                                        d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z"
                                        fill="#00207D" />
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
                                <span className="jobFixedPrice">
                                  Fixed Price
                                </span>
                              </div>
                              <p className="job_newDescriptio">
                                Mollit in laborum tempor Lorem incididunt
                                irure. Aute eu ex ad sunt. Pariatur sint culpa
                                do ncididunt eiusmod eiusmod culpa. laborum
                              </p>
                              <div className="job_viewDetails jobAssign_flex">
                                <div className="job_acceptReject">
                                  <div className="jobAssign_drop">
                                    <div className="dropdown">
                                      <button className="jobAssign_btn  dropdown-toggle" type="button"
                                        id="dropdownMenuButton1" data-bs-toggle="dropdown" aria-expanded="false"
                                        onClick={() => { settoggelclass(toggleclass === "show" ? "hide" : "show"); }}>
                                        Assign Job To
                                      </button>
                                    </div>
                                  </div>
                                </div>
                                <div className="viewJobBtn">
                                  <a href="#!" className="viewMoreBTn">
                                    View More
                                  </a>
                                </div>
                              </div>
                              <div className={`assign_drop_box ${toggleclass}`}>
                                <ul className="assign_drop_item">
                                  <li>
                                    <div className="assignjob_list">
                                      <img src="/assets/img/job_list1.png" alt="" />
                                      <a href="#!" className="assignJob_name">
                                        Robert Mitchell
                                      </a>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="assignjob_list">
                                      <img src="/assets/img/job_list2.png" alt="" />
                                      <a href="#!" className="assignJob_name">
                                        Rebecca Anderson
                                      </a>
                                    </div>
                                  </li>
                                  <li>
                                    <div className="assignjob_list">
                                      <img src="/assets/img/job_list3.png" alt="" />
                                      <a href="#!" className="assignJob_name">
                                        Rachel Johnson
                                      </a>
                                    </div>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>
                          {/* Jobs Completed */}
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/team3.jpg" alt="" />
                              <span className="newJob_userName">
                                Devid Miller
                              </span>
                              <div className="provi_userLevel">
                                <span>
                                  <svg width="20" height="21" viewBox="0 0 20 21" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8" />
                                    <path
                                      d="M10.7469 4.66628C10.5618 4.48115 10.3612 5.05196 10.2841 5.3605C9.89841 8.60019 9.49731 15.0796 10.9783 15.0796C12.4593 15.0796 14.218 11.5313 14.9122 9.75723C15.0665 8.98588 15.3288 7.3506 15.1436 6.98035C14.9122 6.51754 10.9783 4.89768 10.7469 4.66628Z"
                                      fill="#34A853" />
                                    <path
                                      d="M14.9874 6.08266L14.6562 5.87724C14.0134 5.4782 13.2861 5.02609 12.5588 4.66146C11.6732 4.21623 10.9754 4 10.425 4C9.87461 4 9.17678 4.21623 8.29124 4.66146C7.56393 5.02609 6.83662 5.4782 6.19384 5.87724L5.86262 6.08266C5.58243 6.25529 5.35448 6.50087 5.20316 6.79312C5.05184 7.08536 4.98286 7.41326 5.00361 7.7417C5.10091 9.32114 5.43508 10.7345 5.99629 11.9453C6.45134 12.9243 7.05383 13.7715 7.789 14.4654C9.05196 15.6566 10.2687 15.978 10.3198 15.9917C10.3889 16.0088 10.4611 16.0088 10.5302 15.9917C10.5813 15.978 11.798 15.6566 13.061 14.4654C13.7962 13.7715 14.3987 12.9243 14.8537 11.9453C15.4149 10.7345 15.7491 9.32114 15.8464 7.7417C15.8671 7.41326 15.7982 7.08536 15.6468 6.79312C15.4955 6.50087 15.2676 6.25529 14.9874 6.08266ZM15.0002 7.68961C14.9107 9.14914 14.607 10.4504 14.0989 11.5571C13.6949 12.4348 13.1622 13.1945 12.5136 13.8147C11.9366 14.3671 11.3715 14.7062 10.999 14.8929L10.9911 14.8968C10.7307 15.0266 10.425 14.8369 10.425 14.546V5.29638C10.4251 5.23698 10.4386 5.17837 10.4647 5.12498C10.4907 5.07159 10.5286 5.02482 10.5753 4.98819C10.6221 4.95156 10.6765 4.92602 10.7346 4.91352C10.7927 4.90102 10.8528 4.90187 10.9105 4.91601C11.2598 5.00251 11.6824 5.17025 12.1784 5.41923C12.8713 5.76716 13.5819 6.20846 14.208 6.59767L14.5422 6.80407C14.6916 6.89633 14.8131 7.02745 14.8938 7.18342C14.9744 7.3394 15.0112 7.51436 15.0002 7.68961Z"
                                      fill="#00207D" />
                                  </svg>
                                  Epic
                                </span>
                              </div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">
                                    IOS App Development
                                  </h3>{" "}
                                  <span className="jobHourAgo">Today</span>
                                </div>
                                <h3 className="job_nameUser">
                                  {" "}
                                  <strong>AED 250</strong>{" "}
                                </h3>
                              </div>
                              <span className="job_fildText">
                                IT Jobs - IOS App Development
                              </span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path
                                        d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z"
                                        fill="#00207D" />
                                      <path
                                        d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z"
                                        fill="#00207D" />
                                      <path
                                        d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z"
                                        fill="#00207D" />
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
                                <span className="jobFixedPrice">
                                  Fixed Price
                                </span>
                              </div>
                              <p className="job_newDescriptio">
                                Mollit in laborum tempor Lorem incididunt irure. Aute eu ex ad sunt. Pariatur sint culpa do
                                ncididunt eiusmod eiusmod culpa. laborum
                              </p>
                              <div className="job_viewDetails mt-2">
                                <div className="viewJobBtn"><a href="#!" className="viewMoreBTn">View More</a></div></div>
                            </div>
                          </div>
                          <div className="job_whiteBox">
                            <div className="job_leftImg">
                              <img src="/assets/img/team4.jpg" alt="" />
                              <span className="newJob_userName">
                                Jenny Wilson
                              </span>
                              <div className="provi_userLevel">
                                <span>
                                  <svg width="20" height="21" viewBox="0 0 20 21" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <ellipse cx="10" cy="10.0653" rx="10" ry="10.0653" fill="#F5F6F8"></ellipse>
                                    <path
                                      d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                                      fill="#00207D"></path>
                                    <path
                                      d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                                      fill="#34A853"></path>
                                  </svg>
                                  Common
                                </span>
                              </div>
                            </div>
                            <div className="newJob_infoDlt">
                              <div className="job_resumeName">
                                <div className="jobNameHoure">
                                  <h3 className="job_nameUser">
                                    PHP Developer
                                  </h3>{" "}
                                  <span className="jobHourAgo">50 Minute</span>
                                </div>
                                <h3 className="job_nameUser">
                                  {" "}
                                  <strong>AED 250</strong>{" "}
                                </h3>
                              </div>
                              <span className="job_fildText">
                                IT Jobs - PHP Developer
                              </span>
                              <div className="jobHoure_priceDiv">
                                <div className="jobAed">
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <g clipPath="url(#clip0_1173_6616)">
                                      <path
                                        d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z"
                                        fill="#00207D" />
                                      <path
                                        d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z"
                                        fill="#00207D" />
                                      <path
                                        d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z"
                                        fill="#00207D" />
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
                                <span className="jobFixedPrice">
                                Hourly
                                </span>
                              </div>
                              <p className="job_newDescriptio">
                                Mollit in laborum tempor Lorem incididunt irure. Aute eu ex ad sunt. Pariatur sint culpa do
                                ncididunt eiusmod eiusmod culpa. laborum
                              </p>
                              <div className="job_viewDetails mt-2">
                                <div className="viewJobBtn"><a href="#!" className="viewMoreBTn">View More</a></div></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="loadMoreButton mb-4">
                        <a href="#!" className="loadButton">
                          Load More
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default JobInProcess;