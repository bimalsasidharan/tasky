"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import ChartServiceProvider from "./Chart";
import DashSidebar from "../DashSidebar";
import BannerSection from "../BannerSection";
import MessageIcon from "../homepage/MessageIcon";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import { useSelector } from "react-redux";
import DashboardJobs from "./DashboardJobs";

import moment from "moment";
import ProfileReachChart from "./ProfileReachChart";
function ProfileReach() {
  const { request, response, loading } = useRequest();
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState([]);

  const {
    request: requestGraph,
    response: responseGraph,
    loading: loadingGraph,
    clear: clearLineGraph,
  } = useRequest();
  const [graphData, setGraphData] = useState([]);

  const key = useRef("weekly");
  const [timeType, setTimeType] = useState("weekly");
  const [chartType, setChartType] = useState("line");

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [dateFilter, setDateFilter] = useState({
    startOfdate: moment().format("YYYY-MM-DD"),
    endOfDate: moment().format("YYYY-MM-DD"),
  });

  useEffect(() => {
    if (selected_languageCode) {
      request("GET", `${apis.GET_PROFILE_REACH}`);
    }
  }, [selected_languageCode]);
  useEffect(() => {
    if (selected_languageCode) {
      if (chartType == "line") {
        requestGraph(
          "GET",
          `${apis.FETCH_GRAPH_DATA}?key=${timeType}&startOfdate=${
            dateFilter?.startOfdate ?? ""
          }&endOfDate=${dateFilter?.endOfDate ?? ""}`
        );
      }
    }
  }, [
    selected_languageCode,
    timeType,
    dateFilter.startOfdate,
    dateFilter.endOfDate,
    chartType,
  ]);
  const profileData = useMemo(() => {
    if (response?.data) {
      return response?.data;
    }
  }, [response]);

  useEffect(() => {
    if (responseGraph?.data) {
      setGraphData(responseGraph?.data);
      clearLineGraph();
    }
  }, [responseGraph]);

  const hangleChangeDateFilter = (data) => {
    setDateFilter({
      startOfdate: data.start,
      endOfDate: data.end,
    });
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
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-bgColorBox dash_mian_box">
                  <div className="row">
                    <div className="col-md-6 col-lg-6 col-xl-6 col-xxl-4">
                      <div className="heading-style2">Total Earning</div>
                      <div className="white-box">
                        <div className="earn-block">
                          <div className="earn-title">
                            AED {profileData?.totalEarnings.toFixed(2)}
                          </div>
                          <div className="earn-text">
                            View the cumulative earnings from the time of
                            joining the platform.
                          </div>
                        </div>
                        <div className="earn-block mb-0">
                          <div className="earn-title">
                            AED{" "}
                            {profileData?.totalEarningsLast30Days.toFixed(2)}
                          </div>
                          <div className="earn-text">
                            View the cumulative earnings from the time of
                            joining the platform.
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-6 col-xl-6 col-xxl-4">
                      <div className="heading-style2">Job Proficiency</div>
                      <div className="white-box">
                        <div className="progress-block">
                          {profileData &&
                            Object.keys(profileData?.job_proficiendcy).map(
                              (val) => {
                                return (
                                  <>
                                    <div className="progress-title">
                                      {val === "complete_job" &&
                                        "Completed Jobs"}
                                      {val === "on_time_job" && "On-Time Jobs"}
                                      {val === "rehireCount" && "Rehire Rate"}
                                      {val === "on_budget_jobs" &&
                                        "On-Budget Jobs"}
                                    </div>

                                    {val != "on_budget_jobs" ? (
                                      <div
                                        className="progress"
                                        role="progressbar"
                                        aria-label=""
                                        aria-valuenow="86"
                                        aria-valuemin="0"
                                        aria-valuemax="100"
                                      >
                                        <>
                                          
                                          <div
                                            className="progress-bar"
                                            style={{
                                              width:
                                                profileData?.job_proficiendcy[
                                                  val
                                                ] + "%",
                                            }}
                                          ></div>
                                          <div className="p-percent">
                                            {profileData?.job_proficiendcy[val]}
                                            %
                                          </div>
                                        </>
                                      </div>
                                    ) : (
                                      <>
                                        <div className="budget_bx" name="fixed">
                                          {" "}
                                          <span>Fixed</span>
                                          {profileData?.job_proficiendcy[
                                            val
                                          ] ? (
                                            <div className="budget_track">
                                              <span>
                                                {profileData?.job_proficiendcy[
                                                  val
                                                ]["fixed"] &&
                                                  profileData?.job_proficiendcy[
                                                    val
                                                  ]["fixed"][
                                                    "total_sumOfAmount_fixed"
                                                  ]}
                                                %
                                                {profileData?.job_proficiendcy[
                                                  val
                                                ]["fixed"] &&
                                                  profileData?.job_proficiendcy[
                                                    val
                                                  ]["fixed"]["total_job"]}
                                              </span>
                                              =
                                              <span className="final-price-track">
                                                {profileData?.job_proficiendcy[
                                                  val
                                                ]["fixed"]?.average.toFixed(2)}
                                              </span>
                                            </div>
                                          ) : (
                                            ""
                                          )}
                                        </div>
                                        <div
                                          className="budget_bx"
                                          name="hourly"
                                        >
                                          <span>Hourly</span>
                                          {profileData?.job_proficiendcy[
                                            val
                                          ] ? (
                                            <>
                                              {" "}
                                              <div className="budget_track">
                                                <span>
                                                  {profileData
                                                    ?.job_proficiendcy?.[val]
                                                    ?.hourly
                                                    ? profileData
                                                        ?.job_proficiendcy?.[
                                                        val
                                                      ]?.hourly
                                                        ?.total_sumOfAmount_hourly +
                                                      "%" +
                                                      profileData
                                                        ?.job_proficiendcy?.[
                                                        val
                                                      ]?.hourly?.total_job
                                                    : ""}
                                                </span>
                                                =
                                                <span className="final-price-track">
                                                  {profileData
                                                    ?.job_proficiendcy?.[val]?.[
                                                    "hourly"
                                                  ]
                                                    ? profileData?.job_proficiendcy?.[
                                                        val
                                                      ]?.[
                                                        "hourly"
                                                      ]?.average.toFixed(2)
                                                    : ""}
                                                </span>
                                              </div>
                                            </>
                                          ) : (
                                            ""
                                          )}
                                        </div>
                                      </>
                                    )}
                                  </>
                                );
                              }
                            )}

                         
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-12 col-xl-6 col-xxl-4">
                      <div className="heading-style2">Ratings Per Skill</div>
                      <div className="white-box">
                        {profileData?.ratingPerSkills?.map((val) => {
                          return (
                            <div className="skill-block">
                              <div className="skill-title">
                                {val?.subcategory?.length
                                  ? val?.subcategory[0].content.name
                                  : ""}
                              </div>
                              <div className="skill-text">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="16"
                                  height="16"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                >
                                  <path
                                    d="M9.15523 2.34001L10.3286 4.68668C10.4886 5.01334 10.9152 5.32668 11.2752 5.38668L13.4019 5.74001C14.7619 5.96668 15.0819 6.95334 14.1019 7.92668L12.4486 9.58001C12.1686 9.86001 12.0152 10.4 12.1019 10.7867L12.5752 12.8333C12.9486 14.4533 12.0886 15.08 10.6552 14.2333L8.66189 13.0533C8.30189 12.84 7.70856 12.84 7.34189 13.0533L5.34856 14.2333C3.92189 15.08 3.05523 14.4467 3.42856 12.8333L3.90189 10.7867C3.98856 10.4 3.83523 9.86001 3.55523 9.58001L1.90189 7.92668C0.928559 6.95334 1.24189 5.96668 2.60189 5.74001L4.72856 5.38668C5.08189 5.32668 5.50856 5.01334 5.66856 4.68668L6.84189 2.34001C7.48189 1.06668 8.52189 1.06668 9.15523 2.34001Z"
                                    fill="#34A853"
                                    stroke="#34A853"
                                    stroke-width="0.6"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                  />
                                </svg>{" "}
                                {val?.avgRating.toFixed(2)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {profileData?.bar_chartData && (
                      <ProfileReachChart data={profileData?.bar_chartData} />
                    )}

                   
                    <div className="col-md-6 col-lg-6 col-xxl-4">
                      <div className="heading-style2">Earnings Per Skill</div>
                      <div className="white-box">
                        {profileData?.earningsPerSkills?.map((val) => {
                          return (
                            <div className="skill-block">
                              <div className="skill-title">
                                {val?.subcategory
                                  ? val?.subcategory.content.name
                                  : ""}
                              </div>
                              <div className="skill-text earnings-skill">
                                AED {val?.totalEarnings.toFixed(2)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-6 col-xxl-4">
                      <div className="heading-style2">Earnings Per Client</div>
                      <div className="white-box">
                        <div className="progress-block">
                          {profileData?.earningsPerClient?.map((val) => {
                            let calulate_percentage =
                              ((val?.totalEarnings - val?.totalRefunds) /
                                val?.totalAmount) *
                              100;
                            return (
                              <>
                                <div className="progress-title">
                                  {val?.clientName}
                                </div>
                                <div
                                  className="progress"
                                  role="progressbar"
                                  aria-label=""
                                  aria-valuenow="86"
                                  aria-valuemin="0"
                                  aria-valuemax="100"
                                >
                                  <div
                                    className="progress-bar"
                                    style={{ width: calulate_percentage + "%" }}
                                  ></div>
                                  <div className="p-percent">
                                    {calulate_percentage}%
                                  </div>
                                </div>
                              </>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="">
                      <div className="heading-style2">Earnings Over Time</div>
                     
                      <ChartServiceProvider
                        hangleChangeDateFilter={hangleChangeDateFilter}
                        Chartdata={data}
                        graphData={graphData}
                        setChartType={setChartType}
                        setTimeType={setTimeType}
                        ref={key}
                        timeType={timeType}
                        selected_languageCode={selected_languageCode}
                        show_cards={false}
                        show_pieChart={false}
                      />
                     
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
}

export default ProfileReach;
