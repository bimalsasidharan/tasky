"use client";
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { BASEURL } from "@/apiEndpoints/apis";
import Image from "next/image";
import Link from "next/link";
const ServiceOffer = ({ head, data, languageId }) => {


  const content = useMemo(() => {
    return data?.map((it) => {
      return {
        _id: it?._id,
        name: it?.name,
        image: it?.image,
        slug: it.slug,
      };
    });
  }, [data, languageId]);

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
 
        })
      );
    }
  };

  const headcontent = useMemo(() => {
    return head;
  }, [head]);

  return (
    <>
      <section className="services-wrapper">
        <div className="container">
          <div className="section-box">
            <h2 className="section-heading">{headcontent?.title}</h2>
            <p
              className="section-subText"
              dangerouslySetInnerHTML={{ __html: headcontent?.description }}
            ></p>
          </div>
          <div className="services_cardBalock">
            <div className="row row-gap">
              {content &&
                content.map((item, index) => (
                  <div className="col-sm-6 col-md-4 col-6" key={index}>
                    <Link
                      href={`/services/${item?.slug}`}
                      onClick={() => next(item._id)}
                      className="card-box"
                    >
                      <figure className="card-icons">
                        {/* <img
                          src={`${BASEURL}/${item?.image}`}
                          alt={`${item?.image}`}
                        /> */}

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

ServiceOffer.propTypes = {
  data: PropTypes.array.isRequired,
  languageId: PropTypes.string.isRequired,
};

export default ServiceOffer;
