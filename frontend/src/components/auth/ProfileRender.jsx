"use client";
import BackToTop from "@/components/BackToTop";
import BannerSection from "@/components/BannerSection";
import DashSidebar from "@/components/DashSidebar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import CustomerProfile from "@/components/auth/customer/CustomerProfile";
import ServiceProviderProfile from "@/components/auth/service-provider/Service-ProviderProfile";
import { MY_PROFILE_CONTENT } from "@/utils/constant";

import MessageIcon from "@/components/homepage/MessageIcon";
import Cookies from "js-cookie";

import React from "react";

import { store } from "@/lib/store";
import { DecodeToken } from "@/utils/helper";
import { useSelector } from "react-redux";
import dynamic from "next/dynamic";

const ProfileRender = () => {

  const token = Cookies.get("token");
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  let role = DecodeToken(token)?.role;

  return (
    <>
     
      <BannerSection
        img={"assets/img/banner-bgImg.png"}
        heading={MY_PROFILE_CONTENT[selected_languageCode]?.TITLE}
        page={
          role === "customer"
            ? `${MY_PROFILE_CONTENT[selected_languageCode]?.ROLE_CUSTOMER}`
            : `${MY_PROFILE_CONTENT[selected_languageCode]?.ROLE_PROVIDER}`
        }
        home={
          role == "customer"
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
              {role === "customer" ? (
                <CustomerProfile />
              ) : (
                <ServiceProviderProfile />
              )}
            </div>
          </div>
        </div>
      </section>
      {/* <Footer /> */}
    </>
  );
};

export default ProfileRender;
