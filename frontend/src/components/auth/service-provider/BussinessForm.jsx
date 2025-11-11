"use client";
import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import toast from "react-hot-toast";
import { getUserProfile } from "@/lib/slice/auth";
import { useDispatch, useSelector } from "react-redux";
import { LABELS, MY_PROFILE_CONTENT, ERR_MESSAGE } from "@/utils/constant";
import Loader from "@/components/Loader";

import GooglePlace from "../../GooglePlace.jsx";

const BussinessForm = ({ info, image }) => {
  const {
    register,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
  } = useForm();
  const { request, response, loading } = useRequest();
  const [countryCode, setCountryCode] = useState("in");
  const [previousLatitude, setPreviousLatitude] = useState(null);
  const [contact, setContact] = useState("");
  const [previousLongitude, setPreviousLongitude] = useState(null);
  const [imagePreview, setImagePreview] = useState("/assets/img/userdummy.png");
  const [defualtVal, setdefualtVal] = useState("");
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { selected_languageCode } = useSelector((state) => state.site_feature);


  function setFormValue(info, image) {
    setValue("businessName", info?.businessName);
    setValue(
      "email",
      info?.bussiness_email ? info?.bussiness_email : info?.email
    );
    setValue("address1", info?.address1);
    setValue("address2", info?.address2);
    if (image?.profilePic) {
      setImagePreview(image?.profilePic);
    }
    setValue("country", info?.country);
    setValue("country_flag_code", info?.country_flag_code);
    setValue("city", info?.city);
    setValue("longitude", info?.location?.coordinates?.[0]);
    setValue("latitude", info?.location?.coordinates?.[1]);

    setValue("postalcode", info?.postalcode);
  }

  const resetValue = () => {
    setFormValue(info, image);
  };

  useEffect(() => {
    if (info || image) {
      setFormValue(info, image);
    }
  }, [info, image]);

  useEffect(() => {
    register("address1", {
      required: "Address line 1 is required",
    });
  }, []);


  const onsubmit = (data) => {
    const formdata = new FormData();
    formdata.append("businessName", data?.businessName);
    formdata.append("address1", data?.address1);
    formdata.append("address2", data?.address2);
    formdata.append("email", data?.email);
    formdata.append("country", data?.country);
    formdata.append("country_flag_code", data?.country_flag_code);
    formdata.append("city", data?.city);
    formdata.append("postalcode", data?.postalcode);

    if (data?.latitude) {
      formdata.append("latitude", data?.latitude);
      setPreviousLatitude(data?.latitude); 
    } else {
      formdata.append("latitude", previousLatitude);
    }

    if (data?.longitude) {
      formdata.append("longitude", data?.longitude);
      setPreviousLongitude(data?.longitude); 
    } else {
      formdata.append("longitude", previousLongitude);
    }

    formdata.append("profilePic", data?.profilePic && data?.profilePic[0]);
    formdata.append("language", selected_languageCode);
    request("POST", apis.ADD_BUSSINESS_INFO, formdata);
  };

  const saveAddressHandler = (address, geoLocation, key) => {
    setValue("address1", address);
  };
  const customOtherLoactionDetailHandler = (postalCode, city, state, key) => {
    setValue("state", state);
    setValue("postal_code", postalCode);
  };

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        setFormValue(response?.data?.data, response?.data?.profilePic);
        toast.success(response?.message);
        dispatch(getUserProfile());
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);

  return (
    <>
      {loading && <Loader />}
      <div className="dash-whiteBox">
        <form className="form_input_box" onSubmit={handleSubmit(onsubmit)}>
          <div className="row">
            <div className="col-sm-12 col-xl-6">
              <div className="form-group ">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.BUSSINESS}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control border-input"
                  {...register("businessName", {
                    required: `${ERR_MESSAGE[selected_languageCode]?.BUSSINESS}`,
                    pattern: {
                      value: "",
                      message: "",
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                />
                <span className="error_message">
                  {errors.businessName && `${errors.businessName.message}`}
                </span>
              </div>
            </div>
            <div className="col-sm-12 col-xl-6">
              <div className="form-group ">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.EMAIL}{" "}
                  <span className="text-danger">*</span>
                </label>
                <div className="position-relative">
                  <input
                    type="email"
                    className="form-control border-input padding-right"
                    {...register("email", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.EMAIL}`,
                      pattern: {
                        value: "",
                        message: "",
                      },
                      setValueAs: (v) => v.trim(),
                    })}
                    disabled
                  />
                </div>
                <span className="error_message">
                  {errors.email && `${errors.email.message}`}
                </span>
              </div>
            </div>

            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.ADDRESS} 1{" "}
                  <span className="text-danger">*</span>
                </label>
                <div className="row rowGap">
                  <div className="col-md-12 col-xxl-12 phone_number mb-0">
                    <GooglePlace
                      saveAddress={saveAddressHandler}
                      setValue={setValue}
                      defaultAddress={info?.address1}
                      customOtherLoactionDetailHandler={
                        customOtherLoactionDetailHandler
                      }
                      type="personal"
                      error_cls={
                        errors.address1
                          ? "form-control is-invalid"
                          : "form-control "
                      }
                    />

                    <span className="error_message">
                      {errors.address1 && `${errors.address1.message}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label ">
                  {LABELS[selected_languageCode]?.COUNTRY}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control border-input"
                  {...register("country", {
                    required: `${ERR_MESSAGE[selected_languageCode]?.COUNTRY}`,
                    pattern: {
                      value: "",
                      message: "",
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                />
                <span className="error_message">
                  {errors.country && `${errors.country.message}`}
                </span>
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.CITY}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control border-input"
                  {...register("city", {
                    required: `${ERR_MESSAGE[selected_languageCode]?.CITY}`,
                    pattern: {
                      value: "",
                      message: "",
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                />
                <span className="error_message">
                  {errors.city && `${errors.city.message}`}
                </span>
              </div>
            </div>
            <div className="col-md-6 mb-0">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.POSTAL_CODE}{" "}
                </label>
                <input
                  type="number"
                  className="form-control border-input"
                  {...register("postalcode", {
                    pattern: {
                      value: "",
                      message: "",
                    },
                    setValueAs: (v) => v,
                  })}
                />
                <span className="error_message">
                  {errors.postalcode && `${errors.postalcode.message}`}
                </span>
              </div>
            </div>
            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.ADDRESS} 2{" "}
                </label>
                <div className="row rowGap">
                  <div className="col-md-12 col-xxl-12 mb-0">
                    <input
                      type="text"
                      className="form-control border-input"
                      {...register("address2", {
                        pattern: {
                          value: "",
                          message: "",
                        },
                        setValueAs: (v) => v.trim(),
                      })}
                    />
                    <span className="error_message">
                      {errors.address2 && `${errors.address2.message}`}
                    </span>
                  </div>
                </div>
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

export default BussinessForm;
