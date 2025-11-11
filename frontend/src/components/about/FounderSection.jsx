"use client";
import { BASEURL } from "@/apiEndpoints/apis";
import { getAboutpagedata } from "@/lib/slice/sitefeature";
import { ABOUTUS_CONTENT } from "@/utils/constant";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const FounderSection = () => {
  const { language, selected_languageCode, selected_languageId, aboutData } =
    useSelector((state) => state.site_feature);
  const dispatch = useDispatch();
  const [aboutshowdata, setaboutshowdata] = useState({});



  useEffect(() => {
    if (aboutData) {


      setaboutshowdata(aboutData?.data);
    }
  }, [, aboutData]);
  return (
    <>
      <section className="founder-section">
        <div className="container">
          <div className="founder-element">
            <figure>
              {aboutshowdata[2]?.image ? (
                <Image
                  width={400}
                  height={600}
                  src={`${BASEURL}/${aboutshowdata[2]?.image}`}
                  alt=""
                />
              ) : (
                ""
              )}
            </figure>
            <div className="founder-block">
              <h2 className="default-heading">
                {ABOUTUS_CONTENT[selected_languageCode]?.MEET_FOUNDER}
              </h2>
              <h3 className="founder">{aboutshowdata[2]?.content[0]?.title}</h3>
              <p>
                {aboutshowdata[2]?.content[0]?.description.replace(
                  /<\/?p>/g,
                  ""
                )}
              </p>
            </div>
            <div className="line-element"></div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FounderSection;
