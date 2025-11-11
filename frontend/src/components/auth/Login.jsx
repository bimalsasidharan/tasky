"use client";
import React, { useEffect, useState } from "react";
import AuthSwiper from "./AuthSwiper";
import useRequest from "@/hooks/useRequest";
import { useForm } from "react-hook-form";
import { apis } from "@/apiEndpoints/apis";
import axiosInstance from "@/utils/AxiosInstance";
import { toast } from "react-hot-toast";
import SocialLogin from "../SocialLogin";
import { ERR_MESSAGE, LABELS, LOGIN_CONTENT } from "@/utils/constant";
import Link from "next/link";
import { useRouter, redirect } from "next/navigation";
import Cookies from "js-cookie";
import Loader from "../Loader";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { getlanguages } from "@/lib/slice/sitefeature";
import { useDispatch, useSelector } from "react-redux";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { getUserProfile } from "@/lib/slice/auth";

const divStyle = {
  backgroundImage:
    "linear-gradient(360deg, black, transparent), url(assets/img/loginbg.jpg)",
};
const Login = () => {
  const { user } = useSelector((state) => state.auth);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const {
    register,
    setValue,
    formState: { errors },
    handleSubmit,
  } = useForm();

  const dispatch = useDispatch();
  const googleClientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SCERET_KEY ||
    "928150026752-oh8m6vqmqn19jaq9n288f4tvusbrc6l8.apps.googleusercontent.com";
  const [isPassVisible, setIsPassVisible] = useState(false);

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userRole, setuserRole] = useState(false);
  const { request: socialLoginRequest, response: socialLoginResponse } =
    useRequest();

  useEffect(() => {
    if (socialLoginResponse) {
      if (socialLoginResponse?.status) {
        Cookies.remove("otptoken");
        Cookies.set("token", socialLoginResponse.data?.token);
        toast.success(socialLoginResponse.message);
        router.push("/my-profile");
      } else {
        toast.error(socialLoginResponse?.message);
      }
    }
  }, [socialLoginResponse]);

  useEffect(() => {
    const role = sessionStorage.getItem("role");
    setuserRole(role);
    if (!role) {
      toast.error("Please select your role");
      sessionStorage.setItem("nextPage", "login");
      router.push("/role");
    } else {
      sessionStorage.removeItem("nextPage");
      const userEmail = Cookies.get("userEmail");
      const password = Cookies.get("password");

      if (userEmail) {
        setValue("email", userEmail);
      }
      if (password) {
        setValue("password", password);
      }
    }
  }, []);

  const login = async (payload) => {
    const role = sessionStorage.getItem("role");
    setuserRole(role);
    if (!role) {
      toast.error("Please Select Your Role");
      router.push("/role");
      return;
    }

    if (payload.remember_me) {
      Cookies.set("userEmail", payload.email);
      Cookies.set("password", payload.password);
    }

    setLoading(true);

    try {
      const response = await axiosInstance.post(apis.LOGIN, {
        ...payload,
        role,
        language: selected_languageCode,
      });
      setLoading(false);

      if (response.data?.status === false) {
        if (response.data?.type === "not_verified") {
          toast.error(response.data?.message);
          Cookies.set("otptoken", response.data?.token);
          sessionStorage.setItem("email", response.data?.users?.email);
          router.push("/otpverification");
        } else {
          toast.error(response.data?.message);
        }
      } else {
        Cookies.set("token", response.data?.data?.token);
        Cookies.set("role", userRole);
        toast.success(response.data?.message);
        let afterloginRedirectUrl =
          typeof window !== "undefined" &&
          sessionStorage.getItem("afterloginRedirectUrl");
        window.location.href = afterloginRedirectUrl
          ? afterloginRedirectUrl
          : "/my-profile";
       
        router.refresh();
      }
    } catch (err) {
      setLoading(false);

      toast.error(
        err?.response?.data?.message ?? "An error occurred. Please try again."
      );
    }
  };

  return (
    <>
      {loading && <Loader />}
      <section className="login_wrapper">
        <div className="login_contentBox">
          <div className="container-fluid h-100 p-sm-0">
            <div className="row h-100 align-items-center">
              <AuthSwiper img={"/assets/img/loginbg.jpg"} />
              <div className="col-sm-12 col-md-6 col-lg-6">
                <div className="login_sign_up_block">
                  <div className="login_logoBox">
                    <Link href={"/"}>
                      <img src="assets/img/logo.png" alt="" />
                    </Link>
                  </div>
                  <div className="loginTitleBox">
                    <h1 className="login_title">
                      {LOGIN_CONTENT[selected_languageCode]?.TITLE}
                    </h1>
                    <span className="login_subTitle">
                      {LOGIN_CONTENT[selected_languageCode]?.DESCRIPTION}
                    </span>
                  </div>
                  <form onSubmit={handleSubmit(login)}>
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
                              message: `${ERR_MESSAGE[selected_languageCode]?.INVALID_EMAIL}`,
                            },
                            setValueAs: (v) => (v ? v.trim() : v),
                          })}
                        />
                        <span className="error_message">
                          {errors["email"] && `${errors.email.message}`}
                        </span>
                      </div>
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
                              required: `${ERR_MESSAGE[selected_languageCode]?.PASSWORD}`,
                              pattern: {
                                value: "",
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
                          <span className="error_message">
                            {errors["password"] && `${errors.password.message}`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="forgot_terms">
                      <div>
                        <div className="form-custom-check">
                          <div className="custom-checkbox">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id="brand1"
                              {...register("remember_me", {
                                setValueAs: (v) => v,
                              })}
                            />
                            <label
                              className="form-check-label custom-control-label"
                              htmlFor="brand1"
                            >
                              {
                                LOGIN_CONTENT[selected_languageCode]
                                  ?.REMEMBER_ME
                              }
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="forget_passwordBox">
                        <Link href="/forgotpassword" className="forget_pass ">
                          {
                            LOGIN_CONTENT[selected_languageCode]
                              ?.FORGOT_PASSWORD
                          }
                        </Link>
                      </div>
                    </div>
                    <div className="login_button">
                      <button
                        disabled={loading}
                        type="submit"
                        className="btn-primary w-100"
                      >
                        {LOGIN_CONTENT[selected_languageCode]?.BUTTON}
                      </button>
                    </div>
                  </form>

                  {userRole == "customer" ? (
                    <div>
                      <div className="login-with">
                        <span>
                          {LOGIN_CONTENT[selected_languageCode]?.LOGIN_OPTION}
                        </span>
                      </div>

                      <div className="social-login">
                        <GoogleOAuthProvider clientId={googleClientId}>
                          <SocialLogin request={socialLoginRequest} />
                        </GoogleOAuthProvider>
                      </div>
                    </div>
                  ) : (
                    ""
                  )}

                  <div className="SwitchBox_SignUp">
                    <p className="Account_Switch">
                      {LOGIN_CONTENT[selected_languageCode]?.DONT_HAVE_ACCOUNT}
                      <Link href="/signup" className="mx-1">
                        {LOGIN_CONTENT[selected_languageCode]?.SIGNUP_LINK}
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

export default Login;
