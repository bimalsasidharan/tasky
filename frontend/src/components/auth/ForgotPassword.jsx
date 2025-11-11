"use client";
import React, { useEffect } from "react";
import AuthSwiper from "./AuthSwiper";
import { useForm } from "react-hook-form";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Loader from "../Loader";
import Link from "next/link";

import { useSelector } from "react-redux";
import { FORGOT_PASS_CONTENT, LABELS, ERR_MESSAGE } from "@/utils/constant";

const ForgotPassword = () => {
  const {
    register,
    getValues,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm();
  const router = useRouter();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { request, response, loading } = useRequest();
  const previousEmail =
    window !== "undefined" && sessionStorage.getItem("email");
  const onsubmit = (data) => {
    sessionStorage.setItem("email", data.email);
    request("POST", apis.FORGOTPASSWORD, {
      ...data,
      language: selected_languageCode,
    });
  };

  useEffect(() => {
    if (response) {
      if (response.status === true) {
        if (typeof window !== "undefined") {
          sessionStorage.setItem(
            "forgotpasswordInfo",
            JSON.stringify({ id: response?.id })
          );
        }
        toast.success(response.message);
        router.push("/otpverification");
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
              <AuthSwiper img={"assets/img/forgotbg.jpg"} />

              <div className="col-sm-12 col-md-6 col-lg-6">
                <div className="login_sign_up_block">
                  <div className="login_logoBox">
                    <Link href={"/"}>
                      <img src="assets/img/logo.png" alt="" />
                    </Link>
                  </div>
                  <div className="loginTitleBox">
                    <h1 className="login_title">
                      {FORGOT_PASS_CONTENT[selected_languageCode]?.TITLE}
                    </h1>
                    <span className="login_subTitle">
                      {FORGOT_PASS_CONTENT[selected_languageCode]?.DESCRIPTION}
                    </span>
                  </div>
                  <form onSubmit={handleSubmit(onsubmit)}>
                    <div className="Login_InputBox">
                      <div className="form-group">
                        <label className="form-label">
                          {LABELS[selected_languageCode]?.EMAIL}
                        </label>
                        <input
                          type="email"
                          className={
                            errors.email
                              ? "form-control is-invalid"
                              : "form-control border-input"
                          }
                          {...register("email", {
                            required: `${ERR_MESSAGE[selected_languageCode]?.EMAIL}`,
                            pattern: {
                              value:
                                /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                              message: "Invalid email address",
                            },
                            setValueAs: (v) => v.trim(),
                          })}
                        />
                        <span className="error_message">
                          {errors["email"] && `${errors.email.message}`}
                        </span>
                      </div>
                    </div>

                    <div className="login_button mt-5">
                      <button
                        type="submit"
                        className="btn-primary w-100"
                        disabled={loading}
                      >
                        {FORGOT_PASS_CONTENT[selected_languageCode]?.BUTTON}
                      </button>
                    </div>
                  </form>
                  <div className="SwitchBox_SignUp">
                    <p className="Account_Switch">
                      {
                        FORGOT_PASS_CONTENT[selected_languageCode]
                          ?.LOGIN_LINK_BACK
                      }
                      <Link href="/login" className="mx-1">
                        {FORGOT_PASS_CONTENT[selected_languageCode]?.LOGIN}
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

export default ForgotPassword;
