"use client";
import React, { useEffect, useState } from "react";
import NoRecordFound from "../NoRecordFound";
import DashSidebar from "../DashSidebar";
import MessageIcon from "../homepage/MessageIcon";
import { COMMON_MODAL, MY_PROFILE_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import TransactionContent from "./TransactionContent";
import BannerSection from "../BannerSection";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import TransactionFilter from "./TransactionFilter";
import { useForm } from "react-hook-form";

function Transaction() {
  const { register, handleSubmit, getValues, setValue } = useForm({
    defaultValues: {
      start_date: "",
      end_date: "",
    },
  });
  const { user } = useSelector((state) => state.auth);

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { request, response, loading } = useRequest();
  const [transactionData, setTransactionData] = useState([]);

  const [totalCount, setTotalcount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  let itemPerpage = 8;
  useEffect(() => {
    if (selected_languageCode) {
      request(
        "GET",
        `${apis.GET_ALL_TRANSACTION}?page=${currentPage}&limit=${itemPerpage}&language=${selected_languageCode}`
      );
    }
  }, [selected_languageCode]);

  useEffect(() => {
    if (response?.data) {
      setTotalcount(response?.totalCount);
      setTransactionData((pre) => [...pre, ...response?.data]);
    }
  }, [response]);

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    request(
      "GET",
      `${
        apis.GET_ALL_TRANSACTION
      }?limit=${itemPerpage}&page=${nextPage}&language=${selected_languageCode}&job_no=${encodeURIComponent(
        getValues().job_no
      )}&category=${getValues().category}&subcategory=${
        getValues().subcategory
      }&start_date=${getValues().start_date ?? ""}&end_date=${
        getValues().end_date ?? ""
      }`
    );
  };

  const searchData = (job_no, category, subcategory, start_date, end_date) => {
    request(
      "GET",
      `${
        apis.GET_ALL_TRANSACTION
      }?page=${1}&limit=${itemPerpage}&language=${selected_languageCode}&job_no=${encodeURIComponent(
        job_no
      )}&category=${category}&subcategory=${subcategory}&start_date=${start_date}&end_date=${end_date}`
    );
  };

  const resetData = () => {
    setTransactionData([]);
    setValue("end_date", "");
    setValue("start_date", "");
    setValue("subcategory", "");
    setValue("category", "");
    setValue("job_no", "");

    request(
      "GET",
      `${apis.GET_ALL_TRANSACTION}?page=${currentPage}&limit=${itemPerpage}&language=${selected_languageCode}`
    );
  };

  return (
    <div>
      <>
        <BannerSection
          img={`/assets/img/banner-bgImg.png`}
          heading={MY_PROFILE_CONTENT[selected_languageCode].MY_TRANSACTION}
          page={MY_PROFILE_CONTENT[selected_languageCode].MY_TRANSACTION}
          home={
            user?.role == "customer"
              ? MY_PROFILE_CONTENT[selected_languageCode]?.HOME
              : MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD
          }
        />
        <MessageIcon />
        <section className="dashboard-section section-padding">
          <div className="container">
            <div className="app">
              <div className="flex-content padding-top">
                <DashSidebar />
                <div className="content-right">
                  <div className="dash-borderBox notification_section notification_main_box">
                    <TransactionFilter
                      setValue={setValue}
                      register={register}
                      handleSubmit={handleSubmit}
                      itemPerpage={itemPerpage}
                      searchData={searchData}
                      request={request}
                      resetData={resetData}
                      setTransactionData={setTransactionData}
                      selected_languageCode={selected_languageCode}
                      exportUpcomingPayout={`${BASEURL}/${
                        apis.EXPORT_ALL_TRASACTION_EXPORT
                      }?language=${selected_languageCode}&job_no=${encodeURIComponent(
                        getValues().job_no
                      )}&category=${getValues().category}&subcategory=${
                        getValues().subcategory
                      }&start_date=${getValues().start_date}&end_date=${
                        getValues().end_date
                      }&user_id=${user?._id}`}
                    />
                    <ul className="notifi_items">
                      {transactionData.length > 0 ? (
                        transactionData?.map((it, index) => {
                          return (
                            <TransactionContent
                              selected_languageCode={selected_languageCode}
                              data={it}
                            />
                          );
                        })
                      ) : (
                        <NoRecordFound />
                      )}
                    </ul>
                    {totalCount > transactionData.length ? (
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
          </div>
        </section>
      </>
    </div>
  );
}

export default Transaction;
