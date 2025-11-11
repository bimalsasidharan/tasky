import { apis } from "@/apiEndpoints/apis";
import Loader from "@/components/Loader";
import useRequest from "@/hooks/useRequest";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import {
  CUSTOMER_PROFILE_CONTENT,
  LABELS,
  ERR_MESSAGE,
} from "@/utils/constant";
import { useSelector } from "react-redux";

const ChangePassword = () => {
  const {
    register,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
  } = useForm();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [isPassVisible, setIsPassVisible] = useState(false);
  const [isConfiromPassVisible, setIsConfiromPassVisible] = useState(false);
  const [isOldPassVisible, setIsOldPassVisible] = useState(false);
  const { request, response, loading } = useRequest();
  const validatePasswordMatch = (value) => {
    const password = watch("newPassword");
    return value === password || "Confirm password must be same as password";
  };

  const onsubmit = (data) => {
    request("PUT", apis.UPDATEPASSWORD, data);
  };
  const resetValue = () => {
    setValue("oldPassword", "");
    setValue("newPassword", "");
    setValue("confirmPassword", "");
  };
  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        toast.success(response?.message);
        resetValue();
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);

  return (
    <>
      {loading && <Loader />}
      <div className="">
        <form className="form_input_box abs-button">
          <div className="row">
            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.OLD_PASSWORD}{" "}
                  <span className="text-danger">*</span>
                </label>
                <div className="input_iconBox right_password">
                  <input
                    type={isOldPassVisible ? "text" : "password"}
                    className="form-control border-input"
                    id="password"
                    {...register("oldPassword", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.OLD_PASSWORD}`,

                      setValueAs: (v) => v.trim(),
                    })}
                  />
                  <span
                    toggle="#password"
                    className="toggle-password  password_icon"
                    onClick={() => setIsOldPassVisible(!isOldPassVisible)}
                  >
                    {!isOldPassVisible ? <FaRegEye /> : <FaRegEyeSlash />}
                  </span>
                </div>
                <span className="error_message">
                  {errors.oldPassword && `${errors.oldPassword.message}`}
                </span>
              </div>
            </div>
            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.NEW_PASSWORD}{" "}
                  <span className="text-danger">*</span>
                </label>
                <div className="input_iconBox right_password">
                  <input
                    type={isPassVisible ? "text" : "password"}
                    className="form-control border-input"
                    id="password"
                    {...register("newPassword", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.NEW_PASSWORD}`,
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
                    className="toggle-password  password_icon"
                    onClick={() => setIsPassVisible(!isPassVisible)}
                  >
                    {!isPassVisible ? <FaRegEye /> : <FaRegEyeSlash />}
                  </span>
                </div>
                <span className="error_message">
                  {errors.newPassword && `${errors.newPassword.message}`}
                </span>
              </div>
            </div>
            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.CONFIRM_PASSWORD}{" "}
                  <span className="text-danger">*</span>
                </label>
                <div className="input_iconBox right_password">
                  <input
                    type={isConfiromPassVisible ? "text" : "password"}
                    className="form-control border-input"
                    id="password"
                    {...register("confirmPassword", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.CONFIRM_PASSWORD}`,
                      pattern: {
                        value: "",
                        message: "",
                      },
                      validate: validatePasswordMatch,
                      setValueAs: (v) => v.trim(),
                    })}
                  />
                  <span
                    toggle="#password"
                    className="toggle-password  password_icon"
                    onClick={() =>
                      setIsConfiromPassVisible(!isConfiromPassVisible)
                    }
                  >
                    {!isConfiromPassVisible ? <FaRegEye /> : <FaRegEyeSlash />}
                  </span>
                </div>
                <span className="error_message">
                  {errors.confirmPassword &&
                    `${errors.confirmPassword.message}`}
                </span>
              </div>
            </div>
          </div>
          <div className="theme-borderBox">
            <button
              onClick={handleSubmit(onsubmit)}
              type="submit"
              href="#!"
              className="btn-primary theme-btn"
              disabled={loading}
            >
              {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.SAVE}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default ChangePassword;
