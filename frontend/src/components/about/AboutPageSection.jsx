"use client";
import { BASEURL } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import { getAboutpagedata } from "@/lib/slice/sitefeature";
import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const AboutPageSection = ({ content }) => {
  const { language, selected_languageCode, selected_languageId, aboutData } =
    useSelector((state) => state.site_feature);
  const dispatch = useDispatch();
  const { request, response } = useRequest();
  const [aboutshowdata, setaboutshowdata] = useState({});

  const imageLoader = () => {
    return `https://fastly.picsum.photos/id/542/200/300.jpg?hmac=qD8M4ejDPlEc69pGT21BzB7CDiWOcElb_Ke7V8POjm8z`;
  };
  useEffect(() => {
    if (selected_languageCode) {
      dispatch(getAboutpagedata({ language: selected_languageCode }));
    }
  }, [selected_languageCode]);

  useMemo(() => {
    if (aboutData) {
    

      setaboutshowdata(aboutData?.data);
    }
  }, [aboutData]);

  return (
    <>
      <section className="about-page section-padding">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-12 col-lg-6 order-lg-1">
              <h2 className="default-heading">
                {aboutshowdata[0]?.content[0]?.title}
              </h2>
              <div
                dangerouslySetInnerHTML={{
                  __html: aboutshowdata[0]?.content[0]?.description,
                }}
              >
             
              </div>

            
            </div>
            <div className="col-md-12 col-lg-6">
              <figure className="about-figure imgEffect">
               
                {aboutshowdata[0]?.image ? (
                  <Image
                    width={932}
                    height={400}
                    src={`${BASEURL}/${aboutshowdata[0]?.image}`}
                    alt=""
                  />
                ) : (
                  ""
                )}
         
              </figure>
            </div>
          </div>

          <div className="row mission-section align-items-center">
            <div className="col-md-12 col-lg-6">
              <h2 className="default-heading">
                {aboutshowdata[1]?.content[0]?.title}
              </h2>
              <p>
                {aboutshowdata[1]?.content[0]?.description.replace(
                  /<\/?p>/g,
                  ""
                )}
              </p>

            
            </div>
            <div className="col-md-12 col-lg-6">
              <figure className="about-figure">
                {aboutshowdata[1]?.image ? (
                  <Image
                    width={932}
                    height={400}
                    src={`${BASEURL}/${aboutshowdata[1]?.image}`}
                    alt=""
                  />
                ) : (
                  ""
                )}
              </figure>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutPageSection;
