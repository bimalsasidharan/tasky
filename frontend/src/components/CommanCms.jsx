"use client";
import React, { useEffect, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { FRONTEND_URL, apis } from "@/apiEndpoints/apis";
import BannerSection from "./BannerSection";
import { useSelector } from "react-redux";
import { useParams } from "next/navigation";
import { ABOUTUS_CONTENT } from "@/utils/constant";

const CommanCms = () => {
  const [cmsContent, setCmsContent] = useState({});
  const { slug } = useParams();
  const { selected_languageCode, selected_languageId } = useSelector(
    (state) => state.site_feature
  );


  const { request, response } = useRequest();
  const [pageData, setPagedata] = useState({});

  useEffect(() => {
    if (slug && selected_languageCode) {
      request("GET", `${apis.FETCH_TERM_DETAIL}/${slug}`);
    }
  }, [slug, selected_languageCode]);

  useEffect(() => {
 
    if (response) {
      if (response.status == true) {
        setPagedata(response?.cms?.languageData);
      }
    }
  
  }, [response]);



  return (
    <div>
      <BannerSection
        img={`/assets/img/banner-bgImg.png`}
        heading={pageData?.title}
        page={pageData?.title}
        home={ABOUTUS_CONTENT[selected_languageCode]?.HOME}
      />

      <div
        className="container cmsContent my-5"
        dangerouslySetInnerHTML={pageData && { __html: pageData?.description }}
      />
    </div>
  );
};

export default CommanCms;
