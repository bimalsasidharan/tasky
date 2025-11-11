"use client";

import React, { forwardRef, useEffect, useState } from "react";

import { Line, Pie } from "react-chartjs-2";
import { Chart, registerables } from "chart.js";
import moment from "moment";
import { DateRangePicker } from "rsuite";
import "rsuite/DateRangePicker/styles/index.css";
import {
  Monthy,
  Todays,
  Weekly,
  Yearly,
  generateDateData,
} from "@/utils/helper";
import {
  JOB_CONTENT,
  MY_PROFILE_CONTENT,
  SERVICES_CONTENT,
} from "@/utils/constant";
import { useSelector } from "react-redux";

const ChartServiceProvider = ({
  hangleChangeDateFilter,
  Chartdata,
  graphData,
  setChartType,
  setTimeType,
  timeType,
  selected_languageCode,
  show_pieChart,
  show_cards,
}) => {
  const { user } = useSelector((state) => state.auth);

  const [chartLable, setChartLable] = useState(null);
  const [line_graph_custom_dates, setLine_graph_custom_dates] = useState(null);
  const [amount_daywise, setAmountDaywise] = useState([]);
  const [showDateRangePicker, setShowDateRangePicker] = useState("");
  const [differenceInMonths, setDifferenceInMonths] = useState(null);

  const totalAmount = graphData?.reduce(
    (sum, amount) => sum + (amount?.totalAmount || 0),
    0
  );

  useEffect(() => {
    if (graphData.length || graphData.length == 0) {
      let count = [];
      graphData.map((it) => {
        if (timeType == "yearly") {
          const month = Yearly({ count: 12 });
          month.map((mon, i) => {
            if (!count[i]) {
              count[i] = 0;
            }

            if (i + 1 == it.month) {
              count[i] = it.totalAmount;
            }
          });
        }
        if (timeType == "monthly") {
          const day = Monthy();

          day.map((days, i) => {
            if (!count[i]) {
              count[i] = 0;
            }
            if (i + 1 == it.day) {
              count[i] = it.totalAmount;
            }
          });
        }
        if (timeType == "todays") {
          const day = Todays();
          count[0] = it.totalAmount;
        }
        if (timeType == "weekly") {
          const day = Weekly();

          day.map((days, i) => {
            if (!count[i]) {
              count[i] = 0;
            }
            if (i + 1 == it.day) {
              count[i] = it.totalAmount;
            }
          });
        }

        if (timeType == "custom") {

          line_graph_custom_dates?.map((date, i) => {
            if (!count[i]) {
              count[i] = 0;
            }
            if (it?.month) {
              if (date.month + 1 == it.month) {
                count[i] = it.totalAmount;
              }
            }
            if (it?.year) {
              if (date.year == it.year) {
                count[i] = it.totalAmount;
              }
            }
            if (it?.day) {
              if (date?.date == it._id) {
                count[i] = it.totalAmount;
              }
            }
          });
        }
      
      });

      setAmountDaywise(count);
    }
  }, [graphData]);

  const CHART_COLORS = {
    yellow: "rgba(255, 178, 0, 1)",
    blue: "rgba(67, 57, 242, 1)",
    red: "rgba(255, 99, 132, 1)",
    orange: "rgba(241, 90, 34,1)",
  };

  Chart.register(...registerables);

  const NUMBER_CFG = { count: amount_daywise, min: 0, max: totalAmount };

  const data = {
    labels: chartLable !== null ? chartLable : Weekly({ count: 7 }),
    datasets: [
      {
        label: JOB_CONTENT[selected_languageCode].EARNING,
        data: amount_daywise,
        borderColor: CHART_COLORS.blue,
        backgroundColor: CHART_COLORS.red,
        tension: 0.4,
      },
    ],
  };


  const dataPie = {
    labels:
      Chartdata?.job_detail?.job_completed ||
      Chartdata?.job_detail?.job_in_process
        ? [
            `${MY_PROFILE_CONTENT[selected_languageCode].COMPLETE_JOB}`,
            `${MY_PROFILE_CONTENT[selected_languageCode].PENDING_JOB}`,
          ]
        : [`${MY_PROFILE_CONTENT[selected_languageCode].NO_JOB}`],
    datasets: [
      {
        label:
          Chartdata?.job_detail?.job_completed ||
          Chartdata?.job_detail?.job_in_process
            ? 
              "Jobs"
            : " ",
        data:
          Chartdata?.job_detail?.job_completed ||
          Chartdata?.job_detail?.job_in_process
            ? 
              [
                Chartdata?.job_detail?.job_completed || 0,
                Chartdata?.job_detail?.job_in_process || 0,
           
              ]
            : [0],
        backgroundColor:
          Chartdata?.job_detail?.job_completed ||
          Chartdata?.job_detail?.job_in_process
            ? 
              [CHART_COLORS.yellow, CHART_COLORS.blue, CHART_COLORS.orange]
            : [CHART_COLORS.red],
      },
    ],
  };

  const configLine = {
    type: "line",
    data: data,
    options: {
      animations: {
        radius: {
          duration: 400,
          easing: "linear",
          loop: (context) => context.active,
        },
      },
      hoverRadius: 12,
      hoverBackgroundColor: "yellow",
      interaction: {
        mode: "nearest",
        intersect: false,
        axis: "x",
      },
      plugins: {
        tooltip: {
          enabled: true,
        },
      },
    },
  };


  const configPie = {
    type: "pie",
    data: !Chartdata?.job_detail ? 0 : dataPie,
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "top",
        },
      
      },
    },
  };

  const datePickerHandler = (value) => {
    if (value && value.length) {
      let startdate = moment(value[0]).startOf("day").toDate();
      let enddate = moment(value[1]).endOf("day").toDate();
      const startMoment = moment(startdate);
      const endMoment = moment(enddate);

      const difference = endMoment.diff(startMoment, "months");

      setDifferenceInMonths(difference);
      if (difference > 12) {
        let years = generateDateData(startdate, enddate, "year").map(
          (it) => it.year
        );
        setLine_graph_custom_dates(
          generateDateData(startdate, enddate, "year")
        );
        setChartLable(years);
      } else if (difference !== 0 && difference <= 12) {
       
        let months = generateDateData(startdate, enddate, "month").map((it) => {
          return it.monthYear;
        });
        setLine_graph_custom_dates(
          generateDateData(startdate, enddate, "month")
        );
        setChartLable(months);
      } else {
       
        let days = generateDateData(startdate, enddate, "days").map(
          (it) => it.day
        );
        setLine_graph_custom_dates(
          generateDateData(startdate, enddate, "days")
        );
        setChartLable(days);
      }

      const startDate = new Date(value[0]);
      const endDate = new Date(value[1]);

      const Startyear = startDate.getFullYear();
      const Startmonth = String(startDate.getMonth() + 1).padStart(2, "0");
      const Startday = String(startDate.getDate()).padStart(2, "0");
      const Endyear = endDate.getFullYear();
      const Endmonth = String(endDate.getMonth() + 1).padStart(2, "0");
      const Endday = String(endDate.getDate()).padStart(2, "0");

      hangleChangeDateFilter({
        start: `${Startyear}-${Startmonth}-${Startday}`,
        end: `${Endyear}-${Endmonth}-${Endday}`,
      });
      setChartType("line");
    } else {
      return;
    }
  };

  const chartRef = React.useRef();

  return (
    <div>
      <div className="dash-head-card-box">
        <div className="row">
          {show_cards && user?.sub_role != "sub-provider" ? (
            <>
              <div className="col-xxl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dash-card-block orange_bg">
                  <div className="card-img-track">
                    <img src="assets/img/bid_submited.png" alt="" />
                  </div>
                  <div className="card-content-track">
                    <h2 className="card-title-track">
                      {!Chartdata?.job_detail
                        ? 0
                        : Chartdata?.job_detail?.total_bid_submitted}
                    </h2>
                    <p className="card-status">
                      {JOB_CONTENT[selected_languageCode].BID_SUBMITTED}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            ""
          )}
          {show_cards ? (
            <>
              <div className="col-xxl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dash-card-block pink_bg">
                  <div className="card-img-track">
                    <img src="assets/img/job_in_process.png" alt="" />
                  </div>
                  <div className="card-content-track">
                    <h2 className="card-title-track">
                      {!Chartdata?.job_detail
                        ? 0
                        : Chartdata?.job_detail?.job_in_process}
                    </h2>
                    <p className="card-status">
                      {JOB_CONTENT[selected_languageCode].JOBS_POSTED}
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-xxl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dash-card-block green_bg">
                  <div className="card-img-track">
                    <img src="assets/img/job_complete.png" alt="" />
                  </div>
                  <div className="card-content-track">
                    <h2 className="card-title-track">
                      {!Chartdata?.job_detail
                        ? 0
                        : Chartdata?.job_detail?.job_completed}
                    </h2>
                    <p className="card-status">
                      {JOB_CONTENT[selected_languageCode].JOBS_COMPLETED}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            ""
          )}

          {show_cards && user?.sub_role != "sub-provider" ? (
            <>
              <div className="col-xxl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dash-card-block purple_bg">
                  <div className="card-img-track">
                    <img src="assets/img/job_earning.png" alt="" />
                  </div>
                  <div className="card-content-track">
                    <h2 className="card-title-track">
                      {SERVICES_CONTENT[selected_languageCode].AED} :{" "}
                      {totalAmount?.toFixed(2)}
                    </h2>
                    <p className="card-status">
                      {SERVICES_CONTENT[selected_languageCode].EARNINGS}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            ""
          )}
        </div>
      </div>

      <div className="row g-4">
        {user?.sub_role != "sub-provider" ? (
          <>
            <div className="col-lg-6">
              <div className="chart-box">
                <div className="chart-head-box">
                  <h2 className="chart-box-title">
                    {SERVICES_CONTENT[selected_languageCode].ANALYTICS}
                  </h2>
                 
                    <select
                      className="chart-select-box"
                      onChange={(e) => {
                        if (e.target.value == "monthly") {
                          const currentMonthtotalDay = moment().daysInMonth();
                          setChartLable(
                            Monthy({ count: parseInt(currentMonthtotalDay) })
                          );
                          setShowDateRangePicker(" ");
                        }
                        if (e.target.value == "yearly") {
                          setChartLable(Yearly({ count: 12 }));
                          setShowDateRangePicker(" ");
                        }
                        if (e.target.value == "weekly") {
                          setChartLable(Weekly({ count: 7 }));
                          setShowDateRangePicker(" ");
                        }
                        if (e.target.value == "todays") {
                          setChartLable(Todays({ count: 1 }));
                          setShowDateRangePicker(" ");
                        }
                        if (e.target.value == "custom") {
                          setShowDateRangePicker("line");
                        }
                        setTimeType(e.target.value);
                        setChartType("line");
                      }}
                    >
                      <option value="weekly">
                        {SERVICES_CONTENT[selected_languageCode].WEEK}
                      </option>
                      <option value="monthly">
                        {SERVICES_CONTENT[selected_languageCode].MONTH}
                      </option>
                      <option value="yearly">
                        {SERVICES_CONTENT[selected_languageCode].YEAR}
                      </option>
                      <option value="todays">
                        {SERVICES_CONTENT[selected_languageCode].TODAY}
                      </option>
                      <option value="custom">
                        {SERVICES_CONTENT[selected_languageCode].CUSTOME}
                      </option>
                    </select>
                   
                </div>
                <div className="headSelect_box">
                    {showDateRangePicker == "line" && (
                          <DateRangePicker
                            showOneCalendar={true}
                            onChange={(value) => datePickerHandler(value)}
                          />
                        )}
                  </div>
                <Line
                  ref={chartRef}
                  options={configLine.options}
                  data={configLine.data}
                />
              </div>
            </div>
          </>
        ) : (
          ""
        )}
        {show_cards ? (
          <div className="col-lg-6">
            <div className="chart-box circle-chart">
              <div className="chart-head-box">
                <h2 className="chart-box-title">
                  {SERVICES_CONTENT[selected_languageCode].ANALYTICS}
                </h2>
              </div>
              <Pie data={dataPie} options={configPie.options} />
            </div>
          </div>
        ) : (
          ""
        )}
      </div>
    </div>
  );
};

export default ChartServiceProvider;
