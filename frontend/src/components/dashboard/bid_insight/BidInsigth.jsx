"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";

import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import { useSelector } from "react-redux";

import moment from "moment";
import MessageIcon from "@/components/homepage/MessageIcon";
import BannerSection from "@/components/BannerSection";
import DashSidebar from "@/components/DashSidebar";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import Link from "next/link";
import { COMMON_MODAL, JOB_FILTER } from "@/utils/constant";
import JobSearchInput from "@/components/jobpost/JobSearchInput";
import useDebounce from "@/hooks/useDebounce";
import Loader from "@/components/Loader";
function BidInsigth() {
  const { request, response, loading } = useRequest();
  const { user } = useSelector((state) => state.auth);
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL
  const {
    request: requestGraph,
    response: responseGraph,
    loading: loadingGraph,
    clear: clearLineGraph,
  } = useRequest();
  const [data, setData] = useState([]);
  const [graphData, setGraphData] = useState([]);
  const queryserarch = new URLSearchParams(window.location.search);

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [totalCount, setTotalcount] = useState(0);
  const [search, setsearch] = useState(null);

  const [dateFilter, setDateFilter] = useState({
    startOfdate: moment().format("YYYY-MM-DD"),
    endOfDate: moment().format("YYYY-MM-DD"),
  });
  const [bidInsithData, setBidInsithData] = useState([]);
  const key = useRef("weekly");
  const [timeType, setTimeType] = useState("weekly");
  const [chartType, setChartType] = useState("");
  const [page, setpage] = useState(1);
  let perpage = 10;
  const [filter, setFilter] = useState({
    sort_type: "newest",
  });
  const debouncedSearchTerm = useDebounce(search, 500);

  useEffect(() => {
    if (selected_languageCode) {
      request(
        "GET",
        `${
          apis.GET_ALL_BIDINSIGHT
        }?key=${timeType}&page=${page}&limit=${perpage}&search=${
          debouncedSearchTerm ?? ""
        }&sort_type=${filter.sort_type}`
      );
    }
  }, [selected_languageCode, debouncedSearchTerm, filter.sort_type]);

  useEffect(() => {
    if (debouncedSearchTerm || debouncedSearchTerm == "") {
      setBidInsithData([]);
    }
  }, [debouncedSearchTerm]);
  useMemo(() => {
    if (response?.data) {
      setTotalcount(response?.totalCount);
      setBidInsithData((prevData) => [...prevData, ...response?.data]);
    }
  }, [response]);
  useEffect(() => {
    if (responseGraph?.data) {
      setGraphData(responseGraph?.data);
      clearLineGraph();
    }
  }, [responseGraph]);

  const filterHandleChange = (name, value) => {
    setFilter({ ...filter, [name]: value });

    setBidInsithData([]);

    setpage(1);
  };

  const handleSearch = (e) => {
    setsearch(e.target.value);

  };

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = page + 1;
    setpage(nextPage);
    request(
      "GET",
      `${apis.GET_ALL_BIDINSIGHT}?key=${timeType}&page=${nextPage}&limit=${perpage}&sort_type=${filter.sort_type}`
    );
  };

  return (
    <>
      <BannerSection
        heading="Dashboard"
        page="Dashboard"
        breadcums={[
          {
            path: "/",
            name: "Home",
          },
        ]}
      />
      <MessageIcon />
      {loading && <Loader />}
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-bgColorBox dash_mian_box">
                  <div className="searchJoFilterBox">
                    <JobSearchInput
                      handleSearch={handleSearch}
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
                  <div className="table-element">
                    <div className="table-responsive">
                      <table class="table">
                        <thead>
                          <tr>
                            <th scope="col">Project</th>
                            <th scope="col">Time To bid</th>
                            <th scope="col">Bid Rank</th>
                            <th scope="col">Winning Bid</th>
                            <th scope="col">Your Bid</th>
                            <th scope="col">Action Taken</th>
                            <th scope="col">Client Information</th>
                            <th scope="col">Chat Initiated</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bidInsithData &&
                            bidInsithData?.map((val, i) => {
                              const now = moment();
                              const duration = moment.duration(
                                now.diff(moment(val.time_to_bid))
                              );
                              const formattedDuration = `${duration.days()} days, ${duration.hours()} hours`;

                              return (
                                <tr key={i}>
                                  <td>
                                    <div className="pNames">
                                      {val?.job_title?.length > 25
                                        ? val?.job_title?.slice(0, 24) + "..."
                                        : val?.job_title}
                                      {val?.job_no}
                                    </div>
                                  </td>
                                  <td>{formattedDuration}</td>
                                  <td>
                                    #{val?.bid_rank?.rank} of{" "}
                                    {val?.bid_rank?.total_bid} bids
                                  </td>
                                  <td>
                                    {val?.status == "accept" ? "Won" : "-"}
                                  </td>
                                  <td>{val?.price}</td>
                                  <td>
                                    <div className="actionBtns">
                                      {val?.status == "accept" ? (
                                        <EnableViewButton
                                          path={`/dashboard/bid-insight/${val?.job?._id}`}
                                        />
                                      ) : (
                                        <DisableViewButton />
                                      )}

                                      <a href="#!" className="status-Btn">
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width="24"
                                          height="24"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                        >
                                          <path
                                            d="M18.652 22.4218C17.6986 22.7035 16.572 22.8335 15.2503 22.8335H8.7503C7.42863 22.8335 6.30197 22.7035 5.34863 22.4218C5.58697 19.6051 8.47947 17.3843 12.0003 17.3843C15.5211 17.3843 18.4136 19.6051 18.652 22.4218Z"
                                            stroke="currentColor"
                                            stroke-width="1.6"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                          />
                                          <path
                                            d="M15.2503 1.16699H8.75032C3.33366 1.16699 1.16699 3.33366 1.16699 8.75033V15.2503C1.16699 19.3453 2.40199 21.5878 5.34866 22.422C5.58699 19.6053 8.47949 17.3845 12.0003 17.3845C15.5212 17.3845 18.4137 19.6053 18.652 22.422C21.5987 21.5878 22.8337 19.3453 22.8337 15.2503V8.75033C22.8337 3.33366 20.667 1.16699 15.2503 1.16699ZM12.0003 14.3511C9.85532 14.3511 8.12199 12.607 8.12199 10.462C8.12199 8.31701 9.85532 6.58366 12.0003 6.58366C14.1453 6.58366 15.8787 8.31701 15.8787 10.462C15.8787 12.607 14.1453 14.3511 12.0003 14.3511Z"
                                            stroke="currentColor"
                                            stroke-width="1.6"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                          />
                                          <path
                                            d="M15.8778 10.4614C15.8778 12.6064 14.1444 14.3505 11.9994 14.3505C9.85443 14.3505 8.12109 12.6064 8.12109 10.4614C8.12109 8.31636 9.85443 6.58301 11.9994 6.58301C14.1444 6.58301 15.8778 8.31636 15.8778 10.4614Z"
                                            stroke="currentColor"
                                            stroke-width="1.6"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                          />
                                        </svg>
                                      </a>

                                      <a href="#!" className="status-Btn">
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width="24"
                                          height="24"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                        >
                                          <path
                                            d="M8.75032 22.8337H15.2503C20.667 22.8337 22.8337 20.667 22.8337 15.2503V8.75032C22.8337 3.33366 20.667 1.16699 15.2503 1.16699H8.75032C3.33366 1.16699 1.16699 3.33366 1.16699 8.75032V15.2503C1.16699 20.667 3.33366 22.8337 8.75032 22.8337Z"
                                            stroke="currentColor"
                                            stroke-width="1.6"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                          />
                                          <path
                                            d="M7.39551 11.9999L10.4613 15.0657L16.6038 8.93408"
                                            stroke="currentColor"
                                            stroke-width="1.6"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                          />
                                        </svg>
                                      </a>
                                    </div>
                                  </td>

                                  <td>
                                    <div className="c-flag">
                                      <img
                                        src={`${BACKEND_URL}/${val?.client_information?.profilePic}`}
                                      />
                                    </div>
                                    <div className="rvw-counts">
                                    
                                      {val?.client_information
                                        ?.exprience_level <= 25 ? (
                                        <>
                                          <Common />
                                          <span className="level-label">
                                            {
                                              val?.client_information
                                                ?.exprience_type
                                            }
                                          </span>
                                        </>
                                      ) : val?.client_information
                                          ?.exprience_level <= 45 ? (
                                        <>
                                          <Rare />
                                          <span className="level-label">
                                            {
                                              val?.client_information
                                                ?.exprience_type
                                            }
                                          </span>
                                        </>
                                      ) : val?.client_information
                                          ?.exprience_level <= 59 ? (
                                        <>
                                          <Epic />
                                          <span className="level-label">
                                            {
                                              val?.client_information
                                                ?.exprience_type
                                            }
                                          </span>
                                        </>
                                      ) : val?.client_information
                                          ?.exprience_level > 59 ? (
                                        <>
                                          <Legendary />
                                          <span className="level-label">
                                            {
                                              val?.client_information
                                                ?.exprience_type
                                            }
                                          </span>
                                        </>
                                      ) : (
                                        ""
                                      )}
                                      {val?.client_information?.exprience_level}{" "}
                                      level
                                    </div>
                                  </td>
                                  <td>
                                    {val?.job?.award_provider?.toString() ==
                                    user?._id.toString() ? (
                                      <EnableChatButton
                                        path={`/mychat?provider_id=${user?._id}&job_id=${val?.job?._id}`}
                                      />
                                    ) : (
                                      <DisableChatButton />
                                    )}
                                  </td>
                                </tr>
                              );
                            })}

                         
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                {totalCount > bidInsithData?.length ? (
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
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default BidInsigth;

const EnableViewButton = ({ path }) => {
  return (
    <Link href={path} className="view-Btn">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="20"
        viewBox="0 0 22 20"
        fill="none"
      >
        <path
          d="M21.0212 6.91249C18.5187 2.97999 14.857 0.71582 11.0003 0.71582C9.07199 0.71582 7.19782 1.27915 5.48616 2.32999C3.77449 3.39165 2.23616 4.94082 0.979492 6.91249C-0.103841 8.61332 -0.103841 11.3758 0.979492 13.0767C3.48199 17.02 7.14366 19.2733 11.0003 19.2733C12.9287 19.2733 14.8028 18.71 16.5145 17.6592C18.2262 16.5975 19.7645 15.0483 21.0212 13.0767C22.1045 11.3867 22.1045 8.61332 21.0212 6.91249ZM11.0003 14.3767C8.57366 14.3767 6.62366 12.4158 6.62366 9.99999C6.62366 7.58415 8.57366 5.62332 11.0003 5.62332C13.427 5.62332 15.377 7.58415 15.377 9.99999C15.377 12.4158 13.427 14.3767 11.0003 14.3767Z"
          fill="#00207D"
        />
        <path
          d="M11.0006 6.90161C9.29975 6.90161 7.91309 8.28828 7.91309 9.99994C7.91309 11.7008 9.29975 13.0874 11.0006 13.0874C12.7014 13.0874 14.0989 11.7008 14.0989 9.99994C14.0989 8.29911 12.7014 6.90161 11.0006 6.90161Z"
          fill="#00207D"
        />
      </svg>
    </Link>
  );
};

const DisableViewButton = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="20"
      viewBox="0 0 24 20"
      fill="none"
    >
      <path
        d="M15.8778 9.99992C15.8778 12.1449 14.1444 13.8782 11.9994 13.8782C9.85443 13.8782 8.12109 12.1449 8.12109 9.99992C8.12109 7.85492 9.85443 6.12158 11.9994 6.12158C14.1444 6.12158 15.8778 7.85492 15.8778 9.99992Z"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M11.9998 18.959C15.824 18.959 19.3882 16.7056 21.869 12.8056C22.844 11.2781 22.844 8.71062 21.869 7.18312C19.3882 3.28312 15.824 1.02979 11.9998 1.02979C8.17566 1.02979 4.6115 3.28312 2.13066 7.18312C1.15566 8.71062 1.15566 11.2781 2.13066 12.8056C4.6115 16.7056 8.17566 18.959 11.9998 18.959Z"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
};

const DisableChatButton = () => {
  return (
    <>
      <a href="#!" className="chat-btn disabled">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M5.66634 12.6668H5.33301C2.66634 12.6668 1.33301 12.0002 1.33301 8.66683V5.3335C1.33301 2.66683 2.66634 1.3335 5.33301 1.3335H10.6663C13.333 1.3335 14.6663 2.66683 14.6663 5.3335V8.66683C14.6663 11.3335 13.333 12.6668 10.6663 12.6668H10.333C10.1263 12.6668 9.92634 12.7668 9.79967 12.9335L8.79967 14.2668C8.35967 14.8535 7.63967 14.8535 7.19967 14.2668L6.19967 12.9335C6.09301 12.7868 5.84634 12.6668 5.66634 12.6668Z"
            stroke="white"
            stroke-width="1.2"
            stroke-miterlimit="10"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M10.6646 7.33333H10.6706"
            stroke="white"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M7.99666 7.33333H8.00265"
            stroke="white"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M5.32967 7.33333H5.33566"
            stroke="white"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        Chat
      </a>
    </>
  );
};

const EnableChatButton = ({ path }) => {
  return (
    <>
      <Link href={path} className="chat-btn">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M5.66634 12.6668H5.33301C2.66634 12.6668 1.33301 12.0002 1.33301 8.66683V5.3335C1.33301 2.66683 2.66634 1.3335 5.33301 1.3335H10.6663C13.333 1.3335 14.6663 2.66683 14.6663 5.3335V8.66683C14.6663 11.3335 13.333 12.6668 10.6663 12.6668H10.333C10.1263 12.6668 9.92634 12.7668 9.79967 12.9335L8.79967 14.2668C8.35967 14.8535 7.63967 14.8535 7.19967 14.2668L6.19967 12.9335C6.09301 12.7868 5.84634 12.6668 5.66634 12.6668Z"
            stroke="white"
            stroke-width="1.2"
            stroke-miterlimit="10"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M10.6646 7.33333H10.6706"
            stroke="white"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M7.99666 7.33333H8.00265"
            stroke="white"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M5.32967 7.33333H5.33566"
            stroke="white"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>{" "}
        Chat
      </Link>
    </>
  );
};
