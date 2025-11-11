"use client";
import { apis } from "@/apiEndpoints/apis";
import { getFaq } from "@/commanServices/faq";
import axiosInstance from "@/utils/AxiosInstance";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";

const FaqSection = ({ faq }) => {
  const [active, setactive] = useState("");
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  const content = useMemo(() => {
    if (faq) {
      return faq;
    }

  }, [faq, selected_languageCode]);

  return (
    <div className="accordion accordion-flush" id="accordionFlushExample">
      {content
        ? content?.map((it, i) => {
            return (
              <div className={`accordion-item active `}>
                <h2 className={`accordion-header`}>
                  <button
                    className={`accordion-button ${i > 0 ? "collapsed" : ""}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#flush-collapse${i}`}
                    aria-expanded="false"
                    aria-controls={`flush-collapse${i}`}
                    onClick={() => {
                      setactive("show");
                    }}
                  >
                    {it?.question}
                  </button>
                </h2>
                <div
                  id={`flush-collapse${i}`}
                  className={`accordion-collapse collapse ${
                    i == 0 ? "show" : ""
                  }`}
                  data-bs-parent="#accordionFlushExample"
                >
                  <div className="accordion-body">
                    <div className="accordion_desc">
                      <p dangerouslySetInnerHTML={{ __html: it?.answer }}></p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        : null}
    </div>
  );
};

export default FaqSection;
