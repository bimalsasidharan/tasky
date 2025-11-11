"use client";
import React, { useEffect, useMemo, useState } from "react";
import NotificationCards from "./NotificationCards";
import useRequest from "@/hooks/useRequest";
import { useSelector } from "react-redux";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import DashSidebar from "../DashSidebar";
import MessageIcon from "../homepage/MessageIcon";
import BannerSection from "../BannerSection";
import { MY_PROFILE_CONTENT } from "@/utils/constant";
import { COMMON_MODAL } from "@/utils/constant";
import NoRecordFound from "../NoRecordFound";
import Loader from "../Loader";

const NotficationContent = () => {
  const { request, response, loading } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [totalCount, setTotalcount] = useState(0);
  const { user } = useSelector((state) => state.auth);

  const [notificationData, setNotificationData] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  let itemPerpage = 8;
  useEffect(() => {
    if (selected_languageCode) {
      request(
        "GET",
        `${apis.GET_ALL_NOTIFICATION}?page=${currentPage}&limit=${itemPerpage}&language=${selected_languageCode}`
      );
    }
  }, [selected_languageCode]);

  useEffect(() => {
    if (response?.data) {
      setTotalcount(response?.totalCount);
      setNotificationData((pre) => [...pre, ...response?.data]);
    }
  }, [response]);

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    request(
      "GET",
      `${apis.GET_ALL_NOTIFICATION}?limit=${itemPerpage}&page=${nextPage}&language=${selected_languageCode}`
    );
  };
  return (
    <>
      <BannerSection
        img={`/assets/img/banner-bgImg.png`}
        heading={MY_PROFILE_CONTENT[selected_languageCode].NOTIFICATION}
        page={MY_PROFILE_CONTENT[selected_languageCode].NOTIFICATION_PAGE}
        home={
          user?.role == "customer"
            ? MY_PROFILE_CONTENT[selected_languageCode]?.HOME
            : MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD
        }
      />
      {loading && <Loader />}
      <MessageIcon />
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-borderBox notification_section">
                  <ul className="notifi_items">
                    {notificationData.length ? (
                      notificationData.map((it) => {
                        return (
                          <NotificationCards
                            data={it}
                            selected_languageCode={selected_languageCode}
                          />
                        );
                      })
                    ) : (
                      <NoRecordFound />
                    )}
                  </ul>

                  {totalCount > notificationData.length ? (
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
  );
};

export default NotficationContent;
