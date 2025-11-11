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
function Dashboard() {
  const { request, response, loading } = useRequest();
  const { user } = useSelector((state) => state.auth);

  const {
    request: requestGraph,
    response: responseGraph,
    loading: loadingGraph,
    clear: clearLineGraph,
  } = useRequest();
  const [data, setData] = useState([]);
  const [graphData, setGraphData] = useState([]);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [dateFilter, setDateFilter] = useState({
    startOfdate: moment().format("YYYY-MM-DD"),
    endOfDate: moment().format("YYYY-MM-DD"),
  });
  const key = useRef("weekly");
  const [timeType, setTimeType] = useState("weekly");
  const [chartType, setChartType] = useState("");

  useEffect(() => {
    if (selected_languageCode) {
      if (chartType == "pie") {
        request(
          "GET",
          `${apis.FETCH_DASHBOARD_DATA}?key=${timeType}&startOfdate=${
            dateFilter?.startOfdate ?? ""
          }&endOfDate=${dateFilter?.endOfDate ?? ""}`
        );
      } else if (chartType == "line") {
        requestGraph(
          "GET",
          `${apis.FETCH_GRAPH_DATA}?key=${timeType}&startOfdate=${
            dateFilter?.startOfdate ?? ""
          }&endOfDate=${dateFilter?.endOfDate ?? ""}`
        );
      } else {
        request(
          "GET",
          `${apis.FETCH_DASHBOARD_DATA}?key=${timeType}&startOfdate=${
            dateFilter?.startOfdate ?? ""
          }&endOfDate=${dateFilter?.endOfDate ?? ""}`
        );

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

 

  useEffect(() => {
    if (response?.data) {
      setData(response?.data);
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
                  <div>
                    <div>
                      <ChartServiceProvider
                        hangleChangeDateFilter={hangleChangeDateFilter}
                        Chartdata={data}
                        graphData={graphData}
                        setChartType={setChartType}
                        setTimeType={setTimeType}
                        ref={key}
                        timeType={timeType}
                        selected_languageCode={selected_languageCode}
                        show_cards={true}
                        show_pieChart={true}
                      />
                    </div>
                    {user?.sub_role != "sub-provider" ? (
                      <>
                        <DashboardJobs />
                      </>
                    ) : (
                      ""
                    )}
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

export default Dashboard;
