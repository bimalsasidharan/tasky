"use client";
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import ConfirmationModal from "../Modals/ConfirmationModal";
import { useSelector } from "react-redux";
import { COMMON_MODAL } from "@/utils/constant";

const arrowImages = [
  "assets/img/arrow1.png",
  "assets/img/arrow2.png",
  "assets/img/arrow3.png",
  "assets/img/arrow1.png",
];

const HowDoesITwork = ({ data, languageId }) => {
  const [modalShow, setModalShow] = React.useState(false);
  const [showdata, setshowdata] = React.useState("");
  const { selected_languageCode } = useSelector((state) => state.site_feature);


  const content = useMemo(() => {
    if (data) {
      return data;
    }
  }, [data]);

  const truncateHtml = (html, maxLength) => {
    const tempElement = document.createElement("div");
    tempElement.innerHTML = html;

    let plainText = tempElement.textContent || tempElement.innerText || "";

    let truncatedText = plainText.slice(0, maxLength);
    if (plainText.length > maxLength) {
      truncatedText += "...";
    }

    return truncatedText;
  };

  return (
    <>
      <section className="work-section">
        <div className="container">
          <div className="section-box">
            <h2 className="section-heading">
              {content?.title} <span></span>
            </h2>
            <p
              className="section-subText"
              dangerouslySetInnerHTML={{ __html: content?.description }}
            ></p>
          </div>
          <div className="work-block-element">
            <div className="row our-work">
              {content?.work.map((item, index) => (
                <div className="col-sm-6 col-lg-3" key={index}>
                  <div className="work-dataBox">
                    <span
                      className={`count_No ${
                        index + 1 == 3
                          ? "tralColor"
                          : index + 1 == 4
                          ? "blueColor"
                          : ""
                      }`}
                    >{`0${index + 1}`}</span>
                    <img
                      src={arrowImages[index]}
                      alt={`Arrow ${index + 1}`}
                      className="arrow-icons"
                    />
                    <div className="work-detailsBox">
                      <h3 className="work-subTitle">{item?.worktitle}</h3>
                      <p className="work-subText">
                        {item?.description.length > 60 ? (
                          <>
                            <span
                              dangerouslySetInnerHTML={{
                                __html: truncateHtml(item?.description, 60),
                              }}
                            />
                            <span>
                              {" "}
                              <a
                                style={{
                                  color: "var(--theme-primary-green-color)",
                                  cursor: "pointer",
                                }}
                                onClick={() => {
                                  setModalShow(true);
                                  setshowdata(item.description);
                                }}
                              >
                                {
                                  COMMON_MODAL[selected_languageCode][
                                    "see more"
                                  ]
                                }
                              </a>
                            </span>
                          </>
                        ) : (
                          <span
                            dangerouslySetInnerHTML={{
                              __html: item?.description,
                            }}
                          />
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              <ConfirmationModal
                show={modalShow}
                onHide={() => setModalShow(false)}
                data={showdata}
                heading={`${COMMON_MODAL[selected_languageCode].SHOW_MORE_DATA}`}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

HowDoesITwork.propTypes = {
  data: PropTypes.array.isRequired,
  languageId: PropTypes.string.isRequired,
};

export default HowDoesITwork;
