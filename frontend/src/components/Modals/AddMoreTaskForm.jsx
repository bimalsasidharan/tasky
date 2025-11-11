"use client";
import CryptoJS from "crypto-js";

import {
  JOBCREATE_FORM_CONTENT,
  JOB_POST_CONTENT,
  JOB_POST_INPUT_LABLE,
  SERVICES_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
  POST_BANNER_HEADING,
} from "@/utils/constant";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import BannerSection from "../BannerSection";
import { useForm } from "react-hook-form";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import CommanModal from "../Modals/CommanModal";
import JobMediaDisplay from "../jobpost/JobMediaDisplay";
import Loading from "../Loading";

const svgStyle = {
  fill: "none",
  stroke: "rgb(44, 169, 188)",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2,
};
let filetype = ["jpg", "jpeg", "png", "pdf", "xls", "xlsx"];
const AddMoreTaskForm = (props) => {
  const router = useRouter();
  const token = Cookies.get("token");
  const {
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    register,
    reset,
    watch,
  } = useForm();
  const { selected_languageCode, language, siteCommanData } = useSelector(
    (state) => state.site_feature
  );


  const [previousFiles, setPreviousFile] = useState([]);
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");
  const [uploadFile, setuploadFile] = useState([]);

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

  const [removeFiles, setremoveFiles] = useState([]);

  let jobpostdata =
    typeof window !== "undefined" &&
    JSON.parse(sessionStorage.getItem("jobpostdata"));
  let jobpostMediadata =
    typeof window !== "undefined" && sessionStorage.getItem("jobpostdataMedia");
  const fileRef = useRef(null);
  const days = watch("days");
  const hours = watch("hours");
  const minutes = watch("minutes");

  const validateForm = () => {
    const { days, hours, minutes } = getValues();
    if (!days && !hours && !minutes) {
      setError("days", {
        type: "manual",
        message: "At least one field is required",
      });
      setError("hours", {
        type: "manual",
        message: "At least one field is required",
      });
      setError("minutes", {
        type: "manual",
        message: "At least one field is required",
      });
    } else {
      clearErrors("days");
      clearErrors("hours");
      clearErrors("minutes");
    }
  };

  const removeFile = (fileToRemove) => {
    let { media, alluploadfiles } = getValues();

    const filteredFiles = uploadFile.filter(
      (file) => file.name !== fileToRemove
    );
    const filterfile = previousFiles.filter(
      (file) => file.name !== fileToRemove
    );
    setPreviousFile(filterfile);
    setuploadFile(filteredFiles);
    const newObj = {};
    Object.values(media)?.filter((it) => {
      let count = 0;
      if (it.name != fileToRemove) {
        count += 1;
        newObj[count] = it;
      }
    });
    setValue("media", newObj);
    if (props?.data?.action_type == "edit") {
      let filterremovefile = [];
      alluploadfiles?.filter((it, i) => {
        if (it == fileToRemove) {
          filterremovefile.push(i);
        }
      });
      setremoveFiles((pre) => [...pre, ...filterremovefile]);
    }
  };

  const onSubmit = (payload) => {
    let obj = {
      days: days ? days : 0,
      hours: hours ? hours : 0,
      minutes: minutes ? minutes : 0,
    };
    const { apiType, api, data } = props;
    const formdata = new FormData();
    formdata.append("job_id", data.id);
    formdata.append("task_id", data.task_id);
    formdata.append("description", payload.description);
    formdata.append("task_time", JSON.stringify(obj));

    formdata.append("task_title", payload.title);
    formdata.append("task_budget", payload.budget);
    formdata.append("language", selected_languageCode);
    formdata.append("removeFiles", removeFiles);

    if (previousFiles.length) {
      previousFiles?.map((it) => {
        formdata.append("media", it);
      });
    }

    props.request(apiType, api, formdata);
  };

  useEffect(() => {
    if (props?.data?.view_data) {
      if (props?.data?.action_type == "edit") {
        let view_data = props?.data?.view_data;

        reset({
          alluploadfiles: view_data?.task_media_name,
          description: view_data.description,
          title: view_data.task_title,
          budget: view_data.task_budget,
          title: view_data.task_title,
          days: view_data?.task_time.days == 0 ? "" : view_data?.task_time.days,
          hours:
            view_data?.task_time?.hours == 0 ? "" : view_data?.task_time.hours,
          minutes:
            view_data?.task_time?.minutes == 0
              ? ""
              : view_data?.task_time.minutes,
        });
        let defaultFiles = view_data?.task_media_name.map((it, i) => {
          return {
            downloadLink: view_data?.task_downloadLinks?.length
              ? `${BASEURL}/${view_data?.task_downloadLinks[i]}`
              : "",
            name: it,
          };
        });
        setuploadFile(defaultFiles);
      }
    }
  }, [props?.view_data]);

  return (
    <>
      <form
        className="d-block w-100 create_postForm"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="row">
          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {JOB_POST_INPUT_LABLE[selected_languageCode].JOB_TITILE} 
              </label>
              <input
                {...register("title", {
                  required: JOBCREATE_FORM_CONTENT[selected_languageCode].TITLE,
                  setValueAs: (v) => v.trim(),
                })}
                className={
                  errors.title
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                type="text"
                placeholder=""
              />
              <span className="error_message">
                {errors.title && `${errors.title.message}`}
              </span>
            </div>
          </div>

          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {" "}
                {JOB_POST_INPUT_LABLE[selected_languageCode].BUDGET}
              </label>
              <input
                {...register("budget", {
                  valueAsNumber: true,
                  pattern: {
                    value: /^\d{1,9}(\.\d{0,2})?$/, // Regex to allow max 9 digits before the decimal and max 2 digits after
                    message:
                      JOBCREATE_FORM_CONTENT[selected_languageCode]
                        .DECIMAL_ERROR,
                  },
                  required:
                    JOBCREATE_FORM_CONTENT[selected_languageCode].BUDGET,
                  min: {
                    value: 1,
                    message:
                      JOBCREATE_FORM_CONTENT[selected_languageCode].BUDGET_MIN,
                  },
                  max: {
                    value: 999999999,
                    message:
                      JOBCREATE_FORM_CONTENT[selected_languageCode].BUDGET_Max,
                  },
                  setValueAs: (v) => v,
                })}
                type="number"
                min="0"
                step="0.01"
                className={
                  errors.budget
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                placeholder={
                  JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                    .PLACEHOLDER_BUDGET
                }
              />
              {siteCommanData?.Additional_Task?.length && siteCommanData?.Additional_Task[0].value !== 0 &&
                JOB_POST_INPUT_LABLE[selected_languageCode][
                  "DISCROUNT_MSG"
                ]?.replace(
                  "{DISCOUNT}",
                  siteCommanData?.Additional_Task[0].value
                )} 
              <span className="error_message">
                {errors.budget && `${errors.budget.message}`}
              </span>
            </div>
          </div>
          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {" "}
                {JOB_POST_INPUT_LABLE[selected_languageCode].TIME}
              </label>

              <div
                className={
                  errors.days || errors.hours || errors.minutes
                    ? "dateTimeDiv form-control is-invalid p-0"
                    : "dateTimeDiv"
                }
              >
                <input
                  {...register("days", {
                    onChange: (e) => {
                      const isNumber = (value) =>
                        !isNaN(Number(value)) && value.trim() !== "";

                      if (isNumber(e.target.value)) {
                        setValue("days", e.target.value);
                      } else {
                        setValue("days", "");
                      }
                    },
                    validate: validateForm,
                  })}
                  type="text"
                  className="form-control"
                  placeholder={
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS
                  }
                />
                <input
                  value={time.hours}
                  {...register("hours", {
                    validate: validateForm,
                    onChange: (e) => {
                      const isNumber = (value) =>
                        !isNaN(Number(value)) && value.trim() !== "";

                      if (isNumber(e.target.value)) {
                        if (parseInt(e.target.value) <= 23) {
                          setTime({ ...time, hours: e.target.value });
                          setValue("hours", e.target.value);
                        }
                        if (e.target.value == "") {
                          setTime({ ...time, hours: e.target.value });
                          setValue("hours", e.target.value);
                        }
                      } else {
                        setTime({ ...time, hours: "" });
                        setValue("hours", "");
                      }
                    },
                  })}
                  type="text"
                  className="form-control"
                  placeholder={
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS
                  }
                />
                <input
                  value={time.minutes}
                  {...register("minutes", {
                    onChange: (e) => {
                      const isNumber = (value) =>
                        !isNaN(Number(value)) && value.trim() !== "";

                      if (isNumber(e.target.value)) {
                        if (parseInt(e.target.value) <= 59) {
                          setTime({ ...time, minutes: e.target.value });
                          setValue("minutes", e.target.value);
                        }
                        if (e.target.value == "") {
                          setTime({ ...time, minutes: "" });
                          setValue("minutes", "");
                        }
                      } else {
                        setValue("minutes", "");
                        setTime({ ...time, minutes: "" });
                      }
                    },
                    validate: validateForm,
                  })}
                  type="text"
                  className="form-control"
                  placeholder={
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES
                  }
                />
              </div>
              <span className="error_message">
                {(errors.days || errors.hours || errors.minutes) &&
                  "At least one field is required"}
              </span>
            </div>
          </div>

          <div className="col-md-12">
            <div className="form-group contact_inputBox ">
              <label className="form-label">
                {JOB_POST_INPUT_LABLE[selected_languageCode].UPLOAD_MEDIA}
              </label>
              <label htmlFor="uploadFileBox" className="uploadFileBox">
                <input
                  ref={fileRef}
                  {...register("media", {
                    onChange: (e) => {
                      const files = Array.from(e.target.files);
                      const allowedExtensions =
                        /(\.jpg|\.jpeg|\.png|\.pdf|\.doc|\.docx|\.xls|\.xlsx)$/i;
                      let invalidFiles = [];
                      const validfilename = [];
                      let lastfiles = [];
                      files.forEach((file) => {
                        if (!allowedExtensions.exec(file.name)) {
                          invalidFiles.push(file.name);
                        } else {
                          if (uploadFile?.find((it) => it == file.name)) {
                            return;
                          } else {
                            lastfiles.push(file);
                            validfilename.push({
                              name: file.name,
                              downloadLink: "",
                            });
                          }
                       
                        }
                      });

                      if (invalidFiles.length > 0) {
                        setinvalidFileTypeError(
                          `Unsupported file types! Please upload files with extensions .jpg, .jpeg, .png, .pdf, .doc, .docx, .xls, .xlsx.\nInvalid files: ${invalidFiles.join(
                            ", "
                          )}`
                        );

                      } else {
                        setinvalidFileTypeError("");

                        setuploadFile((pre) => [...pre, ...validfilename]);
                        const { media } = getValues();

                        setPreviousFile((pre) => [...pre, ...lastfiles]);
                        setValue("media", {
                          ...media,
                          ...e.target.files,
                        });
                      }
                    },
                  })}
                  type="file"
                  id="uploadFileBox"
                  className="form-control d-none"
                  accept=".jpg, .doc, .docx, .jpeg, .png, .pdf, .xls, .xlsx"
                  multiple
                />
                <svg
                  width="43"
                  height="42"
                  viewBox="0 0 43 42"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  onClick={removeFile}
                >
                  <path
                    d="M0.666992 13.7096H7.33366C9.15702 13.7096 10.9057 12.9853 12.195 11.696C13.4843 10.4067 14.2087 8.658 14.2087 6.83464V0.167969H27.7503C29.4079 0.167969 30.9976 0.826449 32.1697 1.99855C33.3419 3.17065 34.0003 4.76037 34.0003 6.41797V15.3555C30.5952 14.3343 26.9343 14.592 23.7059 16.0802C20.4775 17.5685 17.9038 20.1847 16.4688 23.4371C15.0337 26.6896 14.8361 30.3542 15.913 33.7421C16.99 37.13 19.2673 40.0078 22.317 41.8346H6.91699C5.25939 41.8346 3.66968 41.1762 2.49758 40.0041C1.32547 38.832 0.666992 37.2422 0.666992 35.5846V13.7096Z"
                    fill="#C7CBD3"
                  />
                  <path
                    d="M12.1251 0.446289C11.9675 0.53739 11.8225 0.648755 11.6938 0.777539L1.27717 11.1942C1.14839 11.3229 1.03702 11.4679 0.945923 11.6255H7.33342C8.60425 11.6255 9.82303 11.1206 10.7216 10.222C11.6203 9.3234 12.1251 8.10462 12.1251 6.83379V0.446289Z"
                    fill="#C7CBD3"
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M29.834 16.8359C26.5188 16.8359 23.3394 18.1529 20.9951 20.4971C18.6509 22.8413 17.334 26.0207 17.334 29.3359C17.334 32.6511 18.6509 35.8306 20.9951 38.1748C23.3394 40.519 26.5188 41.8359 29.834 41.8359C33.1492 41.8359 36.3286 40.519 38.6728 38.1748C41.017 35.8306 42.334 32.6511 42.334 29.3359C42.334 26.0207 41.017 22.8413 38.6728 20.4971C36.3286 18.1529 33.1492 16.8359 29.834 16.8359ZM24.9965 27.0609C24.6203 27.4357 24.4015 27.9399 24.3846 28.4706C24.3678 29.0013 24.5542 29.5185 24.9058 29.9163C25.2574 30.3142 25.7476 30.5628 26.2764 30.6114C26.8051 30.6599 27.3325 30.5048 27.7507 30.1776V33.5026C27.7507 34.0551 27.9701 34.585 28.3608 34.9757C28.7515 35.3664 29.2814 35.5859 29.834 35.5859C30.3865 35.5859 30.9164 35.3664 31.3071 34.9757C31.6978 34.585 31.9173 34.0551 31.9173 33.5026V30.1776C32.3355 30.5048 32.8628 30.6599 33.3916 30.6114C33.9203 30.5628 34.4106 30.3142 34.7622 29.9163C35.1138 29.5185 35.3002 29.0013 35.2833 28.4706C35.2665 27.9399 35.0476 27.4357 34.6715 27.0609L31.3069 23.6964C30.9162 23.3058 30.3864 23.0864 29.834 23.0864C29.2816 23.0864 28.7517 23.3058 28.3611 23.6964L24.9965 27.0609Z"
                    fill="#C7CBD3"
                  />
                </svg>
                <span className="uploadFileText">
                  {
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      .UPLOAD_DOCUMENT
                  }
                </span>
              </label>
              {uploadFile?.length ? (
                <JobMediaDisplay
                  data={uploadFile}
                  removeBtn={true}
                  removeFile={removeFile}
                />
              ) : null}
            </div>
            <span className="error_message">
              {invalidFileTypeError && invalidFileTypeError}
            </span>
          </div>

          <div className="col-md-12">
            <div className="form-group contact_inputBox ">
              <label className="form-label">
                {" "}
                {JOB_POST_INPUT_LABLE[selected_languageCode].DESCRIPTION}
              </label>
              <textarea
                {...register("description", {
                  required:
                    JOBCREATE_FORM_CONTENT[selected_languageCode].DESCRIPTION,
                  setValueAs: (v) => v,
                })}
                className={
                  errors.description
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                cols="30"
                rows="10"
              ></textarea>
              <span className="error_message">
                {errors.description && `${errors.description.message}`}
              </span>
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

export default AddMoreTaskForm;
