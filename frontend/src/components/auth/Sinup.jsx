"use client";
import React, { useEffect, useMemo, useState } from "react";
import AuthSwiper from "./AuthSwiper";
import useRequest from "@/hooks/useRequest";
import { useRouter, useSearchParams } from "next/navigation";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { FaRegEye } from "react-icons/fa6";
import { FaRegEyeSlash } from "react-icons/fa6";
import { useForm, Controller } from "react-hook-form";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import Loader from "../Loader";
import Link from "next/link";
import SocialLogin from "../SocialLogin";
import {
  ERR_MESSAGE,
  LABELS,
  SIGNUP_CONTENT,
  LOGIN_CONTENT,
} from "@/utils/constant";
import { useDispatch, useSelector } from "react-redux";
import { getlanguages } from "@/lib/slice/sitefeature";
import { getDataByTerm } from "@/utils/helper";
import { GoogleOAuthProvider } from "@react-oauth/google";
import GooglePlace from "../GooglePlace";

const divStyle = {
  backgroundImage:
    "linear-gradient(360deg, black, transparent), url(assets/img/loginbg.jpg)",
};
const textStyle = {
  textDecoration: "underline",
};
const Sinup = () => {
  const { selected_languageCode, cmspage } = useSelector(
    (state) => state.site_feature
  );

  const googleClientId =
    "928150026752-oh8m6vqmqn19jaq9n288f4tvusbrc6l8.apps.googleusercontent.com";

  const {
    register,
    unregister,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
    control,
  } = useForm();
  const querysearch = useSearchParams();
  const dispatch = useDispatch();
  const [referal_code, setReferalcode] = useState("");
  const [contact, setContact] = useState("");

  const [nextpageForm, setNextPageForm] = useState(1);

  const [countryCode, setCountryCode] = useState("in");
  const [isPassVisible, setIsPassVisible] = useState(false);
  const [isConfPassVisible, setIsConfPassVisible] = useState(false);
  const { request: socialLoginRequest, response: socialLoginResponse } =
    useRequest();
  const [userRole, setuserRole] = useState(false);
  const checkAlreadyData =
    typeof window !== "undefined" &&
    JSON.parse(sessionStorage.getItem("regestiredata"));

  const saveAddressHandler = (address, geoLocation, key) => {
    setValue("address1", address);
  };

  const [personalAddress, setPersonalAddress] = useState("");

  const customOtherLoactionDetailHandler = (postalCode, city, state, key) => {
    setValue("state", state);
    setValue("postal_code", postalCode);
  };
 

  useEffect(() => {
    if (nextpageForm == 2) {
      register("address1", {
        required: "Address line 1 is required",
      });
    } else {
      unregister("address1", {
        required: "Address line 1 is required",
      });
    }
  }, [nextpageForm]);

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

  const router = useRouter();
  const { request, loading, response, error } = useRequest();

  const role = typeof window !== "undefined" && sessionStorage.getItem("role");

  const termconditionSlug = useMemo(() => {
    if (cmspage) {
      return getDataByTerm(cmspage, "term")[0]?.data?.slug;
    }
  }, [cmspage]);

  const privacySlug = useMemo(() => {
    if (cmspage) {
      return getDataByTerm(cmspage, "privacy")[0]?.data?.slug;
    }
  }, [cmspage]);

  const onSubmit = async (data) => {
    if (!role) {
      toast("Please choose a role to sign-up", {
        duration: 3000,
      });
      router.push("/role");
      return;
    }

    sessionStorage.setItem("email", data.email);

   

    if (role === "customer" || (role !== "customer" && nextpageForm === 2)) {
      await request("POST", "user/signup", {
        ...data,
        referal_code,
        contact,
        countryCode,
        role,
        language: selected_languageCode,
      });
    } else {
      setNextPageForm((prevPage) => prevPage + 1);
    }
  };

  useEffect(() => {
    if (
      sessionStorage.getItem("role") === null &&
      !querysearch.get("referal_code")
    ) {
      toast.error("Please select your role");
      sessionStorage.setItem("nextPage", "signup");
      router.push("/role");
    } else {
      setuserRole(sessionStorage.getItem("role"));
      sessionStorage.removeItem("nextPage");
    }
    if (querysearch.get("referal_code")) {
      setReferalcode(querysearch.get("referal_code"));
      sessionStorage.setItem("role", "customer");
    }

    if (response) {
      if (response?.status === true) {
        toast.success(response?.message);
        Cookies.set("otptoken", response?.token);
        Cookies.set("role", userRole);

        router.push("/otpverification");
        const data = getValues();
        sessionStorage.setItem("user_id", response.user._id);
        sessionStorage.setItem(
          "regestiredata",
          JSON.stringify({ ...data, contact, countryCode, role })
        );
      } else {
        if (response?.error_key && response?.error_key == "email") {
          if (role == "provider") {
            setNextPageForm(1);
          }
          setError("email", { message: response?.message });
        } else {
          toast.error(response?.message);
        }
      }
    }
  }, [response, querysearch.get("referal_code")]);

  const validatePasswordMatch = (value) => {
    const password = watch("password");
    return value === password || "Confirm password must be same as password";
  };



  return (
    <>
      {loading && <Loader />}
      <section className="login_wrapper">
        <div className="login_contentBox">
          <div className="container-fluid h-100 p-sm-0">
            <div className="row h-100 align-items-center">
              <AuthSwiper img={"assets/img/loginbg.jpg"} />
              <div className="col-sm-12 col-md-6 col-lg-6">
                <div className="login_sign_up_block">
                  <div className="login_logoBox">
                    <Link href={"/"}>
                      <img src="assets/img/logo.png" alt="" />
                    </Link>
                  </div>
                  <div className="loginTitleBox">
                    <h1 className="login_title">
                      {SIGNUP_CONTENT[selected_languageCode]?.TITLE}
                    </h1>
                    <span className="login_subTitle">
                      <b style={{ color: "#34a853" }}>
                        {role === "provider" ? (
                          <>
                            {SIGNUP_CONTENT[selected_languageCode]?.STEP}{" "}
                            {nextpageForm} -
                          </>
                        ) : (
                          " "
                        )}
                      </b>{" "}
                      {SIGNUP_CONTENT[selected_languageCode]?.DESCRIPTION}
                    </span>
                  </div>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    {role === "provider" && nextpageForm === 1 && (
                      <div className="Login_InputBox">
                        <div className="form-group">
                          <label className="form-label">
                            {LABELS[selected_languageCode]?.BUSSINESS}
                          </label>
                          <input
                            type="text"
                            className={
                              errors.businessName
                                ? "form-control is-invalid"
                                : "form-control border-input"
                            }
                            {...register("businessName", {
                              required:
                                ERR_MESSAGE[selected_languageCode]?.BUSSINESS,
                              setValueAs: (v) => v.trim(),
                              pattern: {
                                value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                message:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                              },
                            })}
                          />
                          <span className="error_message">
                            {errors.businessName?.message}
                          </span>
                        </div>

                        <div className="form-group">
                          <label className="form-label">
                            {LABELS[selected_languageCode]?.FIRST_NAME}
                          </label>
                          <input
                            type="text"
                            className={
                              errors.firstName
                                ? "form-control is-invalid"
                                : "form-control border-input"
                            }
                            {...register("firstName", {
                              required:
                                ERR_MESSAGE[selected_languageCode]?.FIRST_NAME,
                              setValueAs: (v) => v.trim(),
                              pattern: {
                                value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                message:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                              },
                            })}
                          />
                          <span className="error_message">
                            {errors.firstName?.message}
                          </span>
                        </div>

                        <div className="form-group">
                          <label className="form-label">
                            {LABELS[selected_languageCode]?.LAST_NAME}
                          </label>
                          <input
                            type="text"
                            className={
                              errors.lastName
                                ? "form-control is-invalid"
                                : "form-control border-input"
                            }
                            {...register("lastName", {
                              required:
                                ERR_MESSAGE[selected_languageCode]?.LAST_NAME,
                              setValueAs: (v) => v.trim(),
                              pattern: {
                                value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                message:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                              },
                            })}
                          />
                          <span className="error_message">
                            {errors.lastName?.message}
                          </span>
                        </div>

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
                              required:
                                ERR_MESSAGE[selected_languageCode]?.EMAIL,
                              pattern: {
                                value:
                                  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                message: "Invalid email address",
                              },
                              setValueAs: (v) => v.trim(),
                            })}
                          />
                          <span className="error_message">
                            {errors.email?.message}
                          </span>
                        </div>

                        <div className="form-group">
                          <label className="form-label">
                            {LABELS[selected_languageCode]?.CONTACT}
                          </label>
                          <Controller
                            name="contact"
                            control={control}
                            defaultValue=""
                            rules={{
                              required:
                                ERR_MESSAGE[selected_languageCode]?.CONTACT,
                              validate: (value) =>
                                value.length >= 10 || "Phone number is invalid",
                            }}
                            render={({ field }) => (
                              <PhoneInput
                                className="phone_number"
                                country={"us"}
                                value={field.value}
                                onChange={(value, data) => {
                                  setValue("contact", value);
                                  setValue(
                                    "country_flag_code",
                                    data.countryCode
                                  );
                                  setContact(value.slice(data.dialCode.length));
                                  setCountryCode(`+${data.dialCode}`);
                                }}
                                inputProps={{
                                  name: "contact",
                                  required: true,
                                  autoFocus: true,
                                  style: {
                                    paddingLeft: "47px",
                                    background: "white",
                                  },
                                }}
                              />
                            )}
                          />
                          {errors.contact && (
                            <label className="error_message">
                              {errors.contact.message}
                            </label>
                          )}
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
                                required:
                                  ERR_MESSAGE[selected_languageCode]?.PASSWORD,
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
                              className="toggle-password password_icon"
                              onClick={() => setIsPassVisible(!isPassVisible)}
                            >
                              {!isPassVisible ? (
                                <FaRegEye />
                              ) : (
                                <FaRegEyeSlash />
                              )}
                            </span>
                          </div>
                          <span className="error_message">
                            {errors.password?.message}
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
                              id="confirmPassword"
                              {...register("confirmPassword", {
                                required:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.CONFIRM_PASSWORD,
                                validate: validatePasswordMatch,
                                setValueAs: (v) => v.trim(),
                              })}
                            />
                            <span
                              toggle="#confirmPassword"
                              className="toggle-password password_icon"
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
                          <span className="error_message">
                            {errors.confirmPassword?.message}
                          </span>
                        </div>

                        <div className="login_button">
                          <button
                            type="submit"
                            className="btn-primary w-100"
                            disabled={loading}
                          >
                            {SIGNUP_CONTENT[selected_languageCode]?.NEXT_BUTTON}
                          </button>
                        </div>
                      </div>
                    )}

                    {nextpageForm === 2 && (
                      <>
                        <div className="Login_InputBox">
                          <button
                            className="backBtn"
                            onClick={() => {
                              setNextPageForm(1);
                            }}
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14 8H2.33331"
                                stroke="#161D46"
                                stroke-width="1.33333"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                              <path
                                d="M6.66667 12.6667L2 8L6.66667 3.33333"
                                stroke="#161D46"
                                stroke-width="1.33333"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                            </svg>
                          </button>

                          {role === "provider" && (
                            <>
                              <div className="form-group">
                                <label className="form-label">
                                  {
                                    SIGNUP_CONTENT[selected_languageCode]
                                      ?.CONTACT_PERSON_NAME
                                  }
                                </label>
                                <input
                                  type="text"
                                  className={
                                    errors.personname
                                      ? "form-control is-invalid"
                                      : "form-control border-input"
                                  }
                                  {...register("personname", {
                                    required:
                                      ERR_MESSAGE[selected_languageCode]
                                        ?.CONTACT_PERSON_NAME_ERROR,
                                    setValueAs: (v) => v.trim(),
                                    pattern: {
                                      value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                      message:
                                        ERR_MESSAGE[selected_languageCode]
                                          ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                                    },
                                  })}
                                />
                                {errors.personname && (
                                  <span className="error_message">
                                    {errors.personname?.message}
                                  </span>
                                )}
                              </div>

                              <div className="form-group">
                                <label className="form-label">
                                  {
                                    SIGNUP_CONTENT[selected_languageCode]
                                      ?.CONTACT_PERSON_NUMBER
                                  }
                                </label>
                                <Controller
                                  name="contactperson"
                                  control={control}
                                  defaultValue=""
                                  rules={{
                                    required:
                                      ERR_MESSAGE[selected_languageCode]
                                        ?.CONTACT,
                                    validate: (value) =>
                                      value.length >= 10 ||
                                      `${ERR_MESSAGE[selected_languageCode]?.PHONE_NUMBER_VALIDATION}`,
                                  }}
                                  render={({ field }) => (
                                    <PhoneInput
                                      className="phone_number"
                                      country={"us"}
                                      value={field.value}
                                      onChange={(value, data) => {
                                        setValue("contactperson", value);
                                        setValue(
                                          "contactperson_phone",
                                          value.slice(data.dialCode.length)
                                        );
                                        setValue(
                                          "contactperson_country_code",
                                          `+${data.dialCode}`
                                        );
                                        // setContact(
                                        //   value.slice(data.dialCode.length)
                                        // );
                                        // setCountryCode(`+${data.dialCode}`);
                                      }}
                                      inputProps={{
                                        name: "contactperson",
                                        required: true,
                                        autoFocus: true,
                                        style: {
                                          paddingLeft: "47px",
                                          background: "white",
                                        },
                                      }}
                                    />
                                  )}
                                />
                                {errors.contactperson && (
                                  <label className="error_message">
                                    {errors.contactperson?.message}
                                  </label>
                                )}
                              </div>
                              <div className="form-group phone_number">
                                <label className="form-label">
                                  {
                                    SIGNUP_CONTENT[selected_languageCode]
                                      ?.ADDRESS_LINE
                                  }{" "}
                                  1
                                </label>
                                <GooglePlace
                                  saveAddress={saveAddressHandler}
                                  setValue={setValue}
                                  error_cls={
                                    errors.address1
                                      ? "form-control is-invalid"
                                      : "form-control "
                                  }
                                  defaultAddress={personalAddress}
                                  customOtherLoactionDetailHandler={
                                    customOtherLoactionDetailHandler
                                  }
                                  type="personal"
                                />
                               
                                <span className="error_message">
                                  {errors.address1 &&
                                    `${errors.address1.message}`}
                                </span>
                              </div>
                              <div className="form-group">
                                <label className="form-label">
                                  {
                                    SIGNUP_CONTENT[selected_languageCode]
                                      ?.ADDRESS_LINE
                                  }{" "}
                                  2
                                </label>
                                <input
                                  type="text"
                                  className={
                                    errors.AddressLine2
                                      ? "form-control is-invalid"
                                      : "form-control border-input"
                                  }
                                  {...register("address2", {
                                    setValueAs: (v) => v.trim(),
                                  })}
                                />
                                <span className="error_message">
                                  {errors.AddressLine2 &&
                                    errors.AddressLine2.message}
                                </span>
                              </div>
                            </>
                          )}

                          <div className="form-group">
                            <label className="form-label">
                              {SIGNUP_CONTENT[selected_languageCode]?.COUNTRY}
                            </label>
                            <input
                              type="text"
                              className={
                                errors.country
                                  ? "form-control is-invalid"
                                  : "form-control border-input"
                              }
                              {...register("country", {
                                required:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.COUNTRY_NAME_ERROR,
                                setValueAs: (v) => v.trim(),
                                pattern: {
                                  value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                  message:
                                    ERR_MESSAGE[selected_languageCode]
                                      ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                                },
                              })}
                            />
                            {errors.country && (
                              <span className="error_message">
                                {errors.country && errors.country.message}
                              </span>
                            )}
                          </div>

                          <div className="form-group">
                            <label className="form-label">
                              {SIGNUP_CONTENT[selected_languageCode]?.STATE}
                            </label>
                            <input
                              type="text"
                              className={
                                errors.state
                                  ? "form-control is-invalid"
                                  : "form-control border-input"
                              }
                              {...register("state", {
                                required:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.STATE_NAME_ERROR,
                                setValueAs: (v) => v.trim(),
                                pattern: {
                                  value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                  message:
                                    ERR_MESSAGE[selected_languageCode]
                                      ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                                },
                              })}
                            />
                            {errors.state && (
                              <span className="error_message">
                                {errors.state && errors.state.message}
                              </span>
                            )}
                          </div>

                          <div className="form-group">
                            <label className="form-label">
                              {SIGNUP_CONTENT[selected_languageCode]?.CITY}
                            </label>
                            <input
                              type="text"
                              className={
                                errors.city
                                  ? "form-control is-invalid"
                                  : "form-control border-input"
                              }
                              {...register("city", {
                                required:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.CITY_NAME_ERROR,
                                setValueAs: (v) => v.trim(),
                                pattern: {
                                  value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                  message:
                                    ERR_MESSAGE[selected_languageCode]
                                      ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                                },
                              })}
                            />
                            {errors.city && (
                              <span className="error_message">
                                {errors.city && errors.city.message}
                              </span>
                            )}
                          </div>

                          <div className="form-group">
                            <label className="form-label">
                              {
                                SIGNUP_CONTENT[selected_languageCode]
                                  ?.POSTAL_CODE
                              }
                            </label>
                            <input
                              type="text"
                              className={
                                errors.postalcode
                                  ? "form-control is-invalid"
                                  : "form-control border-input"
                              }
                              {...register("postalcode", {
                                // required:
                                //   ERR_MESSAGE[selected_languageCode]
                                //     ?.POSTAL_CODE_ERROR,
                                setValueAs: (v) => v.trim(),
                              })}
                            />
                            {errors.postalcode && (
                              <span className="error_message">
                                {errors.postalcode && errors.postalcode.message}
                              </span>
                            )}
                          </div>

                          <div className="forgot_terms">
                            <div className="form-custom-check">
                              <div className="custom-checkbox">
                                <input
                                  type="checkbox"
                                  className={
                                    errors.accept
                                      ? "form-check-input"
                                      : "form-check-input"
                                  }
                                  id="brand1"
                                  {...register("accept", {
                                    required:
                                      ERR_MESSAGE[selected_languageCode]
                                        ?.ACCEPT,
                                    setValueAs: (v) => v,
                                  })}
                                />
                                <label
                                  className="form-check-label custom-control-label"
                                  htmlFor="brand1"
                                >
                                  {LABELS[selected_languageCode]?.ACCEPT}{" "}
                                  <Link
                                    href={`/cms/${termconditionSlug ?? ""}`}
                                    style={textStyle}
                                    target="_blank"
                                  >
                                    {
                                      SIGNUP_CONTENT[selected_languageCode]
                                        ?.TERMS_AND_CONDITIONS
                                    }
                                  </Link>{" "}
                                  {SIGNUP_CONTENT[selected_languageCode]?.AND}{" "}
                                  <Link
                                    href={`/cms/${privacySlug ?? ""}`}
                                    style={textStyle}
                                    target="_blank"
                                  >
                                    {
                                      SIGNUP_CONTENT[selected_languageCode]
                                        ?.PRIVACY_POLICY
                                    }
                                  </Link>
                                </label>
                              </div>
                              <span className="error_message">
                                {errors.accept && errors.accept.message}
                              </span>
                            </div>
                          </div>

                          <div className="login_button">
                            <button
                              type="submit"
                              className="btn-primary w-100"
                              disabled={loading}
                            >
                              {
                                SIGNUP_CONTENT[selected_languageCode]
                                  ?.SIGNUP_BUTTON
                              }
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                  

                    {role == "customer" ? (
                      <div>
                        <div className="form-group">
                          <label className="form-label">
                            {LABELS[selected_languageCode]?.FIRST_NAME}
                          </label>
                          <input
                            type="text"
                            className={
                              errors.firstName
                                ? "form-control is-invalid"
                                : "form-control border-input"
                            }
                            {...register("firstName", {
                              required:
                                ERR_MESSAGE[selected_languageCode]?.FIRST_NAME,
                              setValueAs: (v) => v.trim(),
                              pattern: {
                                value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                message:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                              },
                            })}
                          />
                          <span className="error_message">
                            {errors.firstName?.message}
                          </span>
                        </div>

                        <div className="form-group">
                          <label className="form-label">
                            {LABELS[selected_languageCode]?.LAST_NAME}
                          </label>
                          <input
                            type="text"
                            className={
                              errors.lastName
                                ? "form-control is-invalid"
                                : "form-control border-input"
                            }
                            {...register("lastName", {
                              required:
                                ERR_MESSAGE[selected_languageCode]?.LAST_NAME,
                              setValueAs: (v) => v.trim(),
                              pattern: {
                                value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                                message:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                              },
                            })}
                          />
                          <span className="error_message">
                            {errors.lastName?.message}
                          </span>
                        </div>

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
                              required:
                                ERR_MESSAGE[selected_languageCode]?.EMAIL,
                              pattern: {
                                value:
                                  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                message: "Invalid email address",
                              },
                              setValueAs: (v) => v.trim(),
                            })}
                          />
                          <span className="error_message">
                            {errors.email?.message}
                          </span>
                        </div>

                        <div className="form-group">
                          <label className="form-label">
                            {LABELS[selected_languageCode]?.CONTACT}
                          </label>
                          <Controller
                            name="contact"
                            control={control}
                            defaultValue=""
                            rules={{
                              required:
                                ERR_MESSAGE[selected_languageCode]?.CONTACT,
                              validate: (value) =>
                                value.length >= 10 || "Phone number is invalid",
                            }}
                            render={({ field }) => (
                              <PhoneInput
                                className="phone_number"
                                country={"us"}
                                value={field.value}
                                onChange={(value, data) => {
                                  setValue("contact", value);
                                  setContact(value.slice(data.dialCode.length));
                                  setCountryCode(`+${data.dialCode}`);
                                }}
                                inputProps={{
                                  name: "contact",
                                  required: true,
                                  autoFocus: true,
                                  style: {
                                    paddingLeft: "47px",
                                    background: "white",
                                  },
                                }}
                              />
                            )}
                          />
                          {errors.contact && (
                            <label className="error_message">
                              {errors.contact.message}
                            </label>
                          )}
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
                                required:
                                  ERR_MESSAGE[selected_languageCode]?.PASSWORD,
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
                              className="toggle-password password_icon"
                              onClick={() => setIsPassVisible(!isPassVisible)}
                            >
                              {!isPassVisible ? (
                                <FaRegEye />
                              ) : (
                                <FaRegEyeSlash />
                              )}
                            </span>
                          </div>
                          <span className="error_message">
                            {errors.password?.message}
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
                              id="confirmPassword"
                              {...register("confirmPassword", {
                                required:
                                  ERR_MESSAGE[selected_languageCode]
                                    ?.CONFIRM_PASSWORD,
                                validate: validatePasswordMatch,
                                setValueAs: (v) => v.trim(),
                              })}
                            />
                            <span
                              toggle="#confirmPassword"
                              className="toggle-password password_icon"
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
                          <span className="error_message">
                            {errors.confirmPassword?.message}
                          </span>
                        </div>
                        <div className="forgot_terms">
                          <div className="form-custom-check">
                            <div className="custom-checkbox">
                              <input
                                type="checkbox"
                                className={
                                  errors.accept
                                    ? "form-check-input"
                                    : "form-check-input"
                                }
                                id="brand1"
                                {...register("accept", {
                                  required:
                                    ERR_MESSAGE[selected_languageCode]?.ACCEPT,
                                  setValueAs: (v) => v,
                                })}
                              />
                              <label
                                className="form-check-label custom-control-label"
                                htmlFor="brand1"
                              >
                                {LABELS[selected_languageCode]?.ACCEPT}{" "}
                                <Link
                                  href={`/cms/${termconditionSlug ?? ""}`}
                                  style={textStyle}
                                  target="_blank"
                                >
                                  {
                                    SIGNUP_CONTENT[selected_languageCode]
                                      ?.TERMS_AND_CONDITIONS
                                  }
                                </Link>{" "}
                                {SIGNUP_CONTENT[selected_languageCode]?.AND}{" "}
                                <Link
                                  href={`/cms/${privacySlug ?? ""}`}
                                  style={textStyle}
                                  target="_blank"
                                >
                                  {
                                    SIGNUP_CONTENT[selected_languageCode]
                                      ?.PRIVACY_POLICY
                                  }
                                </Link>
                              </label>
                            </div>
                            <span className="error_message">
                              {errors.accept && errors.accept.message}
                            </span>
                          </div>
                        </div>

                        <div className="login_button">
                          <button
                            type="submit"
                            className="btn-primary w-100"
                            disabled={loading}
                          >
                            {
                              SIGNUP_CONTENT[selected_languageCode]
                                ?.SIGNUP_BUTTON
                            }
                          </button>
                        </div>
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
                        {
                          SIGNUP_CONTENT[selected_languageCode]
                            ?.ALREADY_HAVE_ACCOUNT
                        }
                        <Link href="/login" className="mx-1">
                          {SIGNUP_CONTENT[selected_languageCode]?.LOGIN_LINK}
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Sinup;
