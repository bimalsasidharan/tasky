import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import moment from "moment";
import {
  MILESTONE_FORM,
  ERR_MESSAGE,
  JOB_DETAILS_CONTENT,
  JOB_POST_INPUT_LABLE,
  JOBCREATE_FORM_CONTENT,
  INPUT_EDIT_JOB_POST,
  JOB_POST_INPUT_SELECT_LABLE,
} from "@/utils/constant";
import { useSelector } from "react-redux";

const MileStoneForm = ({ data, onHide, addMilestone }) => {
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
    watch,
  } = useForm();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [time, setTime] = useState({
    hours: "",
    minutes: "",
    days: "",
  });

  const validateForm = () => {
    const { days, hours, minutes } = getValues();
    if (!days && !hours && !minutes) {
      setError("days", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
      setError("hours", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
      setError("minutes", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
    } else {
      clearErrors("days");
      clearErrors("hours");
      clearErrors("minutes");
    }
  };

  const onSubmit = (payload) => {

    const payloaddata = {
      description: payload.description,
      amount: payload.amount,
      date: payload?.date,
      milestone_name: payload.milestone_name,
      status: "requested",
      multi_lang_status: JSON.stringify({
        en: "requested",
        ar: "مطلوب",
      }),
      index: payload.index ?? undefined,
      duration: payload.duration,
      time: {
        days: payload.days,
        minutes: payload.minutes,
        hours: payload.hours,
      },
      days: payload.days,
      minutes: payload.minutes,
      hours: payload.hours,
    };

    addMilestone(payloaddata);
    onHide();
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
          duration: data.resetData.duration,
          days: data.resetData.days,
          minutes: data.resetData.minutes,
          hours: data.resetData.hours,

          days: data.resetData?.time?.days,
          minutes: data.resetData?.time?.minutes,
          hours: data.resetData?.time?.hours,
        });
      }
    }
  }, [data, reset]);

  const handleToggle = () => {
    setShowdescription(!Showdescription);
  };


  return (
    <>
      {data.type === "view" ? (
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
          </li>
          {/* <li className="viewMilesItem">
            <h4> {MILESTONE_FORM[selected_languageCode].MILESTONE_STATUS} </h4>
            <h6> milestone 1 </h6>
          </li> */}
        </ul>
      ) : (
        <form className="modal_formBox mt-3" onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-sm-12">
              <div className="form-group">
                <label className="form-label">
                  {" "}
                  {MILESTONE_FORM[selected_languageCode].MILESTONE_NAME}
                  <span className="text-danger">*</span>
                </label>
                <input
                  disabled={data.type === "view"}
                  {...register("milestone_name", {
                    required: ERR_MESSAGE[selected_languageCode].MILESTONE_NAME,
                  })}
                  type="text"
                  className={`form-control ${
                    errors.milestone_name ? "is-invalid" : "border-input"
                  }`}
                />
                {errors.milestone_name && (
                  <span className="error_message">
                    {errors.milestone_name.message}
                  </span>
                )}
              </div>
            </div>
            <div className="col-sm-12">
              <div className="form-group">
                <label className="form-label">
                  {" "}
                  {MILESTONE_FORM[selected_languageCode].MILESTONE_AMOUNT}
                  <span className="text-danger">*</span>
                </label>
                <input
                  disabled={data.type === "view"}
                  {...register("amount", {
                    required:
                      ERR_MESSAGE[selected_languageCode].MILESTONE_AMOUNT,
                  })}
                  type="number"
                  min="0"
                  step="0.01"
                  className={`form-control ${
                    errors.amount ? "is-invalid" : "border-input"
                  }`}
                />
                {errors.amount && (
                  <span className="error_message">{errors.amount.message}</span>
                )}
              </div>
            </div>
            {JSON.parse(data?.job_quote)["en"] == "Hourly" && (
              <>
                <div className="col-sm-6">
                  <div className="form-group">
                    <label className="form-label">
                      {" "}
                      {JOB_POST_INPUT_LABLE[selected_languageCode].DURATION}
                      <span className="text-danger">*</span>
                    </label>
                    <div className="position-relative">
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        className={
                          errors.duration
                            ? "form-control is-invalid"
                            : "form-control border-input"
                        }
                        placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].DURATION}`}
                        {...register("duration", {
                          pattern: {
                            value: /^\d{1,9}(\.\d{0,2})?$/, // Regex to allow max 9 digits before the decimal and max 2 digits after
                            message:
                              JOBCREATE_FORM_CONTENT[selected_languageCode]
                                .DECIMAL_ERROR,
                          },
                          required:
                            JOB_POST_INPUT_LABLE[selected_languageCode]
                              .DURATION_IS_REQUIRED,

                          setValueAs: (v) => v,
                        })}
                      />
                      <span className="error_message">
                        {errors.duration && `${errors.duration.message}`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="col-sm-6">
                  {/* {watch("duration") && watch("amount") && ( */}
                  <div className="form-group">
                    {" "}
                    <label className="form-label">
                      {
                        INPUT_EDIT_JOB_POST[selected_languageCode][
                          "Total_price"
                        ]
                      }
                    </label>
                    <input
                      placeholder={
                        INPUT_EDIT_JOB_POST[selected_languageCode][
                          "Total_price"
                        ]
                      }
                      disabled
                      value={watch("duration") * watch("amount")}
                      type="number"
                      min="0"
                      step="0.01"
                      className={`form-control ${
                        errors.amount ? "is-invalid" : "border-input"
                      }`}
                    />
                  </div>
                  {/* )} */}
                </div>
                <div className="col-sm-12">
                  <div className="form-group">
                    <label className="form-label">
                      {" "}
                      {JOB_POST_INPUT_LABLE[selected_languageCode].TIME}
                      <span className="text-danger">*</span>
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
                          validate: validateForm,
                          onChange: (e) => {
                            const isNumber = (value) =>
                              !isNaN(Number(value)) && value.trim() !== "";
                           
                            if (isNumber(e.target.value)) {
                              setValue("days", e.target.value);
                            } else {
                              setValue("days", "");
                            }
                          },
                        })}
                        type="text"
                        className="form-control"
                        placeholder={
                          JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                            .DAYS
                        }
                      />
                      <input
                        value={time.hours}
                        {...register("hours", {
                          validate: validateForm,
                          onChange: (e) => {
                            if (parseInt(e.target.value) <= 23) {
                              setTime({
                                ...time,
                                hours: e.target.value,
                              });
                              setValue("hours", e.target.value);
                            }
                            if (e.target.value == "") {
                              setTime({
                                ...time,
                                hours: e.target.value,
                              });
                              setValue("hours", e.target.value);
                            }
                          },
                        })}
                        type="text"
                        className="form-control"
                        placeholder={
                          JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                            .HOURS
                        }
                      />
                      <input
                        value={time.minutes}
                        {...register("minutes", {
                          validate: validateForm,
                          onChange: (e) => {
                            if (parseInt(e.target.value) <= 59) {
                              setTime({
                                ...time,
                                minutes: e.target.value,
                              });
                              setValue("minutes", e.target.value);
                            }
                            if (e.target.value == "") {
                              setTime({
                                ...time,
                                minutes: e.target.value,
                              });
                              setValue("minutes", e.target.value);
                            }
                          },
                        })}
                        type="text"
                        className="form-control"
                        placeholder={
                          JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                            .MINUTES
                        }
                      />
                    </div>
                    <span className="error_message">
                      {(errors.days || errors.hours || errors.minutes) &&
                        ERR_MESSAGE[selected_languageCode].ONE_FIELD}
                    </span>
                  </div>
                </div>
              </>
            )}

            {JSON.parse(data?.job_quote)["en"] == "Fixed" && (
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {" "}
                    {MILESTONE_FORM[selected_languageCode].MILESTONE_DATE}
                    <span className="text-danger">*</span>
                  </label>
                  <input
                    disabled={data.type === "view"}
                    {...register("date", {
                      required:
                        ERR_MESSAGE[selected_languageCode].MILESTONE_DATE,
                    })}
                    type="date"
                    min={`${new Date().toISOString().split("T")[0]}`}
                    className={`form-control ${
                      errors.date ? "is-invalid" : "border-input"
                    }`}
                  />
                  {errors.date && (
                    <span className="error_message">{errors.date.message}</span>
                  )}
                </div>
              </div>
            )}

            <div className="col-md-12">
              <div className="form-group">
                <label className="form-label">
                  {" "}
                  {MILESTONE_FORM[selected_languageCode].MILESTONE_DESCRIPTION}
                  <span className="text-danger">*</span>
                </label>
                <textarea
                  disabled={data.type === "view"}
                  {...register("description", {
                    required:
                      ERR_MESSAGE[selected_languageCode].MILESTONE_DESCRIPTION,
                    validate: (value) => {
                      const wordCount = value.trim().split(/\s+/).length;
                      return (
                        wordCount <= 250 ||
                        JOB_POST_INPUT_LABLE[selected_languageCode].WORD_LIMIT
                      );
                    },
                  })}
                  className={`form-control h-auto ${
                    errors.description ? "red_borderInput" : "border-input"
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
        </form>
      )}
    </>
  );
};

export default MileStoneForm;
