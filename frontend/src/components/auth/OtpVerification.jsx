"use client";
import React, { useState, useEffect, useRef } from "react";
import AuthSwiper from "./AuthSwiper";
import OtpSuccessModal from "../Modals/ConfirmationModal";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import OtpInput from "react-otp-input";
import jwt from "jsonwebtoken";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Loader from "../Loader";
import { useSelector } from "react-redux";
import { OTP_CONTENT, ERR_MESSAGE } from "@/utils/constant";
import Link from "next/link";
import { CiEdit } from "react-icons/ci";
import CommanModal from "../Modals/CommanModal";
import { set, useForm } from "react-hook-form";

const OtpVerification = () => {
  const [open, setOpen] = useState(false);
  const [modalShow, setModalShow] = useState(false);

  const [error, setError] = useState(false);
  const router = useRouter();
  const [count, setCount] = useState(30);
  const [email, setEmail] = useState("example@gmail.com");
  const [otp, setOtp] = useState();
  const token = Cookies.get("otptoken");
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const {
    register,
    getValues,

    formState: { errors },
    handleSubmit,
    setValue,
    watch,
    control,
    resetField,
  } = useForm();

  let forgot_passInfo =
    typeof window !== "undefined" &&
    sessionStorage.getItem("forgotpasswordInfo")
      ? JSON.parse(sessionStorage.getItem("forgotpasswordInfo"))
      : "";
  let storedEmail =
    typeof window !== "undefined" && sessionStorage.getItem("email")
      ? sessionStorage.getItem("email")
      : "";
  useEffect(() => {
    if (storedEmail !== email) {
      setEmail(storedEmail);
    }
  }, [storedEmail]);

  const { request, response, loading } = useRequest();
  const {
    request: emailEditrequest,
    response: emailEditresponse,
    loading: emailEditLoading,
  } = useRequest();

  const {
    request: resendOtpRequest,
    response: resendOtpResponse,
    loading: resendOtpLoading,
  } = useRequest();

  let decode = jwt.decode(token);

  useEffect(() => {
    const counter = setInterval(() => {
      if (count > 0) {
        setCount((prevCount) => prevCount - 1);
      }
    }, [1000]);

    return () => clearInterval(counter);
  }, [count]);

  const verifyOtp = async () => {
    if (!otp) {
      return setError(true);
    }

    if (token) {
      request("POST", apis.CONTACTVERIFICATION, {
        userId: decode?.id,
        otp,
        language: selected_languageCode,
      });
    } else {
      request("POST", apis.VERIFYRESETOTP, {
        userId: forgot_passInfo?.id,
        otp,
        language: selected_languageCode,
      });
    }
  };

  const resendOtp = async () => {
    if (count == 0) {
      resendOtpRequest("POST", apis.RESENDOTP, {
        id: token ? decode?.id : forgot_passInfo?.id,
        type: token ? "contactVerify" : "forgotpassword",
        language: selected_languageCode,
      });
      setOtp(0);
      setCount(30);
    }
  };

  useEffect(() => {
    if (resendOtpResponse) {
      if (resendOtpResponse.status === true) {
        toast.success(resendOtpResponse?.message);
        typeof window !== "undefined" && sessionStorage.removeItem("email");
      } else {
        toast.error(resendOtpResponse?.message);
        setCount(0);
      }
    }
  }, [resendOtpResponse]);

  useEffect(() => {
    if (emailEditresponse) {
      if (emailEditresponse.status === true) {
        setCount(30);
        toast.success(emailEditresponse?.message);
        setModalShow(false);
      } else {
        toast.error(emailEditresponse?.message);
        setCount(0);
      }
    }
  }, [emailEditresponse]);

  useEffect(() => {
    if (response) {
      if (response.status === true) {
        if (token) {
          Cookies.remove("otptoken");
          Cookies.set("token", response?.data);
          typeof window !== "undefined" && sessionStorage.removeItem("role");
          typeof window !== "undefined" &&
            sessionStorage.removeItem("regestiredata");
          let afterloginRedirectUrl =
            typeof window !== "undefined" &&
            sessionStorage.getItem("afterloginRedirectUrl");
          router.push(
            afterloginRedirectUrl ? afterloginRedirectUrl : "/my-profile"
          );
          router.refresh();
          typeof window !== "undefined" &&
            sessionStorage.removeItem("afterloginRedirectUrl");
        } else {
          Cookies.set("forgotPassword_otpverify", "true");
          router.push("/resetpassword");
        }
        toast.success(response?.message);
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
              <AuthSwiper img={"assets/img/otpbg.jpg"} />
              <div className="col-sm-12 col-md-6 col-lg-6">
                <div className="login_sign_up_block">
                  <div className="login_logoBox">
                    <Link href={"/"}>
                      <img src="assets/img/logo.png" alt="" />
                    </Link>
                  </div>
                  <div className="loginTitleBox">
                    <h1 className="login_title">
                      {OTP_CONTENT[selected_languageCode]?.TITLE}
                    </h1>

                    <span className="login_subTitle">
                      {OTP_CONTENT[selected_languageCode]?.DESCRIPTION}
                      {email ? (
                        <>
                          {email}
                          {token ? (
                            <a
                              href=""
                              onClick={(e) => {
                                e.preventDefault();
                                setModalShow(true);
                              }}
                            >
                              <CiEdit size={30} />
                            </a>
                          ) : (
                            <Link href="/forgotpassword">
                              <CiEdit size={30} />
                            </Link>
                          )}
                        </>
                      ) : null}
                    </span>

                   
                  </div>
                  <div className="Login_InputBox">
                    <div className="form-group">
                      <div className="otp-block">
                        <div className="otpRow otp_verification">
                          <OtpInput
                            inputStyle={{
                              width: "90px", 
                              textAlign: "center",
                              height: "90px", 
                              fontSize: "24px",
                              gap: "30px",
                            }}
                            value={otp}
                            otpType="number"
                            onChange={(val) => {
                              setOtp(val);
                              setError(false);
                            }}
                            numInputs={4}
                            renderSeparator={
                              <span>
                                <div style={{ width: "25px" }}></div>
                              </span>
                            }
                            renderInput={(props) => (
                              <input
                                {...props}
                                className="otp form-control dark-form-control"
                                type="text"
                              />
                            )}
                          />
                        </div>
                        <span className="error_message">
                          {error &&
                            `${OTP_CONTENT[selected_languageCode]?.ERR}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="login_button mt-5">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary w-100 font-['#414342']"
                  
                      onClick={() => {
                        verifyOtp();
                      }}
                    >
                      {OTP_CONTENT[selected_languageCode]?.BUTTON}
                    </button>
                  </div>
                  {count > 0 ? (
                    <div className="timer">
                      ({count} {OTP_CONTENT[selected_languageCode]?.TIME_LEFT})
                    </div>
                  ) : (
                    ""
                  )}

                  <div className="SwitchBox_SignUp">
                    <p className="Account_Switch resend-otp">
                      {OTP_CONTENT[selected_languageCode]?.DIDNT_RECEIVE}{" "}
                      <a
                        style={{
                          color:
                            count > 0
                              ? "#919b94"
                              : "var(--theme-primary-green-color)",
                        }}
                        onClick={resendOtp}
                        disabled={count == 0 ? false : true}
                        // href={count > 0 ? "" : "#!"}
                        role="button"
                      >
                        {OTP_CONTENT[selected_languageCode]?.LINK}
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* <OtpSuccessModal /> */}
      {open && <OtpSuccessModal />}
      {modalShow && (
        <CommanModal
          type={"edit-email"}
          show={modalShow}
          request={emailEditrequest}
          apiType="POST"
          api={apis.EMAIL_EDIT}
          data={modalShow}
          loading={emailEditLoading}
          register={register}
          email={email}
          emailHandlechange={(e) => {
            setEmail(e.target.value);
          }}
          errors={errors}
        
          onHide={() => {
            setModalShow(false);
            setEmail(storedEmail);
          }}
        />
      )}
    </>
  );
};

export default OtpVerification;
