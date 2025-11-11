"use client";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { gethomepagedata } from "@/lib/slice/sitefeature";
import HeroSection from "./HeroSection";
import MessageIcon from "./MessageIcon";
import FeatureService from "./FeatureService";
import ServiceOffer from "./ServiceOffer";
import MostPopularService from "./MostPopularService";
import WhyChooseUs from "./WhyChooseUs";
import HowDoesITwork from "./HowDoesITwork";
import ReferSection from "./ReferSection";
import SwiperSection from "./SwiperSection";

const HomeRender = () => {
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
    <main>
      <HeroSection
        data={homedata?.homepage?.home_introduction}
        languageId={selected_languageId}
        language={selected_languageCode}
      />
      <MessageIcon
        data={homedata?.homepage?.home_introduction}
        languageId={selected_languageId}
      />
      <FeatureService
        data={homedata?.homepage?.feature_service}
        languageId={selected_languageCode}
      />
      <ServiceOffer
        head={homedata?.homepage?.service_head}
        data={homedata?.category}
        languageId={selected_languageCode}
      />
      <MostPopularService
        head={homedata?.homepage?.popular_service_head}
        data={homedata?.subcategory}
        languageId={selected_languageCode}
      />
      <WhyChooseUs
        data={homedata?.homepage?.whyChooseSection}
        languageId={selected_languageCode}
      />
      <HowDoesITwork
        data={homedata?.homepage?.howDoes_itwork}
        languageId={selected_languageCode}
      />
      <ReferSection
        data={homedata?.homepage?.referEarn}
        languageId={selected_languageCode}
      />
      <SwiperSection
        head={homedata?.homepage?.ourClientSection}
        data={homedata?.testimonial}
        languageId={selected_languageCode}
      />
    </main>
  );
};

export default HomeRender;
