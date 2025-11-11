"use client";
import CryptoJS from "crypto-js";

import {
  JOBCREATE_FORM_CONTENT,
  JOB_POST_CONTENT,
  JOB_POST_INPUT_LABLE,
  SERVICES_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
  POST_BANNER_HEADING,
  LABELS,
  ERR_MESSAGE,
} from "@/utils/constant";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import BannerSection from "../BannerSection";
import { useForm, Controller } from "react-hook-form";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import CommanModal from "../Modals/CommanModal";
import JobMediaDisplay from "../jobpost/JobMediaDisplay";
import Loading from "../Loading";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { FaRegEye } from "react-icons/fa6";
import { FaRegEyeSlash } from "react-icons/fa6";

const svgStyle = {
  fill: "none",
  stroke: "rgb(44, 169, 188)",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2,
};
let filetype = ["jpg", "jpeg", "png", "pdf", "xls", "xlsx"];
const AddSubProvider = (props) => {
  const router = useRouter();
  const token = Cookies.get("token");
  const [file_preview, setfile_preview] = useState("");
  const {
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    register,
    reset,
    control,
    watch,
  } = useForm();
  const { selected_languageCode, language } = useSelector(
    (state) => state.site_feature
  );
  const [previousFiles, setPreviousFile] = useState([]);
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");
  const [countryCode, setCountryCode] = useState("in");
  const [isPassVisible, setIsPassVisible] = useState(false);
  const [isConfPassVisible, setIsConfPassVisible] = useState(false);
  const [contact, setContact] = useState("");

  const [time, setTime] = useState({
    hours: "",
    minutes: "",
    days: "",
  });

  const {
    request: requestJobpost,
    response: responseJobpost,
    loading,
  } = useRequest();

  const validatePasswordMatch = (value) => {
    const password = watch("password");
    return value === password || "Confirm password must be same as password";
  };

  const fileRef = useRef(null);

  const onSubmit = (payload) => {

    const { apiType, api, data } = props;
    const formdata = new FormData();
    formdata.append("firstName", payload.firstName);
    formdata.append("lastName", payload.lastName);
    formdata.append("email", payload.email);
    formdata.append("contact", payload.contact);
    formdata.append("password", payload.password ?? "");
    formdata.append("confirmPassword", payload.confirmPassword ?? "");
    formdata.append("id", payload.id ?? "");
    formdata.append("countryCode", countryCode);
    if (payload?.profilePic[0]) {
      formdata.append("profilePic", payload.profilePic[0] ?? "");
    }
    props.request(apiType, api, formdata);
  };


  useEffect(() => {
    if (props?.show) {
      let view_data = props?.show;
      if (view_data) {
        reset({
          id: view_data?.id || "",
          firstName: view_data?.firstName || "",
          lastName: view_data?.lastName || "",
          email: "",
          contact: view_data?.contact || "",
          profilePic: view_data?.profilePic || "",
          password: ""
        });
        if (view_data?.profilePic) {
          setfile_preview(`${BASEURL}/${view_data?.profilePic}`);
        }
      }
    } else {
      // reset blank when creating new
      reset({
        id: "",
        firstName: "",
        lastName: "",
        email: "",
        contact: "",
        profilePic: "",
        password: "",
        confirmPassword: "",
      });
      setfile_preview("");
    }
  }, [props?.show]);
  

  return (
    <>
      <form className="d-block w-100" onSubmit={handleSubmit(onSubmit)}
      autoComplete="off"
      >
        <div className="row">
          <div className="col-md-6">
            <div className="form-group">
              <label className="form-label">{LABELS[selected_languageCode].FIRST_NAME}</label>
              <input
                {...register("firstName", {
                  required: JOBCREATE_FORM_CONTENT[selected_languageCode].TITLE,
                  setValueAs: (v) => v.trim(),
                })}
                className={
                  errors.firstName
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                type="text"
                placeholder=""
              />
              <span className="error_message">
                {errors.firstName && `${errors.firstName.message}`}
              </span>
            </div>
          </div>

          <div className="col-md-6">
            <div className="form-group">
              <label className="form-label">
                {/* {" "}
                {JOB_POST_INPUT_LABLE[selected_languageCode].BUDGET} */}
                {LABELS[selected_languageCode].LAST_NAME}
              </label>
              <input
                {...register("lastName", {
                  required:
                    JOBCREATE_FORM_CONTENT[selected_languageCode].BUDGET,
                  setValueAs: (v) => v,
                })}
                type="text"
                className={
                  errors.lastName
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
              />
              <span className="error_message">
                {errors.lastName && `${errors.lastName.message}`}
              </span>
            </div>
          </div>

          <div className="col-md-12">
            <div className="form-group contact_inputBox ">
              <label className="form-label">
              {LABELS[selected_languageCode].EMAIL}
                {/* {JOB_POST_INPUT_LABLE[selected_languageCode].DESCRIPTION} */}
              </label>
              <input
                autocomplete="off"
                {...register("email", {
                  required:
                    JOBCREATE_FORM_CONTENT[selected_languageCode].BUDGET,
                  setValueAs: (v) => v,
                })}
                type="email"
                className={
                  errors.email
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
              />
              <span className="error_message">
                {errors.email && `${errors.email.message}`}
              </span>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">
              {LABELS[selected_languageCode]?.CONTACT}
            </label>
            <Controller
              name="contact"
              control={control}
              defaultValue=""
              rules={{
                required: ERR_MESSAGE[selected_languageCode]?.CONTACT,
                validate: (value) =>
                  value.length >= 10 || "Phone number is invalid",
              }}
              render={({ field }) => (
                <PhoneInput
                  className="phone_number"
                  country={"us"}
                  value={field.value}
                  onChange={(value, data) => {
                    setValue("contact", value);
                    setContact(value.slice(data.dialCode.length));
                    setCountryCode(`+${data.dialCode}`);
                  }}
                  inputProps={{
                    name: "contact",
                    required: true,
                    autoFocus: true,
                    autoComplete: "off",
                    style: {
                      paddingLeft: "47px",
                      background: "white",
                    },
                  }}
                />
              )}
            />
            {errors.contact && (
              <label className="error_message">{errors.contact.message}</label>
            )}
          </div>
          {props?.show?.type !== "edit-sub-provider" ? (
            <>
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.PASSWORD}
                </label>
                <div className="input_iconBox right_password">
                  <input
                    type={isPassVisible ? "text" : "password"}
                    className={
                      errors.password
                        ? "form-control is-invalid login_input"
                        : "form-control border-input login_input"
                    }
                    id="password"
                    {...register("password", {
                      required: ERR_MESSAGE[selected_languageCode]?.PASSWORD,
                      pattern: {
                        value:
                          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/,
                        message:
                          "Password must be 8 characters long with at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*).",
                      },
                      setValueAs: (v) => v.trim(),
                    })}
                  />
                  <span
                    toggle="#password"
                    className="toggle-password password_icon"
                    onClick={() => setIsPassVisible(!isPassVisible)}
                  >
                    {!isPassVisible ? <FaRegEye /> : <FaRegEyeSlash />}
                  </span>
                </div>
                <span className="error_message">
                  {errors.password?.message}
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.CONFIRM_PASSWORD}
                </label>
                <div className="input_iconBox right_password">
                  <input
                    type={isConfPassVisible ? "text" : "password"}
                    className={
                      errors.confirmPassword
                        ? "form-control is-invalid login_input"
                        : "form-control border-input login_input"
                    }
                    id="confirmPassword"
                    {...register("confirmPassword", {
                      required:
                        ERR_MESSAGE[selected_languageCode]?.CONFIRM_PASSWORD,
                      validate: validatePasswordMatch,
                      setValueAs: (v) => v.trim(),
                    })}
                  />
                  <span
                    toggle="#confirmPassword"
                    className="toggle-password password_icon"
                    onClick={() => setIsConfPassVisible(!isConfPassVisible)}
                  >
                    {!isConfPassVisible ? <FaRegEye /> : <FaRegEyeSlash />}
                  </span>
                </div>
                <span className="error_message">
                  {errors.confirmPassword?.message}
                </span>
              </div>
            </>
          ) : (
            ""
          )}

          <div className="col-md-12">
            <div className="form-group ">
              <label className="form-label">
              {LABELS[selected_languageCode].PROFILE_IMAGE}
                {/* {INPUT_EDIT_JOB_POST[selected_languageCode].CODE_IMAGE} */}
              </label>
              <input
                ref={fileRef}
                {...register("profilePic", {
                  onChange: (e) => {
                    const files = e.target.files;
                    const allowedExtensions = /(\.jpg|\.jpeg|\.png)$/i;
                    let invalidFiles = [];

                    if (
                      files[0]?.name &&
                      !allowedExtensions.exec(files[0]?.name)
                    ) {
                      setinvalidFileTypeError(
                        `Unsupported file types! Please upload files with extensions .jpg, .jpeg, .png.\nInvalid file: ${files[0]?.name}`
                      );
                      setValue("profilePic", "");
                      setfile_preview("");
                    } else {
                     
                      setfile_preview(URL.createObjectURL(files[0]));
                      setinvalidFileTypeError("");
                    }
                  },
                })}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                className={
                  errors.profilePic
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                placeholder={
               
                  "Enter Your Paypal ID"
                }
              />
            </div>
            <span className="error_message">
              {invalidFileTypeError && invalidFileTypeError}
            </span>
            <div className="upload-img-block">
              {file_preview && <img src={file_preview} alt="" srcset="" />}
            </div>
          </div>
        </div>
        <div className="contact_continueBtn post_rightButton">
          <button
            disabled={props.loading}
            type="submit"
            className="btn-primary mw-295 d-inline-block"
          >
            {props.loading ? (
              <Loading />
            ) : (
              `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].BUTTON}`
            )}
          </button>
        </div>
      </form>
    </>
  );
};

export default AddSubProvider;
