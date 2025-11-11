"use client";
import CryptoJS from "crypto-js";

import {
  JOBCREATE_FORM_CONTENT,
  JOB_POST_CONTENT,
  JOB_POST_INPUT_LABLE,
  SERVICES_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
  POST_BANNER_HEADING,
  ERR_MESSAGE,
  PLACEHOLDER,
} from "@/utils/constant";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import BannerSection from "../BannerSection";
import { useForm } from "react-hook-form";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import CommanModal from "../Modals/CommanModal";
import GooglePlace from "../GooglePlace";

const svgStyle = {
  fill: "none",
  stroke: "rgb(44, 169, 188)",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2,
};
let filetype = ["jpg", "jpeg", "png", "pdf", "xls", "xlsx"];
const CreateJobpost = () => {
  const router = useRouter();
  const token = Cookies.get("token");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [textarea_desc, settextarea_desc] = useState("");
  const { selected_languageCode, language } = useSelector(
    (state) => state.site_feature
  );
  const { siteCommanData } = useSelector((state) => state.site_feature);
  const [NDA_description, setNDA_description] = useState(
    siteCommanData?.NDA?.length
      ? JSON.parse(siteCommanData?.NDA[0]?.value)[selected_languageCode]
      : ""
  );
 const [currentCountry, setCurrentCountry] = useState("")
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
  };

  const queryserarch = new URLSearchParams(location.search);

  const {
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    register,
    unregister,
    reset,
    watch,
  } = useForm({
    defaultValues: {
      service_location: "Local",
    },
  });
  const ndaCheck = watch("nda_check");

  const pathname = usePathname();

  const [previousFiles, setPreviousFile] = useState([]);
  const [displaydata, setDisplayData] = useState("");
  const [modalShow, setModalShow] = useState(false);
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");
  const [uploadFile, setuploadFile] = useState([]);
  const [defualtcategory, setdefualtCategory] = useState("");
  const [defualtcountry, setdefualtCountry] = useState("");
  const [defualtsubcategory, setdefualtsubCategory] = useState("");
  const [serviceLocation, setServiceLocation] = useState("Local");
  const { user } = useSelector((state) => state.auth);

  let bookinfo =
    typeof window !== "undefined" && sessionStorage.getItem("booknowinfo");
  const { request, response } = useRequest();
  const { request: requestSubcategory, response: responseSubcategory } =
    useRequest();
  const [time, setTime] = useState({
    hours: "",
    minutes: "",
    days: "",
  });
  const { request: requestCountry, response: responseCountry } = useRequest();
  const [jogType, setJobType] = useState("")
  const {
    request: requestJobpost,
    response: responseJobpost,
    loading,
  } = useRequest();

  let jobpostdata =
    typeof window !== "undefined" &&
    JSON.parse(sessionStorage.getItem("jobpostdata"));
  let jobpostMediadata =
    typeof window !== "undefined" && sessionStorage.getItem("jobpostdataMedia");
  const fileRef = useRef(null);
  const days = watch("days");
  const hours = watch("hours");
  const minutes = watch("minutes");

  const encryptText = (data) => {
    const encryptedText = CryptoJS.AES.encrypt(
      data,
      "shdfhsadfjhasdfjsadhf"
    ).toString();
    return encryptedText;
  };

  const decryptText = (data) => {
    const bytes = CryptoJS.AES.decrypt(data, "shdfhsadfjhasdfjsadhf");
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);

    return decryptedText;
  };

  const validateForm = () => {
    const { days, hours, minutes } = getValues();
    if (!days && !hours && !minutes) {
      setError("days", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
      setError("hours", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
      setError("minutes", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
    } else {
      clearErrors("days");
      clearErrors("hours");
      clearErrors("minutes");
    }
  };
  useEffect(() => {
    if (selected_languageCode) {
      register("joblocation", {
        required: ERR_MESSAGE[selected_languageCode].ADDRESS,
      });
      requestCountry("GET", `${apis.GET_ALL_COUNTRIES}`);
      request(
        "GET",
        `${apis.GET_JOB_CATEGORY}?language=${selected_languageCode}`
      );
    }
  }, [selected_languageCode]);

  useEffect(() => {
    if (user?.role == "provider") {
      router.push("/dashboard");
    }
  }, [user]);

  const countries = useMemo(() => {
    if (responseCountry) {
      if (responseCountry.status == true) {
        return responseCountry.countries;
      }
    }
  }, [responseCountry]);

  const category = useMemo(() => {
    if (response) {
      if (response.status == true) {
        return response.data;
      }
    }
  }, [response]);

  const get_subcategory = async (category_id) => {
    requestSubcategory(
      "GET",
      `${apis.GET_JOB_SUBCATEGORY}?language=${selected_languageCode}&category_id=${category_id}`
    );
  };

  useEffect(() => {
    if (bookinfo) {
      let info = JSON.parse(bookinfo);
      setdefualtCategory(info?.category);
      setValue("category", info?.category);
      setdefualtsubCategory(info?.subCategory);
      setValue("subcategory", info?.subCategory);
      setCurrentCountry(info?.country)

      requestSubcategory(
        "GET",
        `${apis.GET_JOB_SUBCATEGORY}?language=${selected_languageCode}&category_id=${info?.category}`
      );
    }
  }, [bookinfo, selected_languageCode]);

  const removeFile = (fileToRemove) => {
    let { media } = getValues();
    const filteredFiles = uploadFile.filter((file) => file !== fileToRemove);
    const filterfile = previousFiles.filter(
      (file) => file.name !== fileToRemove
    );
    setPreviousFile(filterfile);
    setuploadFile(filteredFiles);
    const newObj = {};
    Object.values(media)?.filter((it) => {
      let count = 0;
      if (it.name != fileToRemove) {
        count += 1;
        newObj[count] = it;
      }
    });

    setValue("media", newObj);
  };

  const subcategory = useMemo(() => {
    if (responseSubcategory) {
      if (responseSubcategory.status == true) {
        return responseSubcategory.data;
      }
    }
  }, [responseSubcategory]);

  const onSubmit = (data) => {
    if (!loading) {
      if (!token) {
        if (typeof window !== "undefined") {
          sessionStorage.setItem("jobpostdata", JSON.stringify(data));
     
          sessionStorage.setItem("role", "customer");

          sessionStorage.setItem("afterloginRedirectUrl", pathname);
        }

        router.push("/login");
      } else {
        let obj = {
          days: days ? days : 0,
          hours: hours ? hours : 0,
          minutes: minutes ? minutes : 0,
        };
        let provider = bookinfo ? JSON.parse(bookinfo)?.provider : "";
        const formdata = new FormData();
        formdata.append("title", data.title);
        if (data.category && data.subcategory) {
          formdata.append("category", data.category);
          formdata.append("subcategory", data.subcategory);
        }
        formdata.append("job_quote", data.job_quote);
        formdata.append("time", JSON.stringify(obj));
        formdata.append("job_location", data.joblocation ?? "");
        formdata.append("street_name", data.street_name ?? "");
        formdata.append("country", data.country ?? "");
        formdata.append("city", data.city ?? "");
        formdata.append("state", data.state ?? "");
        formdata.append("service_location", data.service_location ?? "");

        formdata.append("budget", data.budget);
        formdata.append("postal_code", data.postal_code);
        formdata.append("description", data.description);
        settextarea_desc(data.description);
        formdata.append("language", selected_languageCode);
        formdata.append("provider", provider);
        formdata.append("longitude", data.longitude);
        formdata.append("latitude", data.latitude);
        formdata.append("nda_check", data.nda_check);
        formdata.append(
          "other_type",
          queryserarch.get("createother_job") == "true" ? true : false
        );

        if (bookinfo) {
          formdata.append("book_Provider_id", JSON.parse(bookinfo).provider);
        }

        if (previousFiles.length) {
       
          previousFiles?.map((it) => {
            formdata.append("media", it);
          });
        }

        requestJobpost("POST", apis.CREATE_JOB_POST, formdata);
      }
    }
  };

  useEffect(() => {
    if (jobpostdata && typeof jobpostdata == "object") {
      if (!getValues()?.title) {
        if (jobpostMediadata) {
          setuploadFile(jobpostMediadata?.name);
        }
        if (jobpostdata.category) {
          requestSubcategory(
            "GET",
            `${apis.GET_JOB_SUBCATEGORY}?language=${selected_languageCode}&category_id=${jobpostdata.category}`
          );
          setdefualtCategory(jobpostdata.category);
        }
        if (jobpostdata.subcategory) {
          setdefualtsubCategory(jobpostdata.subcategory);
        }
        setdefualtCountry(jobpostdata.country);
        reset({
          ndaCheck: jobpostdata.nda_check,
          title: jobpostdata.title,
          media: jobpostMediadata,
          category: jobpostdata.category,
          subcategory: jobpostdata.subcategory,
          job_quote: jobpostdata.job_quote,
          days: jobpostdata.days,
          state: jobpostdata?.state,
          hours: jobpostdata.hours,
          minutes: jobpostdata.minutes,
          joblocation: jobpostdata.joblocation,
          street_name: jobpostdata.street_name,
          country: jobpostdata.country,
          city: jobpostdata.city,
          budget: jobpostdata.budget,
          postal_code: jobpostdata.postal_code,
          description: jobpostdata.description,
          service_location: jobpostdata.service_location,
          longitude: jobpostdata.longitude,
          latitude: jobpostdata.latitude,
          nda_check: jobpostdata?.nda_check,
        });
        setServiceLocation(jobpostdata?.service_location);
      }
    }
  }, [jobpostdata]);

  useEffect(() => {
    if (responseJobpost) {
      if (responseJobpost.status == true) {
        sessionStorage.removeItem("jobpostdata");
        sessionStorage.removeItem("booknowinfo");
        setdefualtCategory("");
        setdefualtsubCategory("");
        reset({
          title: "",
          media: jobpostMediadata,
          category: "",
          subcategory: "",
          job_quote: "",
          days: "",
          hours: "",
          minutes: "",
          joblocation: "",
          street_name: "",
          country: "",
          city: "",
          budget: "",
          postal_code: "",
          description: "",
          latitude: "",
          longitude: "",
          state: "",
        });
        setdefualtCountry("");
        setuploadFile([]);
        setPreviousFile([]);
        setDisplayData(responseJobpost.data);
        setModalShow(true);
      } else {
        toast.error(responseJobpost?.message);
      }
    }
  }, [responseJobpost]);

  const saveAddressHandler = (address, geoLocation, key) => {
    setValue("joblocation", address);
  };
  const customOtherLoactionDetailHandler = (
    postalCode,
    city,
    state,
    country,
    key
  ) => {
    setValue("state", state);
    setValue("postal_code", postalCode);
    setValue("city", city);
    setValue("country", country);
  };

  

  console.log(serviceLocation,"serviceLocationserviceLocation")

  return (
    <div>
      <BannerSection
        heading={POST_BANNER_HEADING[selected_languageCode]?.CREATE_POST}
        page={JOB_POST_CONTENT[selected_languageCode]?.CREATE_POST}
        home={SERVICES_CONTENT[selected_languageCode]?.HOME}
      />
      <section className="contact-page mt-c-20 section-padding">
        <div className="container">
          <div className="dash-borderBox">
            <div className="setup-tabsBox create_postForm">
              <form className="d-block w-100" onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label className="form-label">
                        {JOB_POST_INPUT_LABLE[selected_languageCode].JOB_TITILE}
                        <span className="text-danger">*</span>
                      </label>
                      <input
                        {...register("title", {
                          required:
                            JOBCREATE_FORM_CONTENT[selected_languageCode].TITLE,
                          setValueAs: (v) => v.trim(),
                        })}
                        className={
                          errors.title
                            ? "form-control is-invalid"
                            : "form-control "
                        }
                        type="text"
                        placeholder={PLACEHOLDER[selected_languageCode].TITLE}
                      />
                      <span className="error_message">
                        {errors.title && `${errors.title.message}`}
                      </span>
                    </div>
                  </div>
                  {queryserarch.get("createother_job") != "true" ? (
                    <>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .CATEGORY
                            }
                            <span className="text-danger">*</span>
                          </label>
                          <select
                            disabled={
                              JSON.parse(bookinfo)?.provider ? true : false
                            }
                            value={defualtcategory}
                            {...register("category", {
                              required:
                                JOBCREATE_FORM_CONTENT[selected_languageCode]
                                  .CATEGORY,
                              setValueAs: (v) => v,
                              onChange: (e) => {
                                setdefualtCategory(e.target.value);
                                get_subcategory(e.target.value);
                              },
                            })}
                            className={
                              errors.category
                                ? "form-select form-control is-invalid"
                                : "form-select form-control"
                            }
                          >
                            <option value="">
                              {
                                JOB_POST_INPUT_SELECT_LABLE[
                                  selected_languageCode
                                ].SELECT_CATEGORY
                              }
                            </option>
                            {category &&
                              category.map((it) => {
                                return (
                                  <option
                                    key={it._id}
                                    value={it._id.toString()}
                                  >
                                    {it.contents[0].name}
                                  </option>
                                );
                              })}
                            {/* <option value="1">Graphic Design</option>
                        <option value="2">Logo Design</option>
                        <option value="3">Web Design</option> */}
                          </select>
                          <span className="error_message">
                            {errors.category && `${errors.category.message}`}
                          </span>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .SUBCATEGORY
                            }
                            <span className="text-danger">*</span>
                          </label>
                          <select
                            disabled={
                              JSON.parse(bookinfo)?.provider ? true : false
                            }
                            value={defualtsubcategory}
                            {...register("subcategory", {
                              required:
                                JOBCREATE_FORM_CONTENT[selected_languageCode]
                                  .SUBCATEGORY,
                              setValueAs: (v) => v,
                              onChange: (e) => {
                                setdefualtsubCategory(e.target.value);
                              },
                            })}
                            className={
                              errors.subcategory
                                ? "form-select form-control is-invalid"
                                : "form-select form-control "
                            }
                          >
                            <option value="">
                              {
                                JOB_POST_INPUT_SELECT_LABLE[
                                  selected_languageCode
                                ].SUB_CATEGORY
                              }
                            </option>
                            {subcategory &&
                              subcategory.map((it) => {
                                return (
                                  <option
                                    key={it._id}
                                    value={it._id.toString()}
                                  >
                                    {it.contents[0].name}
                                  </option>
                                );
                              })}
                            {/* <option value="">Select</option>
                        <option value="1">Logo Design</option>
                        <option value="2">Graphic Design</option>
                        <option value="3">Web Design</option> */}
                          </select>
                          <span className="error_message">
                            {errors.subcategory &&
                              `${errors.subcategory.message}`}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    ""
                  )}
                  <div className="col-md-6">
                    <div className="form-group">
                      <label className="form-label">
                        {" "}
                        {JOB_POST_INPUT_LABLE[selected_languageCode].JOB_QUOTE}
                        <span className="text-danger">*</span>
                      </label>
                      {/* <input
                        {...register("job_quote", {
                          required:
                            JOBCREATE_FORM_CONTENT[selected_languageCode]
                              .JOB_QUOTE,
                          setValueAs: (v) => v,
                        })}
                        type="text"
                        className="form-control"
                        placeholder=""
                      /> */}

                      <select
                        {...register("job_quote", {
                          required:
                            JOBCREATE_FORM_CONTENT[selected_languageCode]
                              .JOB_QUOTE,
                          setValueAs: (v) => v,
                          onChange: (e) => {
                            
                            const value = JSON.parse(e.target.value); 
                            setJobType(value?.en)
                          },
                        })}
                        className={
                          errors.job_quote
                            ? "form-select form-control is-invalid"
                            : "form-select form-control "
                        }
                      >
                        <option value="">
                          {
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .SELECT_PRICE
                          }
                        </option>
                        <option
                          value={JSON.stringify({ en: "Hourly", ar: "ساعيا" })}
                        >
                          {
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .HOURLY_PRICE
                          }
                        </option>
                        <option
                          value={JSON.stringify({
                            en: "Fixed",
                            ar: "مُثَبَّت",
                          })}
                        >
                          {
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .FIXED_PRICE
                          }
                        </option>

                        {/* <option value="">Select</option>
                        <option value="1">Logo Design</option>
                        <option value="2">Graphic Design</option>
                        <option value="3">Web Design</option> */}
                      </select>

                      <span className="error_message">
                        {errors.job_quote && `${errors.job_quote.message}`}
                      </span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label className="form-label">
                        {" "}
                        {JOB_POST_INPUT_LABLE[selected_languageCode].BUDGET}
                        <span className="text-danger">*</span>
                      </label>
                      <input
                        {...register("budget", {
                          pattern: {
                            value: /^\d{1,9}(\.\d{0,2})?$/, // Regex to allow max 9 digits before the decimal and max 2 digits after
                            message:
                              JOBCREATE_FORM_CONTENT[selected_languageCode]
                                .DECIMAL_ERROR,
                          },
                          required:
                            JOBCREATE_FORM_CONTENT[selected_languageCode]
                              .BUDGET,
                          min: {
                            value: 1,
                            message:
                              JOBCREATE_FORM_CONTENT[selected_languageCode]
                                .BUDGET_MIN,
                          },
                          max: {
                            value: 999999999,
                            message:
                              JOBCREATE_FORM_CONTENT[selected_languageCode]
                                .BUDGET_Max,
                          },

                          setValueAs: (v) => v,
                        })}
                        type="number"

                        step="0.01"
                        className={
                          errors.budget
                            ? "form-control is-invalid"
                            : "form-control "
                        }
                        placeholder={

                          `${jogType === "Fixed" ? JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                          .PLACEHOLDER_BUDGET : JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                          .ENTER_HOURLY_RATE
                           }`
                          
                        }
                      />
                      <span className="error_message">
                        {errors.budget && `${errors.budget.message}`}
                      </span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label className="form-label">
                        {" "}
                        {JOB_POST_INPUT_LABLE[selected_languageCode].TIME}
                        <span className="text-danger">*</span>
                      </label>

                      <div
                        className={
                          errors.days || errors.hours || errors.minutes
                            ? "dateTimeDiv form-control is-invalid p-0"
                            : "dateTimeDiv"
                        }
                      >
                        <input
                          {...register("days", {
                            validate: validateForm,
                            onChange: (e) => {
                              const isNumber = (value) =>
                                !isNaN(Number(value)) && value.trim() !== "";
                             
                              if (isNumber(e.target.value)) {
                                setValue("days", e.target.value);
                              } else {
                                setValue("days", "");
                              }
                            },
                          })}
                          type="text"
                          className="form-control"
                          placeholder={
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .DAYS
                          }
                        />
                        <input
                          value={time.hours}
                          {...register("hours", {
                            validate: validateForm,
                            onChange: (e) => {
                              const isNumber = (value) =>
                                !isNaN(Number(value)) && value.trim() !== "";
                              if (
                                isNumber(e.target.value) &&
                                parseInt(e.target.value) <= 23
                              ) {
                                setTime({ ...time, hours: e.target.value });
                                setValue("hours", e.target.value);
                              }
                              if (e.target.value == "") {
                                setTime({ ...time, hours: e.target.value });
                                setValue("hours", e.target.value);
                              }
                            },
                          })}
                          type="text"
                          className="form-control"
                          placeholder={
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .HOURS
                          }
                        />
                        <input
                          value={time.minutes}
                          {...register("minutes", {
                            validate: validateForm,
                            onChange: (e) => {
                              const isNumber = (value) =>
                                !isNaN(Number(value)) && value.trim() !== "";
                              if (
                                isNumber(e.target.value) &&
                                parseInt(e.target.value) <= 59
                              ) {
                                setTime({ ...time, minutes: e.target.value });
                                setValue("minutes", e.target.value);
                              }
                              if (e.target.value == "") {
                                setTime({ ...time, minutes: e.target.value });
                                setValue("minutes", e.target.value);
                              }
                            },
                          })}
                          type="text"
                          className="form-control"
                          placeholder={
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .MINUTES
                          }
                        />
                      </div>
                      <span className="error_message">
                        {(errors.days || errors.hours || errors.minutes) &&
                          ERR_MESSAGE[selected_languageCode].ONE_FIELD}
                      </span>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="form-group">
                      <label className="form-label">
                        {" "}
                        {
                          JOBCREATE_FORM_CONTENT[selected_languageCode]
                            .SERVICE_LOCATION
                        }
                        <span className="text-danger">*</span>
                      </label>
                   

                      <select
                        {...register("service_location", {
                       

                          onChange: (e) => {
                            const selectedValue = e.target.value;
                            if (selectedValue == "Offshore") {
                              unregister("joblocation", {
                                required:
                                  ERR_MESSAGE[selected_languageCode].ADDRESS,
                              });
                            } else {
                              register("joblocation", {
                                required:
                                  ERR_MESSAGE[selected_languageCode].ADDRESS,
                              });
                            }
                        
                            setServiceLocation(selectedValue);
                          },
                        })}
                        className={
                       
                          "form-select form-control "
                        }
                      >
                     
                        <option value={"Local"}>
                          {JOBCREATE_FORM_CONTENT[selected_languageCode].LOCAL}
                        </option>
                        <option value={"Offshore"}>
                          {
                            JOBCREATE_FORM_CONTENT[selected_languageCode]
                              .OFSHORE
                          }
                        </option>
                      </select>

                      
                    </div>
                  </div>
                  {serviceLocation == "Local" ? (
                    <>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                                .ADDRESS_LINE_1
                            }
                            <span className="text-danger">*</span>
                          </label>
                       
                          <GooglePlace
                            saveAddress={saveAddressHandler}
                            setValue={setValue}
                            defaultAddress={getValues()?.joblocation}
                            currentCountry={currentCountry}
                            setError={setError}
                            serviceLocation={serviceLocation}
                            clearErrors={clearErrors}
                            customOtherLoactionDetailHandler={
                              customOtherLoactionDetailHandler
                            }
                            error_cls={
                              errors.joblocation
                                ? "form-control is-invalid"
                                : "form-control "
                            }
                            type="personal"
                            typedata={"jobpost"}
                          />
                          <span className="error_message">
                            {errors.joblocation &&
                              `${errors.joblocation.message}`}
                          </span>
                          {errors.joblocationn  && <span className="error_message">
                            {errors.joblocationn &&
                              `${errors.joblocationn.message}`}
                          </span>}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                                .ADDRESS_LINE_2
                            }
                          </label>
                          <input
                            {...register("street_name", {
                              setValueAs: (v) => v,
                            })}
                            type="text"
                            className="form-control"
                            placeholder={
                              JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                                .ADDRESS_LINE_2
                            }
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .COUNTRY
                            }
                            <span className="text-danger">*</span>
                          </label>
                          <input
                            {...register("country", {
                              required:
                                JOBCREATE_FORM_CONTENT[selected_languageCode]
                                  .COUNTRY,
                            })}
                            className={
                              errors.category
                                ? "form-select form-control is-invalid"
                                : "form-control "
                            }
                            placeholder={
                              PLACEHOLDER[selected_languageCode].COUNTRY
                            }
                          />
                          {/* <option value="">
                          {
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .SELECT_COUNTRY
                          }
                        </option>
                        {countries &&
                          countries.map((it, i) => {
                            return (
                              <option key={i} value={JSON.stringify(it.label)}>
                                {it.label[selected_languageCode]}
                              </option>
                            );
                          })}
                        {/* <option value="1">Graphic Design</option>
                        <option value="2">Logo Design</option>
                        <option value="3">Web Design</option> */}
                          {/* </select> */}
                          <span className="error_message">
                            {errors.country && `${errors.country.message}`}
                          </span>
                        </div>
                      </div>

                      <div className="col-md-6">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                                .STATE
                            }
                            <span className="text-danger">*</span>
                          </label>
                          <input
                            {...register("state", {
                              required:
                                ERR_MESSAGE[selected_languageCode]
                                  .STATE_NAME_ERROR,
                              setValueAs: (v) => v,
                            })}
                            type="text"
                            className={
                              errors.city
                                ? "form-control is-invalid"
                                : "form-control "
                            }
                            placeholder={
                              JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                                .STATE
                            }
                          />
                          <span className="error_message">
                            {errors.state && `${errors.state.message}`}
                          </span>
                        </div>
                      </div>
                      <div className="col-md-3">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {JOB_POST_INPUT_LABLE[selected_languageCode].CITY}
                            <span className="text-danger">*</span>
                          </label>
                          <input
                            {...register("city", {
                              required:
                                JOBCREATE_FORM_CONTENT[selected_languageCode]
                                  .CITY,
                              setValueAs: (v) => v,
                            })}
                            type="text"
                            className={
                              errors.city
                                ? "form-control is-invalid"
                                : "form-control "
                            }
                            placeholder={
                              JOB_POST_INPUT_LABLE[selected_languageCode].CITY
                            }
                          />
                          <span className="error_message">
                            {errors.city && `${errors.city.message}`}
                          </span>
                        </div>
                      </div>
                      <div className="col-md-3">
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .POSTAL_CODE
                            }
                          </label>
                          <input
                            {...register("postal_code", {
                           
                              setValueAs: (v) => v,
                            })}
                            type="text"
                            className={
                              errors.postal_code
                                ? "form-control is-invalid"
                                : "form-control "
                            }
                            placeholder={
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .POSTAL_CODE
                            }
                          />
                          <span className="error_message">
                            {errors.postal_code &&
                              `${errors.postal_code.message}`}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    " "
                  )}

                  {/* <div className="col-md-6">
                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <input
                        {...register("country", {
                          setValueAs: (v) => v,
                        })}
                        type="text"
                        className="form-control"
                        placeholder=""
                      />
                    </div>
                  </div> */}

                  <div className="col-md-6">
                    <div className="form-group contact_inputBox ">
                      <label className="form-label">
                        {
                          JOB_POST_INPUT_LABLE[selected_languageCode]
                            .UPLOAD_MEDIA
                        }
                      </label>
                      <label htmlFor="uploadFileBox" className="uploadFileBox">
                        <input
                          ref={fileRef}
                          {...register("media", {
                            onChange: (e) => {
                              const files = Array.from(e.target.files);
                              const allowedExtensions =
                                /(\.jpg|\.jpeg|\.png|\.pdf|\.doc|\.docx|\.xls|\.xlsx)$/i;
                              let invalidFiles = [];
                              const validfilename = [];
                              let lastfiles = [];
                              files.forEach((file) => {
                                if (!allowedExtensions.exec(file.name)) {
                                  invalidFiles.push(file.name);
                                } else {
                                  if (
                                    uploadFile.find((it) => it == file.name)
                                  ) {
                                    return;
                                  } else {
                                    lastfiles.push(file);
                                    validfilename.push(file.name);
                                  }
                            
                                }
                              });

                              if (invalidFiles.length > 0) {
                                setinvalidFileTypeError(
                                  `Unsupported file types! Please upload files with extensions .jpg, .jpeg, .png, .pdf, .doc, .docx, .xls, .xlsx.\nInvalid files: ${invalidFiles.join(
                                    ", "
                                  )}`
                                );

                    
                              } else {
                                setinvalidFileTypeError("");
                                setuploadFile((pre) => [
                                  ...pre,
                                  ...validfilename,
                                ]);
                                const { media } = getValues();
                                

                                setPreviousFile((pre) => [
                                  ...pre,
                                  ...lastfiles,
                                ]);
                                setValue("media", {
                                  ...media,
                                  ...e.target.files,
                                });
                              }
                            },
                          })}
                          type="file"
                          id="uploadFileBox"
                          className="form-control d-none"
                          accept=".jpg, .doc, .docx, .jpeg, .png, .pdf, .xls, .xlsx"
                          multiple
                        />
                        <svg
                          width="43"
                          height="42"
                          viewBox="0 0 43 42"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          onClick={removeFile}
                        >
                          <path
                            d="M0.666992 13.7096H7.33366C9.15702 13.7096 10.9057 12.9853 12.195 11.696C13.4843 10.4067 14.2087 8.658 14.2087 6.83464V0.167969H27.7503C29.4079 0.167969 30.9976 0.826449 32.1697 1.99855C33.3419 3.17065 34.0003 4.76037 34.0003 6.41797V15.3555C30.5952 14.3343 26.9343 14.592 23.7059 16.0802C20.4775 17.5685 17.9038 20.1847 16.4688 23.4371C15.0337 26.6896 14.8361 30.3542 15.913 33.7421C16.99 37.13 19.2673 40.0078 22.317 41.8346H6.91699C5.25939 41.8346 3.66968 41.1762 2.49758 40.0041C1.32547 38.832 0.666992 37.2422 0.666992 35.5846V13.7096Z"
                            fill="#C7CBD3"
                          />
                          <path
                            d="M12.1251 0.446289C11.9675 0.53739 11.8225 0.648755 11.6938 0.777539L1.27717 11.1942C1.14839 11.3229 1.03702 11.4679 0.945923 11.6255H7.33342C8.60425 11.6255 9.82303 11.1206 10.7216 10.222C11.6203 9.3234 12.1251 8.10462 12.1251 6.83379V0.446289Z"
                            fill="#C7CBD3"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M29.834 16.8359C26.5188 16.8359 23.3394 18.1529 20.9951 20.4971C18.6509 22.8413 17.334 26.0207 17.334 29.3359C17.334 32.6511 18.6509 35.8306 20.9951 38.1748C23.3394 40.519 26.5188 41.8359 29.834 41.8359C33.1492 41.8359 36.3286 40.519 38.6728 38.1748C41.017 35.8306 42.334 32.6511 42.334 29.3359C42.334 26.0207 41.017 22.8413 38.6728 20.4971C36.3286 18.1529 33.1492 16.8359 29.834 16.8359ZM24.9965 27.0609C24.6203 27.4357 24.4015 27.9399 24.3846 28.4706C24.3678 29.0013 24.5542 29.5185 24.9058 29.9163C25.2574 30.3142 25.7476 30.5628 26.2764 30.6114C26.8051 30.6599 27.3325 30.5048 27.7507 30.1776V33.5026C27.7507 34.0551 27.9701 34.585 28.3608 34.9757C28.7515 35.3664 29.2814 35.5859 29.834 35.5859C30.3865 35.5859 30.9164 35.3664 31.3071 34.9757C31.6978 34.585 31.9173 34.0551 31.9173 33.5026V30.1776C32.3355 30.5048 32.8628 30.6599 33.3916 30.6114C33.9203 30.5628 34.4106 30.3142 34.7622 29.9163C35.1138 29.5185 35.3002 29.0013 35.2833 28.4706C35.2665 27.9399 35.0476 27.4357 34.6715 27.0609L31.3069 23.6964C30.9162 23.3058 30.3864 23.0864 29.834 23.0864C29.2816 23.0864 28.7517 23.3058 28.3611 23.6964L24.9965 27.0609Z"
                            fill="#C7CBD3"
                          />
                        </svg>
                        <span className="uploadFileText">
                          {
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .UPLOAD_DOCUMENT
                          }
                        </span>
                      </label>
                    </div>
                    <span className="error_message">
                      {invalidFileTypeError && invalidFileTypeError}
                    </span>

                    {/* pdf */}
                    {uploadFile.length
                      ? uploadFile.map((it) => {
                          return (
                            <>
                              <div className="documentPdfBox">
                                <div className="documentPdfIcon">
                                  {it.split(".").pop().toLowerCase() ===
                                  "pdf" ? (
                                    <svg
                                      width="40"
                                      height="40"
                                      viewBox="0 0 40 40"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        d="M13.7782 24.4668C13.4715 24.4668 13.2649 24.4968 13.1582 24.5268V26.4901C13.2849 26.5201 13.4432 26.5285 13.6615 26.5285C14.4599 26.5285 14.9515 26.1251 14.9515 25.4435C14.9515 24.8335 14.5282 24.4668 13.7782 24.4668ZM19.5899 24.4868C19.2565 24.4868 19.0399 24.5168 18.9115 24.5468V28.8968C19.0399 28.9268 19.2465 28.9268 19.4332 28.9268C20.7949 28.9368 21.6815 28.1868 21.6815 26.6001C21.6915 25.2168 20.8832 24.4868 19.5899 24.4868Z"
                                        fill="#DD2025"
                                      />
                                      <path
                                        d="M23.3332 3.33398H9.99984C9.11578 3.33398 8.26794 3.68517 7.64281 4.31029C7.01769 4.93542 6.6665 5.78326 6.6665 6.66732V33.334C6.6665 34.218 7.01769 35.0659 7.64281 35.691C8.26794 36.3161 9.11578 36.6673 9.99984 36.6673H29.9998C30.8839 36.6673 31.7317 36.3161 32.3569 35.691C32.982 35.0659 33.3332 34.218 33.3332 33.334V13.334L23.3332 3.33398ZM15.8298 26.984C15.3148 27.4673 14.5548 27.684 13.6698 27.684C13.4982 27.6859 13.3267 27.6758 13.1565 27.654V30.0307H11.6665V23.4707C12.3389 23.3703 13.0184 23.3246 13.6982 23.334C14.6265 23.334 15.2865 23.5107 15.7315 23.8657C16.1548 24.2023 16.4415 24.754 16.4415 25.404C16.4398 26.0573 16.2232 26.609 15.8298 26.984ZM22.1748 29.2423C21.4748 29.824 20.4098 30.1007 19.1082 30.1007C18.3282 30.1007 17.7765 30.0507 17.4015 30.0007V23.4723C18.0742 23.3741 18.7534 23.3279 19.4332 23.334C20.6948 23.334 21.5148 23.5607 22.1548 24.044C22.8465 24.5573 23.2798 25.3757 23.2798 26.5507C23.2798 27.8223 22.8148 28.7007 22.1748 29.2423ZM28.3332 24.6173H25.7798V26.1357H28.1665V27.359H25.7798V30.0323H24.2698V23.384H28.3332V24.6173ZM23.3332 15.0007H21.6665V6.66732L29.9998 15.0007H23.3332Z"
                                        fill="#DD2025"
                                      />
                                    </svg>
                                  ) : it.split(".").pop().toLowerCase() ===
                                      "xls" ||
                                    it.split(".").pop().toLowerCase() ===
                                      "xlsx" ? (
                                    <svg
                                      width="40"
                                      height="40"
                                      viewBox="-4 0 64 64"
                                      xmlns="http://www.w3.org/2000/svg"
                                      onClick={removeFile}
                                    >
                                      <path
                                        d="M5.112.006c-2.802 0-5.073 2.273-5.073 5.074v53.841c0 2.803 2.271 5.074 5.073 5.074h45.774c2.801 0 5.074-2.271 5.074-5.074v-38.605l-18.902-20.31h-31.946z"
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        fill="#45B058"
                                      />
                                      <path
                                        d="M19.429 53.938c-.216 0-.415-.09-.54-.27l-3.728-4.97-3.745 4.97c-.126.18-.324.27-.54.27-.396 0-.72-.306-.72-.72 0-.144.035-.306.144-.432l3.89-5.131-3.619-4.826c-.09-.126-.145-.27-.145-.414 0-.342.288-.72.721-.72.216 0 .432.108.576.288l3.438 4.628 3.438-4.646c.127-.18.324-.27.541-.27.378 0 .738.306.738.72 0 .144-.036.288-.127.414l-3.619 4.808 3.891 5.149c.09.126.125.27.125.414 0 .396-.324.738-.719.738zm9.989-.126h-5.455c-.595 0-1.081-.486-1.081-1.08v-10.317c0-.396.324-.72.774-.72.396 0 .721.324.721.72v10.065h5.041c.359 0 .648.288.648.648 0 .396-.289.684-.648.684zm6.982.216c-1.782 0-3.188-.594-4.213-1.495-.162-.144-.234-.342-.234-.54 0-.36.27-.756.702-.756.144 0 .306.036.433.144.828.738 1.98 1.314 3.367 1.314 2.143 0 2.826-1.152 2.826-2.071 0-3.097-7.111-1.386-7.111-5.672 0-1.98 1.764-3.331 4.123-3.331 1.548 0 2.881.468 3.853 1.278.162.144.253.342.253.54 0 .36-.307.72-.703.72-.145 0-.307-.054-.432-.162-.883-.72-1.98-1.044-3.079-1.044-1.44 0-2.467.774-2.467 1.909 0 2.701 7.112 1.152 7.112 5.636 0 1.748-1.188 3.53-4.43 3.53z"
                                        fill="#ffffff"
                                      />
                                      <path
                                        d="M55.953 20.352v1h-12.801s-6.312-1.26-6.127-6.707c0 0 .207 5.707 6.002 5.707h12.926z"
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        fill="#349C42"
                                      />
                                      <path
                                        d="M37.049 0v14.561c0 1.656 1.104 5.791 6.104 5.791h12.801l-18.905-20.352z"
                                        opacity=".5"
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        fill="#ffffff"
                                      />
                                    </svg>
                                  ) : it.split(".").pop().toLowerCase() ===
                                      "doc" ||
                                    it.split(".").pop().toLowerCase() ===
                                      "docx" ? (
                                    <svg
                                      width="40px"
                                      height="40px"
                                      viewBox="0 0 1024 1024"
                                      className="icon"
                                      version="1.1"
                                      xmlns="http://www.w3.org/2000/svg"
                                      onClick={removeFile}
                                    >
                                      <path
                                        d="M719.8 651.8m-10 0a10 10 0 1 0 20 0 10 10 0 1 0-20 0Z"
                                        fill="#E73B37"
                                      />
                                      <path
                                        d="M512.1 64H172v896h680V385.6L512.1 64z m278.8 324.3h-280v-265l280 265zM808 916H216V108h278.6l0.2 0.2v296.2h312.9l0.2 0.2V916z"
                                        fill="#39393A"
                                      />
                                      <path
                                        d="M280.5 530h325.9v16H280.5z"
                                        fill="#39393A"
                                      />
                                      <path
                                        d="M639.5 530h90.2v16h-90.2z"
                                        fill="#E73B37"
                                      />
                                      <path
                                        d="M403.5 641.8h277v16h-277z"
                                        fill="#39393A"
                                      />
                                      <path
                                        d="M280.6 641.8h91.2v16h-91.2z"
                                        fill="#E73B37"
                                      />
                                      <path
                                        d="M279.9 753.7h326.5v16H279.9z"
                                        fill="#39393A"
                                      />
                                      <path
                                        d="M655.8 753.7h73.9v16h-73.9z"
                                        fill="#E73B37"
                                      />
                                    </svg>
                                  ) : it.split(".").pop().toLowerCase() ===
                                      "png" ||
                                    it.split(".").pop().toLowerCase() ===
                                      "jpeg" ||
                                    it.split(".").pop().toLowerCase() ===
                                      "jpg" ? (
                                    <svg
                                      fill="#000000"
                                      width="40px"
                                      height="40px"
                                      viewBox="0 0 24 24"
                                      id="image-frame"
                                      data-name="Line Color"
                                      xmlns="http://www.w3.org/2000/svg"
                                      onClick={removeFile}
                                      className="icon line-color"
                                    >
                                      <line
                                        id="secondary-upstroke"
                                        x1="10.08"
                                        y1="8.29"
                                        x2="10.18"
                                        y2="8.29"
                                        style={svgStyle}
                                      ></line>
                                      <path
                                        id="secondary"
                                        d="M10.51,14.8l5.2,5.2H20a1,1,0,0,0,1-1V15.73L15.29,10ZM3,16.71V19a1,1,0,0,0,1,1H15.71l-8-8Z"
                                        style={svgStyle}
                                      ></path>
                                      <rect
                                        id="primary"
                                        x="3"
                                        y="4"
                                        width="18"
                                        height="16"
                                        rx="1"
                                        style={{
                                          ...svgStyle,
                                          stroke: "rgb(0, 0, 0)",
                                        }}
                                      ></rect>
                                    </svg>
                                  ) : (
                                    ""
                                  )}
                                  {it}
                                </div>
                                <button
                                  type="button"
                                  className="documentPdfCut"
                                >
                                  <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 13 13"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    onClick={() => {
                                      removeFile(it);
                                    }}
                                  >
                                    <path
                                      d="M1.6 12.625L0.375 11.4L5.275 6.5L0.375 1.6L1.6 0.375L6.5 5.275L11.4 0.375L12.625 1.6L7.725 6.5L12.625 11.4L11.4 12.625L6.5 7.725L1.6 12.625Z"
                                      fill="#8C8C8C"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </>
                          );
                        })
                      : ""}

                  
                  </div>

                  <div className="col-md-6">
                    <div className="form-group contact_inputBox ">
                      <label className="form-label">
                        {" "}
                        {
                          JOB_POST_INPUT_LABLE[selected_languageCode]
                            .DESCRIPTION
                        }
                        <span className="text-danger">*</span>
                      </label>
                      <textarea
                        value={textarea_desc}
                        {...register("description", {
                          required:
                            JOBCREATE_FORM_CONTENT[selected_languageCode]
                              .DESCRIPTION,
                        
                          onChange: (e) => {
                            const words = e.target.value.trim().split(/\s+/);
                            if (words.length <= 250) {
                              settextarea_desc(e.target.value);
                              setValue("description", e.target.value);
                            }
                          },
                        })}
                        className={
                          errors.description
                            ? "form-control is-invalid"
                            : "form-control "
                        }
                        cols="30"
                        rows="10"
                        placeholder={
                          JOB_POST_INPUT_LABLE[selected_languageCode]
                            .DESCRIPTION
                        }
                      ></textarea>
                      {JOB_POST_INPUT_LABLE[selected_languageCode]["max 250/"]}
                      {textarea_desc.trim().split(/\s+/).length}
                      <span className="error_message">
                        {errors.description && `${errors.description.message}`}
                      </span>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group d-flex gap-3">
                      <label className="form-label">
                        {" "}
                        {
                          JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                            .SELECT_NDA
                        }
                        <span className="text-danger">*</span>
                      </label>
                      <div className="custom-checkbox ">
                        <input
                          type="radio"
                          className="form-check-input"
                          id="brand1"
                          value={"on_tasky"}
                          {...register("nda_check", {
                            required:
                              JOBCREATE_FORM_CONTENT[selected_languageCode].NDA,
                            onChange: (e) => {
                              if (e?.target?.value === "on_tasky") {
                                openModal();
                                setValue("nda_check", "");
                              }
                            },
                          })}
                          checked={ndaCheck === "on_tasky"}
                        />
                        <label
                          className="form-check-label custom-control-label"
                          htmlFor="brand1"
                        >
                          {
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .TASKY_TERM
                          }
                        </label>
                      </div>
                      <div className="custom-checkbox ">
                        <input
                          type="radio"
                          className="form-check-input"
                          id="brand2"
                          value={"on_service_provider"}
                          {...register("nda_check", {
                            required:
                              JOBCREATE_FORM_CONTENT[selected_languageCode].NDA,
                          })}
                          checked={ndaCheck === "on_service_provider"}
                        />
                        <label
                          className="form-check-label custom-control-label"
                          htmlFor="brand2"
                        >
                          {
                            JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                              .SERVICE_PROVIDER_TERM
                          }
                        </label>
                      </div>
                    </div>
                    <span className="error_message">
                      {errors.nda_check && `${errors.nda_check.message}`}
                    </span>
                  </div>
                </div>
                <div className="contact_continueBtn post_rightButton">
                  <button
                    disabled={loading}
                    type="submit"
                    className="btn-primary mw-295 d-inline-block"
                  >
                    {loading ? (
                      <>
                        <Spinner
                          as="span"
                          animation="grow"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                        />
                        Loading...
                      </>
                    ) : (
                      `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].BUTTON}`
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
        <TermsModal
          isOpen={isModalOpen}
          onClose={closeModal}
          NDA_description={NDA_description?.value}
          setValue={setValue}
        />
      </section>
      <CommanModal
        type={"post"}
        show={modalShow}
        data={displaydata}
        onHide={() => setModalShow(false)}
      />
    </div>
  );
};

export default CreateJobpost;

const TermsModal = ({ isOpen, onClose, NDA_description, setValue }) => {
  const [isAgreed, setIsAgreed] = useState(false);
  const scrollRef = useRef(null);

  const handleScroll = () => {
    const scrollHeight = scrollRef.current.scrollHeight;
    const scrollTop = scrollRef.current.scrollTop;
    const clientHeight = scrollRef.current.clientHeight;

    if (scrollTop + clientHeight >= scrollHeight - 10) {
      setIsAgreed(true);
    }
  };

  if (!isOpen) return null;
  return (
    <div style={modalOverlayStyle}>
      <div style={modalStyle}>
        <div style={headerStyle}>
          <h2>Tasky Terms</h2>
          {/* <button onClick={onClose} style={closeButtonStyle}>
            X
          </button> */}
        </div>
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          style={scrollContainerStyle}
        >
          <p>
            <strong>Tasky Terms of Service</strong>
          </p>
          <p dangerouslySetInnerHTML={{ __html: NDA_description }}>
          </p>
        </div>
        <div style={footerStyle}>
          <button
            onClick={() => {
              onClose();
              setValue("nda_check", "on_tasky");
            }}
            disabled={!isAgreed}
            style={isAgreed ? buttonEnabledStyle : buttonDisabledStyle}
          >
            I Agree
          </button>

          <button onClick={onClose} style={buttonEnabledStyle}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalStyle = {
  backgroundColor: "white",
  padding: "20px",
  borderRadius: "8px",
  maxWidth: "500px",
  width: "100%",
  overflow: "hidden",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const closeButtonStyle = {
  background: "transparent",
  border: "none",
  fontSize: "20px",
  cursor: "pointer",
};

const scrollContainerStyle = {
  maxHeight: "300px",
  overflowY: "auto",
  marginBottom: "20px",
  paddingRight: "10px",
};

const footerStyle = {
  display: "flex",
  justifyContent: "space-evenly",
};

const buttonEnabledStyle = {
  backgroundColor: "#4CAF50",
  color: "white",
  border: "none",
  padding: "10px 20px",
  cursor: "pointer",
  borderRadius: "5px",
};

const buttonDisabledStyle = {
  backgroundColor: "#ccc",
  color: "white",
  border: "none",
  padding: "10px 20px",
  cursor: "not-allowed",
  borderRadius: "5px",
};
