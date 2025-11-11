"use client";
import React, { useEffect, useState } from "react";
import AuthSwiper from "./AuthSwiper";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import useRequest from "@/hooks/useRequest";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import Loader from "../Loader";
import { apis } from "@/apiEndpoints/apis";
import Cookies from "js-cookie";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { RESET_PASS_CONTENT, LABELS, ERR_MESSAGE } from "@/utils/constant";
import { useSelector } from "react-redux";

const ResetPassword = () => {
  const {
    register,
    formState: { errors },
    watch,
    handleSubmit,
  } = useForm();
  const router = useRouter();
  const { request, response, loading } = useRequest();
  const [isPassVisible, setIsPassVisible] = useState(false);
  const [isConfPassVisible, setIsConfPassVisible] = useState(false);
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  let forgot_passInfo =
    typeof window !== "undefined" &&
    sessionStorage.getItem("forgotpasswordInfo")
      ? JSON.parse(sessionStorage.getItem("forgotpasswordInfo"))
      : "";

  const onsubmit = (data) => {
    request("POST", apis.RESETPASSWORD, {
      ...data,
      userId: forgot_passInfo?.id,
    });
  };

  const validatePasswordMatch = (value) => {
    const password = watch("newPassword");
    return value === password || "Confirm Password do not match";
  };

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        toast.success(response?.message);
        sessionStorage.removeItem("forgotpasswordInfo");
        Cookies.remove("forgotPassword_otpverify");
        router.push("/login");
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);

  return (
    <>
      {loading && <Loader />}
      <section className="login_wrapper">
        <div className="login_contentBox">
          <div className="container-fluid h-100 p-sm-0">
            <div className="row h-100 align-items-center">
              <AuthSwiper img={"assets/img/resetbg.jpg"} />
              <div className="col-sm-12 col-md-6 col-lg-6">
                <div className="login_sign_up_block">
                  <div className="login_logoBox">
                    <Link href={"/"}>
                      <img src="assets/img/logo.png" alt="" />
                    </Link>
                  </div>
                  <div className="loginTitleBox">
                    <h1 className="login_title">
                      {RESET_PASS_CONTENT[selected_languageCode]?.TITLE}
                    </h1>
                    <span className="login_subTitle">
                      {RESET_PASS_CONTENT[selected_languageCode]?.DESCRIPTION}
                    </span>
                  </div>
                  <form onSubmit={handleSubmit(onsubmit)}>
                    <div className="Login_InputBox">
                      <div className="form-group">
                        <label className="form-label">
                          {LABELS[selected_languageCode]?.PASSWORD}
                        </label>
                        <div className="input_iconBox right_password">
                          <input
                            type={isPassVisible ? "text" : "password"}
                            className={
                              errors.newPassword
                                ? "form-control is-invalid login_input"
                                : "form-control border-input login_input"
                            }
                            id="NewPassword"
                            {...register("newPassword", {
                              required: `${ERR_MESSAGE[selected_languageCode]?.NEW_PASSWORD}`,
                              pattern: {
                                value:
                                  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[a-zA-Z\d!@#$%^&*]{8,}$/,
                                message:
                                  "Password must be 8 characters long with at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*).",
                              },
                              setValueAs: (v) => v,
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
                          {errors.newPassword &&
                            `${errors.newPassword.message}`}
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
                              setIsConfPassVisible(!isConfPassVisible)
                            }
                          >
                            {!isConfPassVisible ? (
                              <FaRegEye />
                            ) : (
                              <FaRegEyeSlash />
                            )}
                          </span>
                        </div>
                      </div>
                      <span className="error_message">
                        {errors.confirmPassword &&
                          `${errors.confirmPassword.message}`}
                      </span>
                    </div>

                    <div className="login_button mt-5">
                      <button
                        type="submit"
                        className="btn-primary w-100"
                        disabled={loading}
                      >
                        {RESET_PASS_CONTENT[selected_languageCode]?.BUTTON}
                      </button>
                    </div>
                  </form>

                  <div className="SwitchBox_SignUp">
                    <p className="Account_Switch">
                      <Link href="/login" className="SignUp_select">
                        {RESET_PASS_CONTENT[selected_languageCode]?.LOGIN_LINK}
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ResetPassword;
