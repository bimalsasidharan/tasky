import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import moment from "moment";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import Loader from "../Loader";
import {
  INPUT_EDIT_JOB_POST,
  JOB_DETAILS_CONTENT,
  JOB_POST_INPUT_LABLE,
  MILESTONE_FORM,
} from "@/utils/constant";
import { useSelector } from "react-redux";

let multi_lang_statusess = {
  funded: {
    en: "funded",
    ar: "ممولة",
  },
  realesed: {
    en: "realesed",
    ar: "مطلق سراحه",
  },
  cancelled: {
    en: "cancelled",
    ar: "ألغيت",
  },
};
const Milestone_View_statusChange = ({
  data,
  onHide,
  addMilestone,
  request,
  loading,
}) => {
  const [Showdescription, setShowdescription] = useState(false);

  const {
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    register,
    reset,
  } = useForm();
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  const onSubmit = (payload) => {
    if (payload.status == "requested") {
      return false;
    } else {
      const payloaddata = {
        milestone: {
          description: payload.description,
          amount: payload.amount,
          date: payload.date,
          milestone_name: payload.milestone_name,
          status: payload.status,
          multi_lang_status: JSON.stringify(
            multi_lang_statusess[payload.status]
          ),
        },
        bid_id: data?.bid_id,
        milestone_index: payload.index,
      };
      request("POST", apis.CHANGE_MILESTONE_STATUS, payloaddata);
      onHide();
    }
  };

  useEffect(() => {
    if (data.type === "edit" || data.type === "view") {
      if (data.resetData) {
        reset({
          milestone_name: data.resetData.milestone_name,
          date: moment(data.resetData.date).format("YYYY-MM-DD"),
          description: data.resetData.description,
          amount: data.resetData.amount,
          index: data.resetData.index,
          status: data.resetData.status,
        });
      }
    }
  }, [data, reset]);

  const handleToggle = () => {
    setShowdescription(!Showdescription);
  };

  return (
    <>
      {loading ? <Loader /> : ""}
      {/* <form className="modal_formBox mt-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="row">
        <div className="col-md-12">
          <div className="form-group">
            <label className="form-label">
              {MILESTONE_FORM[selected_languageCode].MILESTONE_NAME}
            </label>
            <input
              disabled={data.type === "view" || data.type === "edit"}
              {...register("milestone_name", {
                required: "The milestone name field is required.",
              })}
              type="text"
              className={`form-control ${errors.milestone_name ? "is-invalid" : "border-input"
                }`}
            />
            {errors.milestone_name && (
              <span className="error_message">
                {errors.milestone_name.message}
              </span>
            )}
          </div>
        </div>
        <div className="col-md-12">
          <div className="form-group">
            <label className="form-label">
              {MILESTONE_FORM[selected_languageCode].MILESTONE_DATE}
            </label>
            <input
              disabled={data.type === "view" || data.type === "edit"}
              {...register("date", {
                required: "The date field is required.",
              })}
              type="date"
              className={`form-control ${errors.date ? "is-invalid" : "border-input"
                }`}
            />
            {errors.date && (
              <span className="error_message">{errors.date.message}</span>
            )}
          </div>
        </div>
        <div className="col-md-12">
          <div className="form-group">
            <label className="form-label">
              {MILESTONE_FORM[selected_languageCode].MILESTONE_AMOUNT}
            </label>
            <input
              disabled={data.type === "view" || data.type === "edit"}
              {...register("amount", {
                required: "The amount field is required.",
              })}
              type="text"
              className={`form-control ${errors.amount ? "is-invalid" : "border-input"
                }`}
            />
            {errors.amount && (
              <span className="error_message">{errors.amount.message}</span>
            )}
          </div>
        </div>
        <div className="col-md-12">
          <div className="form-group">
            <label className="form-label">
              {MILESTONE_FORM[selected_languageCode].MILESTONE_DESCRIPTION}
            </label>
            <textarea
              disabled={data.type === "view" || data.type === "edit"}
              {...register("description", {
                required: "The description field is required.",
              })}
              className={`form-control h-auto ${errors.description ? "red_borderInput" : "border-input"
                } textArea_height`}
              rows="4"
            />
            {errors.description && (
              <span className="error_message">
                {errors.description.message}
              </span>
            )}
          </div>
        </div>
        {data.type == "edit" ? (
          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {" "}
                {MILESTONE_FORM[selected_languageCode].MILESTONE_STATUS}
              </label>
              <select
                disabled={data.type === "view"}
                {...register("status", {
                  setValueAs: (v) => v,
                })}
                className={`form-control ${errors.option ? "red_borderInput" : "border-input"
                  }`}
              >
                <option value="requested">
                  {MILESTONE_FORM[selected_languageCode].REQUESTED}
                </option>
                <option value="funded">
                  {MILESTONE_FORM[selected_languageCode].FUNDED}
                </option>
                <option value="realesed">
                  {MILESTONE_FORM[selected_languageCode].RELEASED}
                </option>
                <option value="cancelled">
                  {MILESTONE_FORM[selected_languageCode].CANCELED}
                </option>
              </select>
            </div>
          </div>
        ) : (
          ""
        )}

        <div className="col-md-12">
          {(data.type === "edit" || data.type === "add") && (
            <div className="modal-buttonBox">
              <button type="submit" className="theme-btn mt-2">
                {MILESTONE_FORM[selected_languageCode].SUBMIT}
              </button>
            </div>
          )}
        </div>
      </div>
    </form> */}
      <ul className="viewMilestoneList">
        <li className="viewMilesItem">
          <h4> {MILESTONE_FORM[selected_languageCode].MILESTONE_NAME} </h4>
          <h6> {data.resetData.milestone_name} </h6>
        </li>
        <li className="viewMilesItem">
          <h4>
            {" "}
            {data?.resetData?.duration
              ? MILESTONE_FORM[selected_languageCode].TOTAL_HOURS
              : MILESTONE_FORM[selected_languageCode].MILESTONE_DATE}{" "}
          </h4>
          <h6>
            {data.resetData.duration
              ? data.resetData.duration
              : moment(data.resetData?.date, "YYYY-MM-DD").format(
                  "DD MMM YYYY"
                )}{" "}
          </h6>
        </li>

        <li className="viewMilesItem">
          <h4> {MILESTONE_FORM[selected_languageCode].MILESTONE_AMOUNT} </h4>
          <h6> {data.resetData.amount} </h6>
        </li>
        {data.resetData?.time?.days ||
        data.resetData?.time?.hours ||
        data.resetData?.time?.minutes ? (
          <li className="viewMilesItem">
            <h4> {JOB_POST_INPUT_LABLE[selected_languageCode].TIME} </h4>
            <h6>
              {data.resetData?.time?.days} |{data.resetData?.time?.hours} |
              {data.resetData?.time?.minutes}{" "}
            </h6>
          </li>
        ) : (
          ""
        )}
        {data?.resetData?.duration ? (
          <li className="viewMilesItem">
            <h4>
              {" "}
              {INPUT_EDIT_JOB_POST[selected_languageCode]["Total_price"]} (
              {data.resetData.amount} * {data.resetData.duration})
            </h4>
            <h6> {data.resetData.amount * data.resetData.duration} </h6>
          </li>
        ) : (
          ""
        )}

        {data?.resetData?.endDate ? (
          <li className="viewMilesItem">
            <h4> {MILESTONE_FORM[selected_languageCode]["MILESTONE_DATE"]}</h4>
            <h6>
              {" "}
              {moment(data.resetData?.endDate, "YYYY-MM-DD").format(
                "DD MMM YYYY"
              )}{" "}
            </h6>
          </li>
        ) : (
          ""
        )}
        <li className="viewMilesItem">
          <h4>
            {" "}
            {MILESTONE_FORM[selected_languageCode].MILESTONE_DESCRIPTION}{" "}
          </h4>
          <h6>
            {Showdescription
              ? data.resetData.description
              : `${data.resetData.description.substring(0, 50)}${
                  data.resetData.description.length > 50 ? " ..." : ""
                }`}
            {data.resetData.description.length > 50 && (
              <span
                onClick={handleToggle}
                style={{ color: "green", cursor: "pointer" }}
              >
                {Showdescription
                  ? `${JOB_DETAILS_CONTENT[selected_languageCode].LESS}`
                  : `${JOB_DETAILS_CONTENT[selected_languageCode].SHOW_MORE}`}
              </span>
            )}
          </h6>
          {/* <h6> {data.resetData.description} </h6> */}
        </li>
        <li className="viewMilesItem">
          <h4> {MILESTONE_FORM[selected_languageCode].MILESTONE_STATUS} </h4>
          <h6 style={{ textTransform: "capitalize" }}>
            {" "}
            {data?.resetData?.status}{" "}
          </h6>
        </li>
      </ul>
    </>
  );
};

export default Milestone_View_statusChange;
