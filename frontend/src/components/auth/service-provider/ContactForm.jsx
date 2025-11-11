import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { LABELS, MY_PROFILE_CONTENT, ERR_MESSAGE } from "@/utils/constant";
import { useDispatch, useSelector } from "react-redux";
import Loader from "@/components/Loader";
import { getUserProfile } from "@/lib/slice/auth";

const ContactForm = ({ info }) => {
  const {
    register,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
    control,
  } = useForm();
  const dispatch = useDispatch();

  const [countryCode, setCountryCode] = useState("in");
  const [contact, setContact] = useState("");
  const [defualtVal, setdefualtVal] = useState("true");
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { request, response, loading } = useRequest();
  useEffect(() => {
    if (info) {
      setValue("name", info.name);
      setValue("contact", info.phone_number);
      setdefualtVal(info.phone_number ?? true);
    }
  }, [info]);

  const resetValue = () => {
    setValue("name", info.name);
    setValue("contact", info.phone_number);
    setdefualtVal(info.phone_number ?? true);
  };
  const onsubmit = (data) => {
    request("POST", apis.ADD_CONTACTPERSON_INFO, {
      name: data.name,
      phone_number: data.contact,
    });
  };

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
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
        <form className="form_inputBlock" onSubmit={handleSubmit(onsubmit)}>
          <div className="row">
            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.NAME}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control border-input"
                  {...register("name", {
                    required: `${ERR_MESSAGE[selected_languageCode]?.NAME}`,
                    pattern: {
                      value: "",
                      message: "",
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                />
                <span className="error_message">
                  {errors.name && `${errors.name.message}`}
                </span>
              </div>
            </div>
            {/* <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  className="form-control border-input"
                  {...register("phone_number", {
                    required: "This Field is required",
                    pattern: {
                      value: "",
                      message: "",
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                />
              </div>
            </div> */}
            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.CONTACT}{" "}
                  <span className="text-danger">*</span>
                </label>

                <Controller
                  name="contact"
                  control={control}
                  defaultValue=""
                  rules={{
                    required: `${ERR_MESSAGE[selected_languageCode]?.CONTACT}`,
                    validate: (value) =>
                      value.length >= 10 || "Phone number is invalid",
                  }}
                  render={({ field }) => (
                    <PhoneInput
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
                        style: { paddingLeft: "47px" },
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

export default ContactForm;
