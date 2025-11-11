"use client";
import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";

import { BASEURL } from "@/apiEndpoints/apis";
import Image from "next/image";
import CommanModal from "../Modals/CommanModal";
import { REFER_MODAL_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";
const ReferSection = ({ data, languageId }) => {
  const [modalShow, setModalShow] = useState(false);
  const { selected_languageCode } = useSelector((state) => state.site_feature);



  const content = useMemo(() => {
    if (data) {
      return data.content;
    }
  }, [data]);

  return (
    <>
      <section className="refer-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <h2 className="refer-title">
                {content?.title}
              </h2>
              <div className="refer-text">
                <p
                  dangerouslySetInnerHTML={{ __html: content?.description }}
                ></p>
              </div>
              <div className="refer-btn">
                <a
                  href=""
                  onClick={(e) => {
                    e.preventDefault();
                    setModalShow(true);
                  }}
                  data-bs-toggle="modal"
                  data-bs-target="#referEarn"
                >
                  {REFER_MODAL_CONTENT[selected_languageCode].BUTTON_TEXT}
                </a>
              </div>
            </div>
            <div className="col-md-6">
              <figure className="refer-graphics">
                {/* <img src={`${BASEURL}/${data?.image}`} alt="Refer & Earn" /> */}
                {/* {data?.imageUrl} */}
                <Image
                  width={280}
                  height={200}
                  src={`${BASEURL}/${data?.image}`}
                  alt="Refer & Earn"
                />
              </figure>
            </div>
          </div>
        </div>
        <CommanModal
          type={"refer"}
          show={modalShow}
          onHide={() => setModalShow(false)}
        />
      </section>
    </>
  );
};

ReferSection.propTypes = {
  data: PropTypes.array.isRequired,
  languageId: PropTypes.string.isRequired,
};

export default ReferSection;
