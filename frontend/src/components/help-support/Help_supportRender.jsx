"use client";

import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import BackToTop from "@/components/BackToTop";
import BannerSection from "@/components/BannerSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ContactUsForm from "@/components/help-support/ContactUsForm";
import FaqSection from "@/components/help-support/Faq";
import MessageIcon from "@/components/homepage/MessageIcon";
import { CONTACTUS_CONTENT } from "@/utils/constant";
import { getFaq } from "@/commanServices/faq";
import { FRONTEND_URL } from "@/apiEndpoints/apis";

const Help_supportRender = ({ initialFaq }) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [faq, setFaq] = useState([]);

  const fetchFaq = async () => {
    try {
      const faqData = await getFaq(selected_languageCode);
      setFaq(faqData);
    } catch (error) {}
  };
  useEffect(() => {
    if (selected_languageCode) {
      fetchFaq();
    }
  }, [selected_languageCode]);

  return (
    <div>
      <BackToTop />
      <Header />
      <BannerSection
        img={`/assets/img/banner-bgImg.png`}
        heading={CONTACTUS_CONTENT[selected_languageCode]?.TITLE}
        page={CONTACTUS_CONTENT[selected_languageCode]?.PAGE}
        home={CONTACTUS_CONTENT[selected_languageCode]?.HOME}
      />
      <MessageIcon />
      <section className="contact-page mt-c-20 section-padding">
        <div className="container">
          <div className="dash-borderBox">
            <div className="setup-tabsBox">
              <ul className="nav nav-pills" id="pills-tab" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className="nav-link tab-link active"
                    id="contactUs-tab"
                    data-bs-toggle="pill"
                    data-bs-target="#contactUs"
                    type="button"
                    role="tab"
                    aria-controls="contactUs"
                    aria-selected="true"
                  >
                    {CONTACTUS_CONTENT[selected_languageCode]?.CONTACT_US}
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className="nav-link tab-link"
                    id="faq-tab"
                    data-bs-toggle="pill"
                    data-bs-target="#faq"
                    type="button"
                    role="tab"
                    aria-controls="faq"
                    aria-selected="false"
                    tabIndex="-1"
                  >
                    {CONTACTUS_CONTENT[selected_languageCode]?.FAQ}
                  </button>
                </li>
              </ul>

              <div className="tab-content" id="pills-tabContent">
                <div
                  className="tab-pane fade active show"
                  id="contactUs"
                  role="tabpanel"
                  aria-labelledby="contactUs-tab"
                >
                  <ContactUsForm />
                </div>
                <div
                  className="tab-pane fade faq_content_box"
                  id="faq"
                  role="tabpanel"
                  aria-labelledby="faq-tab"
                >
                  <FaqSection faq={faq} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export async function getServerSideProps() {
  let initialFaq = [];

  try {
    initialFaq = await getFaq();
  } catch (error) {
    console.error("Error fetching FAQ data:", error);
  }

  return {
    props: {
      initialFaq,
    },
  };
}

export default Help_supportRender;
