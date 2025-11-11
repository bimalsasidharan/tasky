"use client";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import ReCAPTCHA from "react-google-recaptcha";
import React, { useEffect, useMemo, useState, useRef } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  CONTACTUS_CONTENT,
  ERR_MESSAGE,
  JOB_POST_INPUT_SELECT_LABLE,
  LABELS,
} from "@/utils/constant";
import { getlanguages } from "@/lib/slice/sitefeature";
import useRequest from "@/hooks/useRequest";
import { Controller, useForm } from "react-hook-form";
import Loader from "../Loader";

const ContactUsForm = () => {
  const { selected_languageCode, siteCommanData } = useSelector(
    (state) => state.site_feature
  );
  const dispatch = useDispatch();
  const { request, response, loading } = useRequest();
  const {
    request: fetchRequest,
    response: fetchResponse,
    loading: fetchLoading,
  } = useRequest();
  const {
    register,
    setValue,
    formState: { errors },
    handleSubmit,
    control,
    reset,
  } = useForm();
  const [siteEmail, setsiteEmail] = useState("");
  const [CaptchaValue, setCaptchaValue] = useState("");
  const [siteContact, setsiteContact] = useState("");

  const [contactDetails, setContactDetails] = useState({});
  const reCaptchaRef = useRef(null); // create ref for reCAPTCHA

  const onsubmit = (data) => {

    request("POST", apis.CONTACT_US, { ...data, CaptchaValue });
  };
  const [CaptchaErr, setCaptchaErr] = useState("");

  function onChange(value) {
    setCaptchaValue(true);
    setCaptchaErr("");
    setValue("recaptcha", true);
  }

  useMemo(() => {
    if (siteCommanData) {
      let number = siteCommanData?.Contact.filter((it) => {
        if (it.key.split(".").includes("number")) {
          return it;
        }
      });

      let email = siteCommanData?.Contact.filter((it) => {
        if (it.key.split(".").includes("email")) {
          return it;
        }
      });
      setsiteEmail(email[0]);
      setsiteContact(number[0]);
    }
  }, [siteCommanData]);

  useMemo(() => {
    if (response) {
      if (response.status === true) {
        reset();
        reCaptchaRef.current.reset();
        setValue("recaptcha", false);
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    }
  }, [response]);

 

  return (
    <div>
      {fetchLoading && <Loader />}
      {loading && <Loader />}
      <div className="row">
        <div className="col-lg-6 col-md-12">
          <div className="contact_leftBox">
            <div className="contact_leftImg">
              <img src="../../assets/img/cta.png" alt="contactus" />
            </div>
            <div className="contact_infoBox">
              <div className="contact_mailBox">
                <span className="contact_infoIcon">
                  <svg
                    width="38"
                    height="30"
                    viewBox="0 0 38 30"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M0.666504 5C0.666504 2.23858 2.90508 0 5.6665 0H32.3332C35.0946 0 37.3332 2.23858 37.3332 5V25C37.3332 27.7614 35.0946 30 32.3332 30H5.6665C2.90508 30 0.666504 27.7614 0.666504 25V5ZM5.6665 3.33333C4.74603 3.33333 3.99984 4.07953 3.99984 5V7.38968L18.9998 16.3897L33.9998 7.38968V5C33.9998 4.07953 33.2536 3.33333 32.3332 3.33333H5.6665ZM33.9998 11.277L20.7148 19.248C19.6592 19.8814 18.3405 19.8814 17.2848 19.248L3.99984 11.277V25C3.99984 25.9205 4.74603 26.6667 5.6665 26.6667H32.3332C33.2536 26.6667 33.9998 25.9205 33.9998 25V11.277Z"
                      fill="#1E1E1E"
                    />
                  </svg>
                </span>
                <div className="contact_nameBox">
                  <span className="contact_nameTitle">
                    {CONTACTUS_CONTENT[selected_languageCode]?.EMAIL}
                  </span>
                  <a
                    href={`mailto:${siteEmail?.value}`}
                    className="contact_nameMail"
                  >
                    {siteEmail?.value}
                  </a>
                </div>
              </div>
              <div className="contact_mailBox">
                <span className="contact_infoIcon">
                  <svg
                    width="33"
                    height="32"
                    viewBox="0 0 33 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M2.90973 2.04697C4.65541 -0.396979 8.16444 -0.616508 10.1226 1.76495C10.2951 1.97476 10.47 2.18778 10.6457 2.40168C11.6017 3.56569 12.5791 4.75587 13.3036 5.59795C14.2428 6.68978 14.4542 8.31457 13.6694 9.62257L11.277 13.6099C11.4733 13.931 11.7392 14.3142 12.0794 14.7513C12.686 15.5307 13.4611 16.396 14.3255 17.2604C15.7812 18.7161 17.4109 20.0906 18.8137 21.0194L22.8142 18.6191C24.0378 17.8849 25.593 18.011 26.6823 18.9328L30.6191 22.2639C32.8754 24.173 32.7308 27.696 30.3257 29.414C26.6168 32.0632 21.6319 32.6932 17.5478 30.2006C14.7322 28.4822 11.2822 26.0564 8.19572 22.9699C5.40411 20.1783 3.35029 17.287 1.90065 14.8566C-0.585443 10.6887 0.282623 5.72493 2.90973 2.04697ZM7.54785 3.882C7.03268 3.25546 6.14 3.25949 5.62218 3.98443C3.56161 6.86923 3.11803 10.3906 4.76339 13.1491C6.10226 15.3937 7.99371 18.0538 10.5527 20.6128C13.3933 23.4534 16.6094 25.7228 19.2843 27.3553C22.0405 29.0375 25.5762 28.7101 28.3883 26.7015C29.025 26.2467 29.0633 25.3139 28.4659 24.8085L24.5292 21.4774L19.6598 24.399C19.1443 24.7083 18.5021 24.716 17.9793 24.4192C16.0655 23.3324 13.8285 21.4775 11.9685 19.6174C11.0293 18.6783 10.1578 17.7096 9.44882 16.7986C8.75955 15.913 8.14953 14.9883 7.82154 14.1475C7.63406 13.6669 7.67967 13.1266 7.94508 12.6843L10.8111 7.90758C10.8111 7.90758 10.8195 7.89322 10.8165 7.86375C10.8133 7.83211 10.7995 7.79845 10.7766 7.77182C10.0247 6.89783 9.01675 5.67041 8.06288 4.50889C7.88877 4.29688 7.71647 4.08707 7.54785 3.882Z"
                      fill="#1E1E1E"
                    />
                  </svg>
                </span>
                <div className="contact_nameBox">
                  <span className="contact_nameTitle">
                    {CONTACTUS_CONTENT[selected_languageCode]?.CONTACT}
                  </span>
                 
                  <ContactInfo siteContact={siteContact} />
                 
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-6 col-md-12">
          <form onSubmit={handleSubmit(onsubmit)}>
            <div className="row">
              <div className="col-12">
                <div className="form-group">
                  <label className="form-label">
                    {LABELS[selected_languageCode]?.NAME}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    {...register("name", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.NAME}`,
                      setValueAs: (v) => v,
                    })}
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        ?.HELP_ENTER_NAME
                    }
                  />
                  <span className="error_message">
                    {errors.name && `${errors.name.message}`}
                  </span>
                </div>
              </div>
              <div className="col-12">
                <div className="form-group">
                  <label className="form-label">
                    {LABELS[selected_languageCode]?.EMAIL}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    {...register("email", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.EMAIL}`,
                      pattern: {
                        value:
                          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                        message: "Invalid email address",
                      },
                      setValueAs: (v) => (v ? v.trim() : v),
                    })}
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        ?.HELP_ENTER_SUBJECT
                    }
                  />
                  <span className="error_message">
                    {errors["email"] && `${errors.email.message}`}
                  </span>
                </div>
              </div>
              <div className="col-12">
                <div className="form-group">
                  <label className="form-label">
                    {LABELS[selected_languageCode]?.SUBJECT}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    {...register("subject", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.SUBJECT}`,
                      setValueAs: (v) => v,
                    })}
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        ?.HELP_ENTER_SUBJECT
                    }
                  />
                  <span className="error_message">
                    {errors["subject"] && `${errors.subject.message}`}
                  </span>
                </div>
              </div>
              <div className="col-12">
                <div className="form-group contact_inputBox ">
                  <label className="form-label">
                    {LABELS[selected_languageCode]?.MESSAGE}
                  </label>
                  <textarea
                    className="form-control"
                    cols="30"
                    rows="10"
                    {...register("message", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.MESSAGE}`,
                      setValueAs: (v) => v,
                    })}
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        ?.HELP_ENTER_MESSAGE
                    }
                  ></textarea>
                  <span className="error_message">
                    {errors["message"] && `${errors.message.message}`}
                  </span>
                </div>
              </div>
              <Controller
                name="recaptcha"
                control={control}
                rules={{
                  required: `${ERR_MESSAGE[selected_languageCode]?.RECAPTCH}`,
                }}
                render={({ field }) => (
                  <ReCAPTCHA
                    ref={reCaptchaRef}
                    sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SECRET_KEY}
                    onChange={onChange}
                    inputProps={{
                      name: "recaptcha",
                      required: true,
                      autoFocus: true,
                    }}
                  />
                )}
              />
              <span className="error_message">
                {errors["recaptcha"] && `${errors.recaptcha.message}`}
              </span>
              {CaptchaErr ? (
                <span className="error_message">{CaptchaErr}</span>
              ) : (
                ""
              )}
              <div className="col-12 col-sm-12 col-md-12 col-lg-12">
                <div className="contact_continueBtn my-3">
                  <button
                    disabled={loading}
                    className="btn-primary mw-295"
                    type="submit"
                  >
                    {CONTACTUS_CONTENT[selected_languageCode]?.BUTTON}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactUsForm;

const ContactInfo = ({ siteContact }) => {
  const mobileMatch = siteContact?.value?.match(/Mobile (\+?\d+)/);
  const whatsappMatch = siteContact?.value?.match(/Whatsapp (\+?\d+)/);

  const mobileNumber = mobileMatch ? mobileMatch[1] : null;
  const whatsappNumber = whatsappMatch ? whatsappMatch[1] : null;

  return (
    <div>
      {/* Mobile link */}
      {mobileNumber && (
        <a href={`tel:${mobileNumber}`} className="contact_nameMail">
          Mobile {mobileNumber}
        </a>
      )}{" "}
      {/* WhatsApp link */}
      {whatsappNumber && (
        <a
          href={`https://wa.me/${whatsappNumber.replace("+", "")}`}
          target="_blank"
          className="contact_nameMail"
        >
          WhatsApp {whatsappNumber}
        </a>
      )}
    </div>
  );
};
