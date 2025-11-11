"use client";
import { getAboutcontent } from "@/commanServices/faq";
import BackToTop from "@/components/BackToTop";
import BannerSection from "@/components/BannerSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import AboutPageSection from "@/components/about/AboutPageSection";

import FounderSection from "@/components/about/FounderSection";
import TeamSection from "@/components/about/TeamSection";
import MessageIcon from "@/components/homepage/MessageIcon";
import { ABOUTUS_CONTENT } from "@/utils/constant";
import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import HowDoesITwork from "../homepage/HowDoesITwork";
import { gethomepagedata } from "@/lib/slice/sitefeature";

const Aboutrender = () => {
  const dispatch = useDispatch();
  const { homedata, selected_languageId, selected_languageCode } = useSelector(
    (state) => state.site_feature
  );

  useEffect(() => {
    if (selected_languageCode) {
      dispatch(gethomepagedata({ language: selected_languageCode }));
    }
  }, [dispatch, selected_languageCode]);
  return (
    <>
      <BackToTop />
      <Header />
        <BannerSection
          img={`/assets/img/banner-bgImg.png`}
          heading={ABOUTUS_CONTENT[selected_languageCode]?.TITLE}
          page={ABOUTUS_CONTENT[selected_languageCode]?.TITLE}
          home={ABOUTUS_CONTENT[selected_languageCode]?.HOME}
        />
      <MessageIcon />
      <AboutPageSection />
      <HowDoesITwork data={homedata?.homepage?.howDoes_itwork} />
      <FounderSection />
      <TeamSection />
      <Footer />
    </>
  );
};

export default Aboutrender;
