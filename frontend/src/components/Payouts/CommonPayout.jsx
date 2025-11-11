"use client";
import React, { useEffect, useRef, useState } from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import CompletePayout from "./CompletePayout";
import UpcomingPayouts from "./UpcomingPayout";
import { DateRangePicker } from "rsuite";
import { useForm } from "react-hook-form";
import "rsuite/DateRangePicker/styles/index.css";
import { INPUT_EDIT_JOB_POST, MY_PROFILE_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import TransactionFilter from "../transaction/TransactionFilter";
import moment from "moment";
import Loader from "../Loader";
import Pagination from "../Pagination";
import NoRecordFound from "../NoRecordFound";

function CommonPayout() {
  const [showComponent, setShowComponent] = useState("CompletePayout");
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { records_per_page } = useSelector((state) => state.setting);

  const { user } = useSelector((state) => state.auth);
  const [datepic_val, setdatepic_val] = useState("");

  const [totalCount, setTotalcount] = useState(0);
  const [upcomingData, setUpcomingData] = useState([]);
  const [completePayouts, setCompletePayouts] = useState([]);
  const [totalPayoutAmount, setTotalPayoutAmount] = useState();
  const [totalUpcomingAmount, setTotalUpcomingAmount] = useState([]);
  const [completePayouttotalCount, setCompletePayoutTotalcount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(records_per_page);

  const { register, handleSubmit, getValues, setValue, reset } = useForm({
    defaultValues: {
      start_date: "",
      end_date: "",
    },
  });
  let datepickerRef = useRef();
  const { loading, request, response, clear } = useRequest();
  const {
    loading: loadingCompletpayout,
    request: requestCompletpayout,
    response: responseCompletpayout,
  } = useRequest();

  let itemPerpage = 8;
  useEffect(() => {
    if (showComponent === "UpcomingPayout" && selected_languageCode) {
      request(
        "GET",
        `${apis.GET_UPCOMONG_PAYOUTS}?page=${currentPage}&limit=${itemPerpage}`
      );
    }
  }, [showComponent, selected_languageCode]);

  useEffect(() => {
    if (response) {
      setUpcomingData((pre) => [...pre, ...response?.data]);
      setTotalcount(response?.totalCount);
      setTotalUpcomingAmount(response?.amount_sum);
      clear();
    }
  }, [response]);


  useEffect(() => {
    if (responseCompletpayout) {
      setCompletePayouts(responseCompletpayout?.data);
      setTotalPayoutAmount(responseCompletpayout?.amount_sum);
      setCompletePayoutTotalcount(responseCompletpayout?.totalCount);
      clear();
    }
  }, [responseCompletpayout]);

  useEffect(() => {
    if (showComponent === "CompletePayout" && selected_languageCode) {
      requestCompletpayout(
        "GET",
        `${apis.GET_ALL_PAYOUTS}?page=${currentPage}&limit=${perPage}`
      );
    }
  }, [showComponent, selected_languageCode]);

  const searchPayout = (data) => {
    const { total_orders, total_amount, status, in_voice_id } = getValues();

    requestCompletpayout(
      "GET",
      `${
        apis.GET_ALL_PAYOUTS
      }?page=${itemPerpage}&language=${selected_languageCode}&startdate=${
        getValues().start_date ?? ""
      }&enddate=${
        getValues().end_date ?? ""
      }&in_voice_id=${in_voice_id}&total_orders=${total_orders}&total_amount=${total_amount}&status=${status}&limit=${perPage}`
    );
  };

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    request(
      "GET",
      `${
        apis.GET_UPCOMONG_PAYOUTS
      }?limit=${itemPerpage}&page=${nextPage}&language=${selected_languageCode}&job_no=${encodeURIComponent(
        getValues().job_no
      )}&category=${getValues().category}&subcategory=${
        getValues().subcategory
      }&start_date=${getValues().start_date ?? ""}&end_date=${
        getValues().end_date ?? ""
      }`
    );
  };

  const loadMoreCompletePayout = ({ selected }) => {
    setCompletePayouts([]);
    const { total_orders, total_amount, status, in_voice_id } = getValues();

    setCurrentPage(selected + 1);
    requestCompletpayout(
      "GET",
      `${apis.GET_ALL_PAYOUTS}?limit=${perPage}&page=${
        selected + 1
      }&language=${selected_languageCode}&start_date=${
        getValues().start_date ?? ""
      }&end_date=${getValues().end_date ?? ""}&in_voice_id=${
        in_voice_id ?? ""
      }&total_orders=${total_orders ?? ""}&total_amount=${
        total_amount ?? ""
      }&status=${status ?? ""}`
    );
  };

  const perPageChangeHandler = (event) => {
    const { total_orders, total_amount, status, in_voice_id } = getValues();
  
    requestCompletpayout(
      "GET",
      `${apis.GET_ALL_PAYOUTS}?limit=${
        event.target.value
      }&page=${currentPage}&language=${selected_languageCode}&start_date=${
        getValues().start_date ?? ""
      }&end_date=${getValues().end_date ?? ""}&in_voice_id=${
        in_voice_id ?? ""
      }&total_orders=${total_orders ?? ""}&total_amount=${
        total_amount ?? ""
      }&status=${status ?? ""}`
    );

    setCurrentPage(1);

    setPerPage(event.target.value);
  };

  const searchData = (job_no, category, subcategory, start_date, end_date) => {
    request(
      "GET",
      `${
        apis.GET_UPCOMONG_PAYOUTS
      }?page=${currentPage}&limit=${itemPerpage}&language=${selected_languageCode}&job_no=${encodeURIComponent(
        job_no
      )}&category=${category}&subcategory=${subcategory}&start_date=${start_date}&end_date=${end_date}`
    );
  };

  const resetData = () => {
    setUpcomingData([]);
    setValue("start_date", "");
    setValue("end_date", "");
    setValue("job_no", "");
    setValue("category", "");
    setValue("subcategory", "");
    request(
      "GET",
      `${apis.GET_UPCOMONG_PAYOUTS}?page=${currentPage}&limit=${itemPerpage}&language=${selected_languageCode}`
    );
  };

  const resetCompletePayOut = () => {
    setdatepic_val("");
    setCompletePayouts([]);
    setValue("start_date", "");
    setValue("end_date", "");
    setValue("total_orders", "");
    setValue("total_amount", "");
    setValue("status", "");
    setValue("in_voice_id", "");
    requestCompletpayout(
      "GET",
      `${apis.GET_ALL_PAYOUTS}?page=${currentPage}&limit=${perPage}&language=${selected_languageCode}`
    );

    reset({ start_date: "", end_date: "" });
  };

  return (
    <>
      <BannerSection
        img={`/assets/img/banner-bgImg.png`}
        heading={INPUT_EDIT_JOB_POST[selected_languageCode].PAYOUTS}
        page={INPUT_EDIT_JOB_POST[selected_languageCode].PAYOUTS}
        home={MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD}
      />

      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-borderBox payout_page">
                  <h3>
                    Paid Out:{" "}
                    {showComponent === "CompletePayout"
                      ? totalUpcomingAmount
                        ? `AED ${totalPayoutAmount}`
                        : 0
                      : totalUpcomingAmount
                      ? `AED ${totalUpcomingAmount}`
                      : 0}
                  </h3>

                  <div className="filter_box earning_main_box">
                    {showComponent == "UpcomingPayout" ? (
                      <TransactionFilter
                        setValue={setValue}
                        register={register}
                        handleSubmit={handleSubmit}
                        showComponent={showComponent}
                        setTransactionData={setUpcomingData}
                        itemPerpage={itemPerpage}
                        resetData={resetData}
                        searchData={searchData}
                        request={request}
                        selected_languageCode={selected_languageCode}
                        datepickerRef={datepickerRef}
                        exportUpcomingPayout={`${BASEURL}/${
                          apis.EXPORT_UPCOMING_PAYOUT
                        }?language=${selected_languageCode}&job_no=${encodeURIComponent(
                          getValues().job_no
                        )}&category=${getValues().category}&subcategory=${
                          getValues().subcategory
                        }&start_date=${getValues().start_date}&end_date=${
                          getValues().end_date
                        }&user_id=${user._id}`}
                      />
                    ) : (
                      <>
                        <h2 class="filter_title mb-2 w-100">Filters</h2>
                        <div className="filter_track ">
                          <label className="filter_label">date</label>
                          <DateRangePicker
                            showOneCalendar={true}
                            className="form-control p-0 datepicker_section"
                            value={datepic_val}
                            onChange={(value) => {
                              setdatepic_val(value);
                              if (value && value.length) {

                                let startdate = moment(value[0])
                                  .startOf("day")
                                  .format("YYYY-MM-DD");
                                let enddate = moment(value[1])
                                  .endOf("day")
                                  .format("YYYY-MM-DD");
                                

                                setValue("start_date", startdate);
                                setValue("end_date", enddate);
                              }
                            }}
                          />
                        </div>

                        <div className="filter_track">
                          <label className="filter_label">Invoice Number</label>
                          <input
                            {...register("in_voice_id")}
                            className="form-control"
                            placeholder=""
                          />
                        </div>

                        <div className="filter_track ">
                          <label className="filter_label">Total Orders</label>
                          <input
                            {...register("total_orders")}
                            className="form-control"
                            placeholder=""
                          />
                        </div>

                        <div className="filter_track ">
                          <label className="filter_label">Total Amount</label>
                          <input
                            {...register("total_amount")}
                            className="form-control"
                            placeholder=""
                          />
                        </div>

                        <div className="filter_track ">
                          <label className="filter_label">Status</label>
                          <select
                            className="form-control"
                            {...register("status")}
                          >
                            <option value={""}> All</option>
                            <option value={"pending"}>
                              Waiting For Approvel
                            </option>
                            <option value={"approved"}> Approved</option>
                            <option value={"reject"}> Rejected</option>
                          </select>
                        </div>
                      </>
                    )}

                    {showComponent == "CompletePayout" ? (
                      <div className="filter_track filter_btn_box ">
                        <div className="offcanvas-footer">
                          <div>
                            <form
                              className="offcanvas_buttonBox"
                              onSubmit={handleSubmit(searchPayout)}
                            >
                              <button
                                type="button"
                                onClick={resetCompletePayOut}
                                className="offcanvas_borderBtn flex-none"
                                data-bs-dismiss="offcanvas"
                                aria-label="Close"
                              >
                                Reset
                                {/* Cancel */}
                              </button>
                              <button
                                type="submit"
                                className="offcanvas_solidBtn flex-none"
                                data-bs-dismiss="offcanvas"
                                aria-label="Close"
                              >
                                Apply
                              </button>
                              <a
                                className="offcanvas_solidBtn flex-none"
                                href={`${BASEURL}/${
                                  apis.EXPORT_COMPLETE_PAYOUT
                                }?language=${selected_languageCode}&startdate=${
                                  getValues().start_date
                                }&enddate=${getValues()?.end_date}&userId=${
                                  user?._id
                                }&status=${getValues()?.status}&total_amount=${
                                  getValues()?.total_amount
                                }&total_orders=${getValues()?.total_orders}`}
                              >
                                Export
                              </a>
                            </form>
                          </div>
                        </div>
                      </div>
                    ) : (
                      ""
                    )}
                  </div>

                  <div className="payout_tabs_box">
                    <button
                      onClick={() => {
                        setUpcomingData([]);
                        setCurrentPage(1);
                        setValue("start_date", "");
                        setValue("end_date", "");
                        setValue("job_no", "");
                        setValue("category", "");
                        setValue("subcategory", "");
                        setdatepic_val("");
                        setShowComponent("CompletePayout");
                      }}
                      className={`payout_btn ${
                        showComponent == "CompletePayout" ? "active" : ""
                      }`}
                    >
                      Complete Payout
                    </button>
                    <button
                      onClick={() => {
                        setCompletePayouts([]);
                        setCurrentPage(1);
                        setValue("start_date", "");
                        setValue("end_date", "");
                        setdatepic_val("");
                        setValue("total_orders", "");
                        setValue("total_amount", "");
                        setValue("status", "");
                        setValue("in_voice_id", "");
                        setShowComponent("UpcomingPayout");
                      }}
                      className={`payout_btn ${
                        showComponent == "UpcomingPayout" ? "active" : ""
                      }`}
                    >
                      Upcoming Payout
                    </button>
                  </div>

                  <div className="payout-data-section">
                    {showComponent === "CompletePayout" ? (
                      <>
                        {loadingCompletpayout && <Loader />}
                        {completePayouts?.length ? (
                          <CompletePayout
                            completePayouts={completePayouts}
                            selected_languageCode={selected_languageCode}
                          />
                        ) : (
                          <NoRecordFound />
                        )}
                        {perPage !== 0 && (
                          <Pagination
                            page={currentPage}
                            totalDocuments={completePayouttotalCount}
                            getNewData={loadMoreCompletePayout}
                            perPage={perPage}
                            defaultPerPage={records_per_page}
                            perPageChangeHandler={perPageChangeHandler}
                            currentDocLength={completePayouts?.length}
                          />
                        )}
                      </>
                    ) : showComponent === "UpcomingPayout" ? (
                      <>
                        {loading && <Loader />}
                        <UpcomingPayouts
                          upcomingData={upcomingData}
                          selected_languageCode={selected_languageCode}
                          loadMore={loadMore}
                          totalCount={totalCount}
                        />
                      </>
                    ) : null}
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

export default CommonPayout;
