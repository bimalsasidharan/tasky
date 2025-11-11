"use client";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import Image from "next/image";
import React, { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import BannerSection from "../BannerSection";
import { SERVICES_CONTENT } from "@/utils/constant";
import Link from "next/link";
import MessageIcon from "../homepage/MessageIcon";
import Loader from "../Loader";

const Services = () => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { request, response, loading } = useRequest();
  useEffect(() => {
    if (selected_languageCode) {
      request("GET", `${apis.GET_CATEGORY}?language=${selected_languageCode}`);
    }
  }, [selected_languageCode]);

  const content = useMemo(() => {
    if (response) {
      if (response.status === true) {
        return response.data;
      }
    }
  }, [response]);
  const next = (id) => {
    if (typeof window !== "undefined") {
      const data = sessionStorage.getItem("booknowinfo")
        ? JSON.parse(sessionStorage.getItem("booknowinfo"))
        : {};
      sessionStorage.setItem(
        "booknowinfo",
        JSON.stringify({
          ...data,
          category: id,
          //  subCategory: params?.subcategory_slug,
          //  provider: params?.service_provider_slug,
        })
      );
    }
  };

  return (
    <>
      <BannerSection
        heading={SERVICES_CONTENT[selected_languageCode]?.TITLE}
        page={SERVICES_CONTENT[selected_languageCode]?.TITLE}
        home={SERVICES_CONTENT[selected_languageCode]?.HOME}
      />
      <MessageIcon />
      {loading && <Loader />}
      <section className="services-wrapper section-padding">
        <div className="container">
          <div className="services_cardBalock">
            <div className="row row-gap">
              {content &&
                content.map((item, index) => (
                  <div className="col-sm-6 col-md-4 col-6" key={index}>
                    <Link
                      // onClick={() => next(item._id)}
                      href={`/services/${item?.slug}`}
                      className="card-box"
                    >
                      <figure className="card-icons">
                        <Image
                          width={45}
                          height={45}
                          src={`${BASEURL}/${item?.image}`}
                          alt={`${item?.image}`}
                        />
                      </figure>
                      <h5 className="services_cardTitle">{item?.name}</h5>
                    </Link>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Services;
