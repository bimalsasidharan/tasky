import React from "react";
import CommanCms from "../../components/CommanCms";
import BannerSection from "@/components/BannerSection";
import { FRONTEND_URL } from "@/apiEndpoints/apis";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const cmsPage = () => {
  return (
    <div>
      <Header />

      <CommanCms />
      <Footer />
    </div>
  );
};

export default cmsPage;
