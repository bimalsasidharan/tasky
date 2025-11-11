"use client";
import { FRONTEND_URL } from "@/apiEndpoints/apis";
import BackToTop from "@/components/BackToTop";
import BannerSection from "@/components/BannerSection";
import DashSidebar from "@/components/DashSidebar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MessageIcon from "@/components/homepage/MessageIcon";
import SettingContents from "@/components/setting/SettingContents";
import { MY_PROFILE_CONTENT, SETTING_CONTENT } from "@/utils/constant";
import { useDispatch, useSelector } from "react-redux";
import React from "react";
const page = () => {
  const { selected_languageCode, user } = useSelector(
    (state) => state.site_feature
  );

  return (
    <>
      <BackToTop />
      <Header />
      <BannerSection
        img={`/assets/img/banner-bgImg.png`}
        heading={SETTING_CONTENT[selected_languageCode]?.TITLE}
        page={SETTING_CONTENT[selected_languageCode]?.TITLE}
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
            <div className="flex-content">
              <DashSidebar />
              <SettingContents />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default page;
