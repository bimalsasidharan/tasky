import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  LABELS,
  MY_PROFILE_CONTENT,
  PROFILE_ABOUT_CONTENT,
  ERR_MESSAGE,
} from "@/utils/constant";
import { useSelector } from "react-redux";
import Loader from "@/components/Loader";
import { ReactTagInput } from "react-tag-input";
import { TagsInput } from "react-tag-input-component";


const AboutForm = ({ info }) => {
  const {
    register,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
  } = useForm();
  const [selected, setSelected] = useState([]);

  const { request, response, loading } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  useEffect(() => {
    if (info) {
      setSelected(info?.skills);
      setValue("description", info.description);
    }
  }, [info]);

  const resetValue = () => {
    if (info) {
      setSelected(info?.skills);
      setValue("description", info.description);
    }
  };
  const onsubmit = (data) => {
    request("POST", apis.ADD_ABOUT_INFO, {
      ...data,
      skills: selected,
      language: selected_languageCode,
    });
  };

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        toast.success(response?.message);
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);
  return (
    <>
      {loading && <Loader />}
      <div className="dash-whiteBox">
        <form className="form_inputBlock" onSubmit={handleSubmit(onsubmit)}>
          <div className="row">
            <div className="col-12">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.BUSSINESS_DESC}{" "}
                  <span className="text-danger">*</span>
                </label>
                <textarea
                  className="form-control border-input textarea_input"
                  id="exampleFormControlTextarea1"
                  rows="3"
                  placeholder={LABELS[selected_languageCode]?.BUSSINESS_DESC}
                  {...register("description", {
                    required: `${ERR_MESSAGE[selected_languageCode]?.BUSSINESS_DESC}`,
                    pattern: {
                      value: "",
                      message: "",
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                ></textarea>
                <span className="error_message">
                  {errors.description && `${errors.description.message}`}
                </span>
              </div>
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.SKILLS}{" "}
                  {/* <span className="text-danger">*</span> */}
                </label>
                <TagsInput
                  value={selected}
                  onChange={setSelected}
                  name="skills"
                  placeHolder="Enter Skills"
                />

                {/* <span className="error_message">
                  {!selected.length &&
                    `${ERR_MESSAGE[selected_languageCode]?.SKILLS_REQUIRED}`}
                </span> */}
              </div>
            </div>
          </div>
          <div className="form_buttonBox">
            <button
              disabled={loading}
              type="submit"
              className="theme_button save-btn"
            >
              {MY_PROFILE_CONTENT[selected_languageCode]?.SAVE}
            </button>
            <button onClick={resetValue} type="button" className="theme_button">
              {MY_PROFILE_CONTENT[selected_languageCode]?.CANCEL}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default AboutForm;
