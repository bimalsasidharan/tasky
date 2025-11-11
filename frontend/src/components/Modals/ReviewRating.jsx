import React, { useEffect } from "react";
import Rating from "@mui/material/Rating";
import { useForm, Controller } from "react-hook-form";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import toast from "react-hot-toast";
import { useParams } from "next/navigation";
import { ERR_MESSAGE, JOB_DETAILS_CONTENT } from "@/utils/constant";
import { useSelector } from "react-redux";

const ReviewRating = (props) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    register,
    getValues,
    reset,
  } = useForm();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  // const { request, response, loading } = useRequest();
  const params = useParams();
  const onSubmit = (data) => {
    let { request, apiType, api, data: datas } = props;
    request(apiType, api, {
      ...data,
      job_id: params.id ?? datas.id,
      language: selected_languageCode,
    });


  };




  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="ratingFormBlock mt-3">
        {/* <h3>{JOB_DETAILS_CONTENT[selected_languageCode].RATING_POPUP}</h3> */}
        <div className="rating_starBox">
          <div className="form-group">
            <label className="form-label" htmlFor="rating">
              {JOB_DETAILS_CONTENT[selected_languageCode].RATE}
            </label>
            <div className="rating_star_box">
              <Controller
                name="rating"
                control={control}
                rules={{
                  required: `${ERR_MESSAGE[selected_languageCode]?.RATING}`,
                }}
                defaultValue={null}
                render={({ field: { onChange, value } }) => (
                  <Rating
                    className="rating_star_input"
                    value={value}
                    onChange={(event, newValue) => onChange(newValue)}
                    size="large"
                  />
                )}
              />
            </div>
          </div>
        </div>
        <span className="error_message">
          {errors.rating && errors.rating.message}
        </span>

        <div className="form-group">
          <label htmlFor="review" className="form-label">
            {JOB_DETAILS_CONTENT[selected_languageCode].YOUR_REVIEW}
          </label>
          <textarea
            className="form-control minHeightText"
            id="review"
            {...register("review", { required: "Review is required" })}
            cols="30"
            rows="10"
          />
          <span className="error_message">
            {errors.review && errors.review.message}
          </span>
        </div>
        <div className="modal-buttonBox">
          <button
            type="submit"
            className="theme-btn w-100"
            disabled={props.loading}
          >
            {props.loading
              ? "Submitting..."
              : `${JOB_DETAILS_CONTENT[selected_languageCode].SUBMIT}`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewRating;
