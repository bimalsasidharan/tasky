"use client";
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { BASEURL } from "@/apiEndpoints/apis";

const WhyChooseUs = ({ data, languageId }) => {


  const content = useMemo(() => {
    if (data) {
      return data;
    }
  }, [data]);

  return (
    <section className="why-section">
      <div className="container">
        <div className="row">
          <div className="col-md-12 col-lg-5">
            <div className="why-left-sec">
              <h2 className="why-head">
                {content?.title} <span></span>
              </h2>
              <div className="why-para">
                <p
                  dangerouslySetInnerHTML={{ __html: content?.description }}
                ></p>
              </div>
            </div>
          </div>
          <div className="col-md-12 col-lg-7 mt-3 mt-md-0">
          
            <div className="row align-items-center">
              <div className="col-md-6 why-block">
                {content?.options.slice(0, 2).map((option, index) => (
                  <div className="why-options" key={index}>
                    <div className="why-icon">
                      <img
                        src={`${BASEURL}/${option.image}`}
                        alt={option.name}
                        className="img-fluid"
                      />
                    </div>
                    <div>
                      <div className="icon-head">{option.name}</div>
                      <div
                        className="icon-para"
                        dangerouslySetInnerHTML={{ __html: option.description }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="col-md-6 b-left-1 mt-md-0 why-block">
                {content?.options.slice(2, 5).map((option, index) => (
                  <div className="why-options" key={index}>
                    <div className="why-icon">
                      <img
                        src={`${BASEURL}/${option.image}`}
                        alt={option.name}
                        className="img-fluid"
                      />
                    </div>
                    <div>
                      <div className="icon-head">{option.name}</div>
                      <div
                        className="icon-para"
                        dangerouslySetInnerHTML={{ __html: option.description }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

WhyChooseUs.propTypes = {
  data: PropTypes.array.isRequired,
  languageId: PropTypes.string.isRequired,
};

export default WhyChooseUs;
