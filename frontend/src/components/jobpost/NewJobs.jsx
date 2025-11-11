"use client";
import React, { useEffect, useMemo, useState } from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import {
  JOB_CONTENT,
  MY_PROFILE_CONTENT,
  JOB_DETAILS_CONTENT,
  JOB_FILTER,
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
  INPUT_EDIT_JOB_POST,
  JOB_POST_INPUT_SELECT_LABLE,
} from "@/utils/constant";
import { useSelector } from "react-redux";
import { DecodeToken, formatTimeAgo } from "@/utils/helper";
import Cookies from "js-cookie";
import Footer from "../Footer";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import JobFilter from "./JobFilter";
import Loader from "../Loader";
import NoRecordFound from "../NoRecordFound";
import JobDrawer from "./JobDrawer";
import { redirect, usePathname } from "next/navigation";
import JobMediaDisplay from "./JobMediaDisplay";
import CommanModal from "../Modals/CommanModal";
import { set } from "react-hook-form";
import toast from "react-hot-toast";
import MessageIcon from "../homepage/MessageIcon";
import { selectClasses } from "@mui/material";
import JobinProcessCards from "./jobCards/JobinProcessCards";
import JobinProcessCardsProvider from "./jobCards/JobinProcessCardsProvider";
import JobSearchInput from "./JobSearchInput";
import useDebounce from "@/hooks/useDebounce";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import { Spinner } from "react-bootstrap";
const NewJobs = () => {
  const pathname = usePathname();
  const queryserarch = new URLSearchParams(window.location.search);
  const [modalShow, setModalShow] = useState(false);
  const [drawerShow, setdrawerShow] = useState(false);
  const {
    request: requestbid,
    response: responsebid,
    loading: loadingbid,
  } = useRequest();
  const { socket } = useSelector((state) => state.auth);
  const token = Cookies.get("token");
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  let role = DecodeToken(token)?.role;
  const [show, setShow] = useState(null);
  const [type, setType] = useState("");
  const [job_id, setJob_id] = useState("");
  const [filter, setFilter] = useState({
    date: null,
    category_id: "",
    subcategory_id: "",
    expierence_type: "",
    type: queryserarch.get("job_quote") || "Hourly",
    sort_type: "newest",
  });
  const [data, setData] = useState([]);
  const [totalCount, setTotalcount] = useState(0);
  const [start_price, setStart_price] = useState(null);
  const [search, setsearch] = useState(queryserarch.get("title") || null);
  const [end_price, setEnd_price] = useState(null);
  let itemPerpage = 8;
  const [currentPage, setCurrentPage] = useState(1);
  const { request, response, loading, clear } = useRequest();
  const {
    request: requestaccept,
    response: responseaccept,
    loading: loadingaccept,
  } = useRequest();
  const {
    request: requestreject,
    response: responsereject,
    loading: loadingreject,
  } = useRequest();
  const debouncedSearchTerm = useDebounce(search, 500);
  useEffect(() => {
    if (selected_languageCode) {
    
      request(
        "GET",
        `${
          apis.GET_JOB_FOR_PROVIDER
        }?limit=${itemPerpage}&page=${currentPage}&language=${selected_languageCode}&category_id=${
          filter.category_id
        }&subcategory_id=${filter.subcategory_id}&date=${
          filter.date
        }&start_price=${start_price}&end_price=${end_price}&price_type=${
          filter.type
        }&expierence_type=${filter.expierence_type}&sort_type=${
          filter.sort_type
        }&job_type=${
          pathname.includes("new-jobs")
            ? "new_job"
            : pathname.includes("bid-submitted")
            ? "bid_submitted"
            : pathname.includes("job-in-process")
            ? "in_process"
            : pathname.includes("job-completed")
            ? "completed"
            : pathname.includes("job-cancelled")
            ? "cancelled"
            : ""
        }&search=${debouncedSearchTerm ?? ""}`
      );
    }
  }, [
    filter.category_id,
    filter.subcategory_id,
    filter.date,
    start_price,
    filter.expierence_type,
    filter.type,
    filter.sort_type,
    debouncedSearchTerm,
  ]);

  const clearfilter = () => {
    if (
      filter.date ||
      filter.category_id ||
      filter.subcategory_id ||
      filter.expierence_type ||
      (end_price != undefined &&
        start_price != undefined &&
        end_price != null &&
        start_price != null &&
        start_price != "" &&
        end_price != "")
    ) {
      setFilter({
        date: "",
        category_id: "",
        subcategory_id: "",
        expierence_type: "",
        type: filter.type,
        sort_type: "newest",
      });
      setData([]);
      setEnd_price("");
      setStart_price("");
    }
    setsearch("");

 
  };

  useMemo(() => {
    if (selected_languageCode) {
      if (data.length) {

        setCurrentPage(1);
        setFilter({
          date: "",
          category_id: "",
          subcategory_id: "",
          start_price: "",
          end_price: "",
          type: filter.type,
          sort_type: filter.sort_type,
        });
        request(
          "GET",
          `${
            apis.GET_JOB_FOR_PROVIDER
          }?limit=${itemPerpage}&page=${1}&language=${selected_languageCode}&category_id=${
            filter.category_id
          }&subcategory_id=${filter.subcategory_id}&date=${
            filter.date
          }&start_price=${start_price}&end_price=${end_price}&price_type=${
            filter.type
          }&sort_type=${filter.sort_type}&job_type=${
            pathname.includes("new-jobs")
              ? "new_job"
              : pathname.includes("bid-submitted")
              ? "bid_submitted"
              : pathname.includes("job-in-process")
              ? "in_process"
              : pathname.includes("job-completed")
              ? "completed"
              : pathname.includes("job-cancelled")
              ? "cancelled"
              : ""
          }&search=${search}`
        );
      } else {
        setData([]);
      }
    }
  }, [selected_languageCode]);

  useMemo(() => {
    if (response) {
      if (response.status == true) {
        clear();
        setTotalcount(response?.totalCount);
        setData((pre) => [...pre, ...response.data]);
      } else {
        clear();
        redirect("/my-jobs/submitted-jobs");
      }
    }
  }, [response]);

  useEffect(() => {
    if (debouncedSearchTerm || debouncedSearchTerm == "") {
      setData([]);
    }
  }, [debouncedSearchTerm]);

  const filterHandleChange = (name, value) => {
    setFilter({ ...filter, [name]: value });
    if (name == "category_id") {
      setFilter({
        ...filter,
        [name]: value,
        subcategory_id: "",
      });
    }
    if (name != "type") {
      setData([]);
    }
    if (name == "type") {
      setCurrentPage(1);
    }
  };

  const anotherFilterValueclear = (name, value) => {
    setFilter({ ...filter, [name]: value });
  };

  const filterPriceHandleChange = (start_price, end_price) => {
    setStart_price(start_price);
    setEnd_price(end_price);

    setData([]);
  };

  const handleSearch = (e) => {
    setsearch(e.target.value);

  };

  const debounce = (e, delay) => {
    let timeout = null;
    if (timeout) clearTimeout(timeout);

    timeout = setTimeout(() => {
      setData([]);
      request(
        "GET",
        `${
          apis.GET_JOB_FOR_PROVIDER
        }?limit=${itemPerpage}&page=${currentPage}&language=${selected_languageCode}&category_id=${
          filter.category_id
        }&subcategory_id=${filter.subcategory_id}&date=${
          filter.date
        }&start_price=${start_price}&end_price=${end_price}&price_type=${
          filter.type
        }&sort_type=${filter.sort_type}&job_type=${
          pathname.includes("new-jobs")
            ? "new_job"
            : pathname.includes("bid-submitted")
            ? "bid_submitted"
            : pathname.includes("job-in-process")
            ? "in_process"
            : pathname.includes("job-completed")
            ? "completed"
            : pathname.includes("job-cancelled")
            ? "cancelled"
            : ""
        }&search=${e.target.value}`
      );
    }, delay);
  };

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    request(
      "GET",
      `${
        apis.GET_JOB_FOR_PROVIDER
      }?limit=${itemPerpage}&page=${nextPage}&language=${selected_languageCode}&category_id=${
        filter.category_id
      }&subcategory_id=${filter.subcategory_id}&date=${
        filter.date
      }&start_price=${start_price}&end_price=${end_price}&price_type=${
        filter.type
      }&sort_type=${filter.sort_type}&job_type=${
        pathname.includes("new-jobs")
          ? "new_job"
          : pathname.includes("bid-submitted")
          ? "bid_submitted"
          : pathname.includes("job-in-process")
          ? "in_process"
          : pathname.includes("job-completed")
          ? "completed"
          : pathname.includes("job-cancelled")
          ? "cancelled"
          : ""
      }&search=${search}`
    );
  };

  useEffect(() => {
    if (responsereject) {
      if (responsereject.status) {
        setModalShow(false);
        let filtedata = data.filter((it) => {
          if (it._id?.toString() != responsereject?.id.toString()) {
            return it;
          }
        });
        setData(filtedata);
        setTotalcount(totalCount - 1);
       
      }
    }
  }, [responsereject]);

  useEffect(() => {
    if (responsebid) {
      if (responsebid.status == true) {
        toast.success(responsebid.message);
        socket.emit("notification-send", { userid: responsebid?.userid });

        setdrawerShow(false);
        if (responsebid.type != "edit") {
          let filtedata = data.filter((it) => {
            if (it._id != responsebid.id) {
              return it;
            }
          });
          setData(filtedata);
          setTotalcount(totalCount - 1);
        }

        if (type == "edit") {
          setData([]);
          request(
            "GET",
            `${
              apis.GET_JOB_FOR_PROVIDER
            }?limit=${itemPerpage}&page=${1}&language=${selected_languageCode}&category_id=${
              filter.category_id
            }&subcategory_id=${filter.subcategory_id}&date=${
              filter.date
            }&start_price=${start_price}&end_price=${end_price}&price_type=${
              filter.type
            }&sort_type=${filter.sort_type}&job_type=${
              pathname.includes("new-jobs")
                ? "new_job"
                : pathname.includes("bid-submitted")
                ? "bid_submitted"
                : ""
            }&search=${search}`
          );
        }
      } else {
        toast.error(responsebid.message);
      }
    }
  }, [responsebid]);

  return (
    <>
      <BannerSection
        img={"/assets/img/banner-bgImg.png"}
        heading={
          pathname.includes("new-jobs")
            ? JOB_CONTENT[selected_languageCode]?.NEW_JOBS
            : pathname.includes("bid-submitted")
            ? JOB_CONTENT[selected_languageCode]?.BID_SUBMITTED
            : pathname.includes("job-in-process")
            ? JOB_CONTENT[selected_languageCode]?.JOBS_POSTED
            : pathname.includes("job-completed")
            ? JOB_CONTENT[selected_languageCode]?.JOBS_COMPLETED
            : pathname.includes("job-cancelled")
            ? JOB_CONTENT[selected_languageCode]?.JOBS_CANCLED
            : ""
        }
        page={
          pathname.includes("new-jobs")
            ? JOB_CONTENT[selected_languageCode]?.NEW_JOBS
            : pathname.includes("bid-submitted")
            ? JOB_CONTENT[selected_languageCode]?.BID_SUBMITTED
            : pathname.includes("job-in-process")
            ? JOB_CONTENT[selected_languageCode]?.JOBS_POSTED
            : pathname.includes("job-completed")
            ? JOB_CONTENT[selected_languageCode]?.JOBS_COMPLETED
            : pathname.includes("job-cancelled")
            ? JOB_CONTENT[selected_languageCode]?.JOBS_CANCLED
            : ""
        }
        breadcums={[
          {
            path: "/dashboard",
            name: MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD,
          },
        ]}
      />
      <MessageIcon />
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-bgColorBox">
                  <div className="searchJoFilterBox">
                    <JobSearchInput
                      handleSearch={handleSearch}
                      debounce={debounce}
                      search={search}
                    />
                    <div className="sorting-box">
                      <label className="form-label">
                        {JOB_FILTER[selected_languageCode].SORT}:
                      </label>
                      <div className="form-group mb-0">
                        <select
                          onChange={(e) => {
                            filterHandleChange("sort_type", e.target.value);
                          }}
                          className="form-select"
                        >
                          <option value="newest">
                            {JOB_FILTER[selected_languageCode].NEWEST}
                          </option>
                          <option value="oldest">
                            {JOB_FILTER[selected_languageCode].OLDEST}
                          </option>
                          <option value="high">
                            {JOB_FILTER[selected_languageCode].HIGH_TO_LOW}
                          </option>
                          <option selected="" value={"low"}>
                            {JOB_FILTER[selected_languageCode].LOW_TO_HIGH}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="jobs_filter_details">
                    <div className="row g-3">
                      <JobFilter
                        filterPriceHandleChange={filterPriceHandleChange}
                        request={request}
                        filterHandleChange={filterHandleChange}
                        selected_languageCode={selected_languageCode}
                        clearfilter={clearfilter}
                        filterValue={filter}
                        anotherFilterValueclear={anotherFilterValueclear}
                      />
                      <div className="col-xl-8">
                        <div className="newJob_card" style={{ height: "100%" }}>
                          {loading ? (
                            <div
                              style={{
                                height: "30%",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                            >
                              <Spinner
                                as="span"
                                animation="grow"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                              />
                            </div>
                          ) : pathname.includes("new-jobs") ? (
                            data.length ? (
                              data.map((val, idx) => {
                                return (
                                  <div className="job_whiteBox" key={idx}>
                                    <div className="job_leftImg">
                                      <img
                                        src={
                                          val?.user?.length &&
                                          val?.user[0]?.profilePic
                                            ? ` ${BASEURL}/${val?.user[0]?.profilePic}`
                                            : "/assets/img/userdummy.png"
                                        }
                                        alt=""
                                      />
                                      <span className="newJob_userName">
                                        {/* Floyd Miles */}

                                        {val?.user?.length &&
                                          val?.user[0]?.firstName +
                                            " " +
                                            val?.user[0]?.lastName}
                                      </span>
                                      <div className="provi_userLevel">
                                        {val?.user[0]?.exprience_type ===
                                        "Common" ? (
                                          <span>
                                            <Common />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .COMMON
                                            }
                                          </span>
                                        ) : val?.user[0]?.exprience_type ===
                                          "Rare" ? (
                                          <span>
                                            <Rare />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .RARE
                                            }
                                          </span>
                                        ) : val?.user[0]?.exprience_type ===
                                          "Epic" ? (
                                          <span>
                                            <Epic />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .EPIC
                                            }
                                          </span>
                                        ) : val?.user[0]?.exprience_type ===
                                          "Legendary" ? (
                                          <span>
                                            <Legendary />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .LEGENDARY
                                            }
                                          </span>
                                        ) : (
                                          " "
                                        )}
                                     
                                      </div>
                                    </div>
                                    <div className="newJob_infoDlt">
                                      <div className="job_resumeName">
                                        <h3 className="job_nameUser">
                                          {val?.title} ({val?.job_id})
                                        </h3>
                                        <div className="job_resumeFlex">
                                        

                                          <JobMediaDisplay
                                            data={val?.media_name?.map(
                                              (it, i) => {
                                                return {
                                                  name: it,
                                                  downloadLink: val
                                                    .downloadLinks?.length
                                                    ? val.downloadLinks[i]
                                                    : "",
                                                };
                                              }
                                            )}
                                            name_display={false}
                                          />
                                        </div>
                                      </div>
                                      <span className="job_fildText">
                                        {val?.content?.map((inner, i) => {
                                          return (
                                            <span>
                                              {val?.categoryContent.length
                                                ? val?.categoryContent[i].name +
                                                  "/" +
                                                  inner.name
                                                : JOB_CONTENT[
                                                    selected_languageCode
                                                  ].JOB_OTHER}
                                            </span>
                                          );
                                        })}
                                      </span>
                                      <div className="jobHoure_priceDiv">
                                        <div className="jobAed">
                                          <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 18 18"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                          >
                                            <g clipPath="url(#clip0_1173_6616)">
                                              <path
                                                d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z"
                                                fill="#00207D"
                                              />
                                              <path
                                                d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z"
                                                fill="#00207D"
                                              />
                                              <path
                                                d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z"
                                                fill="#00207D"
                                              />
                                            </g>
                                            <defs>
                                              <clipPath id="clip0_1173_6616">
                                                <rect
                                                  width="18"
                                                  height="18"
                                                  fill="white"
                                                />
                                              </clipPath>
                                            </defs>
                                          </svg>
                                          <div>
                                            {
                                              COMMON_MODAL[
                                                selected_languageCode
                                              ].AED
                                            }{" "}
                                            -{" "}
                                            <span>
                                              {val?.budget.toFixed(2)}
                                            </span>
                                          </div>
                                        </div>
                                        <span className="jobFixedPrice">
                                          {/* {val.job_quote + " " + "Price"} */}
                                          {val.job_quote[
                                            selected_languageCode
                                          ] +
                                            " " +
                                            JOB_POST_INPUT_LABLE[
                                              selected_languageCode
                                            ].PRICE}
                                        </span>
                                        <span className="jobHourAgo">
                                          {/* 18 Hour ago */}
                                          {formatTimeAgo(val?.createdAt, "en")}
                                        </span>
                                      </div>
                                      <p className="job_newDescriptio">
                                        {/* Mollit in laborum tempor Lorem incididunt
                                      irure. Aute eu ex ad sunt. Pariatur sint
                                      culpa do ncididunt eiusmod eiusmod culpa.
                                      laborum */}
                                        {val?.description?.length > 250
                                          ? show == idx
                                            ? val?.description
                                            : val?.description?.slice(0, 250) +
                                              "..."
                                          : val?.description}

                                        {val?.description?.length > 250 ? (
                                          show != idx ? (
                                            <a
                                              style={{
                                                color:
                                                  "var(--theme-primary-green-color)",
                                                cursor: "pointer",
                                              }}
                                              onClick={(e) => {
                                                e.preventDefault();

                                                setShow(idx);
                                              }}
                                            >
                                              {
                                                JOB_DETAILS_CONTENT[
                                                  selected_languageCode
                                                ].SHOW_MORE
                                              }
                                            </a>
                                          ) : (
                                            <a
                                              style={{
                                                color:
                                                  "var(--theme-primary-green-color)",
                                                cursor: "pointer",
                                              }}
                                              onClick={(e) => {
                                                e.preventDefault();

                                                setShow(null);
                                              }}
                                            >
                                              {" "}
                                              {
                                                JOB_DETAILS_CONTENT[
                                                  selected_languageCode
                                                ].LESS
                                              }
                                            </a>
                                          )
                                        ) : null}
                                      </p>
                                      <div className="job_viewDetails">
                                        <div className="job_acceptReject">
                                          <button
                                            type="button"
                                            className="job_acceptBTn"
                                            data-bs-toggle="offcanvas"
                                            data-bs-target="#offcanvasRight"
                                            aria-controls="offcanvasRight"
                                            onClick={() => {
                                              setType("accept");
                                              setdrawerShow(true);
                                              setJob_id(val?._id);
                                            }}
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].ACCEPT_BUTTON
                                            }
                                          </button>
                                          <button
                                            type="button"
                                            className="job_rejectBTn"
                                            onClick={() =>
                                              setModalShow({
                                                status: "reject",
                                                id: val._id,
                                              })
                                            }
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].REJECT_BUTTON
                                            }
                                          </button>
                                        </div>
                                        <div className="viewJobBtn">
                                          <a
                                            href=""
                                            onClick={(e) => {
                                              e.preventDefault();
                                              setType("view");
                                              setdrawerShow(true);
                                              setJob_id(val._id);
                                            }}
                                            className="viewMoreBTn"
                                            data-bs-toggle="offcanvas"
                                            data-bs-target="#offcanvasRight"
                                            aria-controls="offcanvasRight"
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].VIEW_MORE_BUTTON
                                            }
                                          </a>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <NoRecordFound />
                            )
                          ) : pathname.includes("bid-submitted") ? (
                            data.length ? (
                              data.map((val, idx) => {
                                return (
                                  <div className="job_whiteBox">
                                    <div className="job_leftImg">
                                      <img
                                        src={
                                          val?.user?.length &&
                                          val?.user[0]?.profilePic
                                            ? ` ${BASEURL}/${val?.user[0]?.profilePic}`
                                            : "/assets/img/userdummy.png"
                                        }
                                        alt=""
                                      />
                                      <span className="newJob_userName">
                                        {val?.user?.length &&
                                          val?.user[0]?.firstName +
                                            " " +
                                            val?.user[0]?.lastName}
                                      </span>
                                      <div className="provi_userLevel">
                                        {val?.user[0]?.exprience_type ===
                                        "Common" ? (
                                          <span>
                                            <Common />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .COMMON
                                            }
                                          </span>
                                        ) : val?.user[0]?.exprience_type ===
                                          "Rare" ? (
                                          <span>
                                            <Rare />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .RARE
                                            }
                                          </span>
                                        ) : val?.user[0]?.exprience_type ===
                                          "Epic" ? (
                                          <span>
                                            <Epic />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .EPIC
                                            }
                                          </span>
                                        ) : val?.user[0]?.exprience_type ===
                                          "Legendary" ? (
                                          <span>
                                            <Legendary />
                                            {
                                              JOB_FILTER[selected_languageCode]
                                                .LEGENDARY
                                            }
                                          </span>
                                        ) : (
                                          " "
                                        )}
                                       
                                      </div>
                                    </div>
                                    <div className="newJob_infoDlt">
                                      <div className="job_resumeName">
                                        <h3 className="job_nameUser">
                                          {val?.title} ({val?.job_id})
                                        </h3>
                                        <h3 className="job_nameUser">
                                          {" "}
                                          <strong>
                                            {
                                              COMMON_MODAL[
                                                selected_languageCode
                                              ].AED
                                            }{" "}
                                         
                                            {val?.bids.length
                                              ? val?.bids[0]?.milestone?.length
                                                ? 
                                                  // val?.bids[0]?.milestone[0]
                                                  //   .amount
                                                  val?.bids[0]?.milestone.reduce(
                                                    (sum, milestone) => sum + Number(milestone.amount),
                                                    0
                                                  )
                                                : val?.bids[0]?.price
                                              : ""}
                                          </strong>{" "}
                                          {val.job_quote["en"] === "Hourly" && val?.bids[0]?.milestone?.length
                                            ? `| ${val?.bids[0]?.milestone.reduce((acum, item) => acum + (item?.duration || 0), 0)} ${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS ?? ''}`
                                            : (val?.bids[0]?.duration
                                                ? `| ${val?.bids[0]?.duration} ${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS ?? ''}`
                                                : ''
                                              )
                                          }
                                        </h3>
                                      </div>
                                      <span className="job_fildText">
                                        {val?.content?.map((inner, i) => {
                                          return (
                                            <span>
                                              {val?.categoryContent.length
                                                ? val?.categoryContent[i].name +
                                                  "/" +
                                                  inner.name
                                                : JOB_CONTENT[
                                                    selected_languageCode
                                                  ].JOB_OTHER}
                                            </span>
                                          );
                                        })}
                                      </span>
                                      <div className="jobHoure_priceDiv">
                                        <div className="jobAed">
                                          <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 18 18"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                          >
                                            <g clipPath="url(#clip0_1173_6616)">
                                              <path
                                                d="M12.3542 0.731981L11.5442 3.89998H6.13218L5.5802 2.592C5.44824 2.20196 5.73618 1.8 6.15018 1.8H8.21416C8.30416 1.8 8.38814 1.782 8.46616 1.75196V2.24398C8.46616 2.54998 8.67018 2.79596 8.91616 2.79596C9.16214 2.79596 9.36616 2.54998 9.36616 2.24398V0.0239625C9.4142 0.0059625 9.46218 0 9.51618 0H11.7662C12.1502 0 12.4382 0.353981 12.3542 0.731981Z"
                                                fill="#00207D"
                                              />
                                              <path
                                                d="M12.0379 4.7998H5.96289C5.65223 4.7998 5.40039 5.05164 5.40039 5.3623V6.0373C5.40039 6.34796 5.65223 6.5998 5.96289 6.5998H12.0379C12.3486 6.5998 12.6004 6.34796 12.6004 6.0373V5.3623C12.6004 5.05164 12.3486 4.7998 12.0379 4.7998Z"
                                                fill="#00207D"
                                              />
                                              <path
                                                d="M16.2536 12.3003C15.8276 9.9723 13.9196 8.26832 12.6296 7.3623C12.4376 7.4523 12.2216 7.50034 11.9996 7.50034H5.99959C5.77757 7.50034 5.56163 7.4523 5.3696 7.3623C4.07956 8.26832 2.17157 9.9723 1.74559 12.3003C1.03161 16.2183 2.96362 18.0003 8.99956 18.0003C15.1015 18.0003 16.9676 16.2183 16.2536 12.3003Z"
                                                fill="#00207D"
                                              />
                                            </g>
                                            <defs>
                                              <clipPath id="clip0_1173_6616">
                                                <rect
                                                  width="18"
                                                  height="18"
                                                  fill="white"
                                                />
                                              </clipPath>
                                            </defs>
                                          </svg>
                                          <div>
                                            {
                                              COMMON_MODAL[
                                                selected_languageCode
                                              ].AED
                                            }{" "}
                                            - <span>{val?.budget}</span>
                                          </div>
                                        </div>
                                        <span className="jobFixedPrice">
                                       
                                          {val.job_quote[
                                            selected_languageCode
                                          ] +
                                            " " +
                                            JOB_POST_INPUT_LABLE[
                                              selected_languageCode
                                            ].PRICE}
                                        </span>
                                        <span className="jobHourAgo">
                                          {/* 18 Hour ago */}
                                          {formatTimeAgo(
                                            val?.createdAt,
                                            selected_languageCode
                                          )}
                                        </span>
                                      </div>
                                      <p className="job_newDescriptio">
                                        {val?.description?.length > 250
                                          ? show == idx
                                            ? val?.description
                                            : val?.description?.slice(0, 250) +
                                              "..."
                                          : val?.description}

                                        {val?.description?.length > 250 ? (
                                          show != idx ? (
                                            <a
                                              style={{
                                                color:
                                                  "var(--theme-primary-green-color)",
                                                cursor: "pointer",
                                              }}
                                              onClick={(e) => {
                                                e.preventDefault();

                                                setShow(idx);
                                              }}
                                            >
                                              {
                                                JOB_DETAILS_CONTENT[
                                                  selected_languageCode
                                                ].SHOW_MORE
                                              }
                                            </a>
                                          ) : (
                                            <a
                                              style={{
                                                color:
                                                  "var(--theme-primary-green-color)",
                                                cursor: "pointer",
                                              }}
                                              onClick={(e) => {
                                                e.preventDefault();

                                                setShow(null);
                                              }}
                                            >
                                              {" "}
                                              {
                                                JOB_DETAILS_CONTENT[
                                                  selected_languageCode
                                                ].LESS
                                              }
                                            </a>
                                          )
                                        ) : null}
                                      </p>
                                      <div className="job_viewDetails reject_cls">
                                        {val?.bids[0].status == "reject" ? (
                                          <span className="table_cancelled">
                                            {" "}
                                            {
                                              INPUT_EDIT_JOB_POST[
                                                selected_languageCode
                                              ]["REJECT"]
                                            }
                                          </span>
                                        ) : (
                                          ""
                                        )}

                                        <div className="viewJobBtn">
                                          {val?.bids?.length && (
                                            <p className="total_price_text">
                                              <span>
                                              Total Price: {COMMON_MODAL[selected_languageCode].AED} {"- "}
                                              </span>
                                              
                                              {val?.bids[0]?.milestone?.length
                                            ? 
                                            // val?.bids[0]?.milestone.reduce(
                                            //     (acum, item) =>
                                            //       acum + ((item?.duration ? item.duration * (item?.amount || 0) : 0)),
                                            //     0
                                            //   )
                                            val?.bids[0]?.milestone.reduce(
                                              (acum, item) => 
                                                acum + (
                                                  item?.duration 
                                                    ? (item?.duration * (item?.amount || 0)) 
                                                    : (item?.amount || 0)
                                                ),
                                              0
                                            )
                                          
                                            : (val?.bids?.[0]?.duration
                                                ? val.bids?.[0].duration * (val?.bids[0]?.price || 0)
                                                : (val?.bids?.[0]?.price || 0))}
                                            </p>
                                          )}
                                          <a
                                            href=""
                                            className="viewMoreBTn"
                                            data-bs-toggle="offcanvas"
                                            data-bs-target="#offcanvasRight"
                                            aria-controls="offcanvasRight"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              setdrawerShow(true);
                                              setType("edit");
                                              setJob_id(val?._id);
                                            }}
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].EDIT_BUTTON
                                            }
                                          </a>
                                          <a
                                            href="#!"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              setType("view");
                                              setJob_id(val._id);
                                              setdrawerShow(true);
                                            }}
                                            className="viewMoreBTn"
                                            data-bs-toggle="offcanvas"
                                            data-bs-target="#offcanvasRight"
                                            aria-controls="offcanvasRight"
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].VIEW_MORE_BUTTON
                                            }
                                          </a>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <NoRecordFound />
                            )
                          ) : pathname.includes("job-in-process") ? (
                            data?.length ? (
                              data?.map((it, idx) => {
                                return (
                                  <JobinProcessCardsProvider
                                    data={it}
                                    idx={idx}
                                    selected_languageCode={
                                      selected_languageCode
                                    }
                                    viewMoreHandler={(e) => {
                                      e.preventDefault();

                                      setType("view-in-process");
                                      setdrawerShow(true);
                                      setJob_id(it?._id);
                                    }}
                                    filter={filter}
                                  />
                                );
                              })
                            ) : (
                              <NoRecordFound />
                            )
                          ) : pathname.includes("job-completed") ? (
                            data?.length ? (
                              data?.map((it, idx) => {
                                return (
                                  <JobinProcessCardsProvider
                                    data={it}
                                    idx={idx}
                                    selected_languageCode={
                                      selected_languageCode
                                    }
                                    viewMoreHandler={(e) => {
                                      e.preventDefault();
                                      setType("view-in-process");
                                      setdrawerShow(true);
                                      setJob_id(it._id);
                                    }}
                                  />
                                );
                              })
                            ) : (
                              <NoRecordFound />
                            )
                          ) : pathname.includes("job-cancelled") ? (
                            data?.length ? (
                              data?.map((it, idx) => {
                                return (
                                  <JobinProcessCardsProvider
                                    data={it}
                                    idx={idx}
                                    selected_languageCode={
                                      selected_languageCode
                                    }
                                    viewMoreHandler={(e) => {
                                      e.preventDefault();
                                      setType("cancelled");
                                      setdrawerShow(true);
                                      setJob_id(it._id);
                                    }}
                                    job_view_type={"job-cancelled"}
                                  />
                                );
                              })
                            ) : (
                              <NoRecordFound />
                            )
                          ) : (
                            ""
                          )}
                        </div>
                      </div>
                    </div>
                    {totalCount > data.length ? (
                      <div
                        className="loadMoreButton mb-0"
                        style={{ cursor: "pointer" }}
                      >
                        <a className="loadButton" onClick={loadMore}>
                          {COMMON_MODAL[selected_languageCode].LOAD_MORE}
                        </a>
                      </div>
                    ) : (
                      ""
                    )}
                    <div className="jobs_whiteBox"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {modalShow && (
        <CommanModal
          type={"reject-job"}
          show={modalShow}
          request={requestreject}
          apiType="POST"
          api={apis.REJECT_JOB}
          data={modalShow}
          loading={loadingreject}
      
          onHide={() => setModalShow(false)}
        />
      )}
      {drawerShow && (
        <JobDrawer
          selected_languageCode={selected_languageCode}
          job_id={job_id}
          blankJob_id={() => {
            setJob_id("");
          }}
          type={type}
          requestbid={requestbid}
          loading={loadingbid}
          drawerShow={drawerShow}
          handleClose={() => {
            setdrawerShow(false);
          }}
        />
      )}
    </>
  );
};

export default NewJobs;
