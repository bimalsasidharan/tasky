import { FRONTEND_URL } from "@/apiEndpoints/apis";
import BackToTop from "@/components/BackToTop";
import BannerSection from "@/components/BannerSection";
import DashSidebar from "@/components/DashSidebar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MessageIcon from "@/components/homepage/MessageIcon";
import NotficationContent from "@/components/notification/NotficationContent";
import React from "react";

const page = () => {
  return (
    <>
      <BackToTop />
      <Header />
      <NotficationContent />
      <Footer />
    </>
  );
};

export default page;
