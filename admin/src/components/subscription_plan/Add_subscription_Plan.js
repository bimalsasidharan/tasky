import React, { useEffect, useRef, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import {
  Textarea,
  RenderInputFields,
  SubmitButton,
  Input,
  CKEditorInput,
  SubTab,
  SubInput,
} from "../Form/Form";
import { imgArray } from "../../constant/constant";
import AddMoreFeature from "./AddMoreFeature";
import { extractFeatures } from "../../util/fn";
let renderCount = 0;

const Add_subscription_Plan = () => {
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
  const [imgPreview1, setImgPreview1] = useState();
  const [error, setaddFieldErrors] = useState([]);

  const validateForm = () => {
    let isValid = true;
    const newErrors = formValues[currentLanguage].map((value) => !value.trim());

    setaddFieldErrors((prevErrors) => ({
      ...prevErrors,
      [currentLanguage]: newErrors,
    }));

    isValid = !newErrors.includes(true);
    return isValid;
  };

  const handleChange = (e, index) => {
    const { value } = e.target;
    const values = { ...formValues };
    values[currentLanguage][index] = value;

    setFormValues(values);

    setaddFieldErrors((prevErrors) => {
      const newErrors = [...prevErrors[currentLanguage]];
      newErrors[index] = !value.trim();
      return { ...prevErrors, [currentLanguage]: newErrors };
    });
  };

  const handleAddField = (e) => {
    e.preventDefault();
    const newValues = { ...formValues };
    newValues[currentLanguage].push("");
    setFormValues(newValues);

    
  };

  const handleDelete = (index, lang_code) => {
    const newValues = { ...formValues };
    const newErrors = { ...error };

    newValues[currentLanguage] = newValues[currentLanguage].filter(
      (_, i) => i !== index
    );
    unregister(`feature-${lang_code}-${index}`);
    setFormValues(newValues);
    setaddFieldErrors(newErrors);
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
    trigger,
    getValues,
    clearErrors,
    setError,
    watch,
    unregister,
    reset,
  } = useForm({
    defaultValues: {
      feature: [{ featureName: "" }],
    },
  });
  const [formValues, setFormValues] = useState({ en: [], ar: [] });

  const [currentLanguage, setCurrentLanguage] = useState("en");
  const inputRef = useRef();
  const selectRef = useRef();

  const monthlyAmount = watch("monthlyAmount");
  const yearlyAmount = watch("yearlyAmount");

  const ckEditorRef = useRef();

  const { response, request } = useRequest();

  const history = useHistory();

  useEffect(() => {
    document.title = "Add Subscription Plan - Tasky";
  }, []);

  const handleonInstanceReady = (editor) => {
    ckEditorRef.current = editor;
  };
  useEffect(() => {
    if (languages) {
      ckEditorRef.current = {};

      languages.forEach((lang, index) => {
        register(`description-${lang.code}`, { required: true });

        ckEditorRef.current[lang.code] = null;
      });
    }
  }, [languages]);

  const displayImageHandler = (e) => {
    if (e.target.name == "image") {
      setImgPreview(URL.createObjectURL(e.target.files[0]));
      clearErrors("image");
    }
    if (e.target.name == "image1") {
      setImgPreview1(URL.createObjectURL(e.target.files[0]));
      clearErrors("image1");
    }
  };

  const handleRemoveMedia = (e) => {
    if (e.target.name == "image") {
      setImgPreview("");
      setValue("image", "");
      setError("image", { type: "required" });
      document.getElementsByName("image")[0].value = "";
    }
    if (e.target.name == "image1") {
      setImgPreview1("");
      setValue("image1", "");
      setError("image1", { type: "required" });
      document.getElementsByName("image1")[0].value = "";
    }
  };

  useEffect(() => {
    if (response) {
      toast.success("Plan has been added successfully.");
      history.push("/view-subscription-plan");
    }
  }, [response]);

  const validateAtLeastOne = () => {
    if (!monthlyAmount && !yearlyAmount) {
      return "At least one of Monthly Amount or Yearly Amount is required";
    }
    return true;
  };

  const onSubmit = (data) => {
    const validationResult = validateAtLeastOne();
    let feature = {};
    languages.map((it) => {
      const lang_data = extractFeatures(data, it.code);
      feature[it.code] = lang_data;
    });


 
    const dataToSend = {};
    const defaultData = {};
    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;

      dataToSend[code] = {
        name: data["name-" + code] ?? "",
        description: data["description-" + code] ?? "",
        language_Id: code,
      };

  
    }

    let amount = {
      monthly: data.monthly_amount,
      yearly: data.yearly_amount,
    };


    const formData = new FormData();
    formData.append("multi_lang_data", JSON.stringify(dataToSend));
    formData.append("name", data["name-en"]);
    formData.append("description", data["description-en"]);
    formData.append("levels", data.levels);
    formData.append("amount", JSON.stringify(amount));
    formData.append("features", JSON.stringify(feature));

    if (data.image[0]) {
      formData.append("image", data?.image[0]);
    }

    request("POST", "admin/create/subscription-plan", formData);
  };

  const InputFields = [
    [
      {
        Component: Input,
        type: "text",
        label: "Name",
        name: "name",
        colClass: "col-lg-12",
        registerFields: {
          required: true,
        },
      },
    ],
    [
      {
        Component: CKEditorInput,
        colClass: "col-xl-12",
        label: "Description",
        name: "description",
        registerFields: {
          required: true,
        },
        isRequired: true,
        getValues,
        setValue,
        trigger,
   
        handleonInstanceReady: { handleonInstanceReady },
        clearErrors,
        isEdit: false,
      },
    ],
  ];
  const ImageInputFields = [
    {
      Component: Input,
      label: "Image",
      type: "file",
      name: "image",
      registerFields: {
        required: true,
        setValueAs: (v) => v.trim(),
      },
      registerFieldsFeedback: {
        // pattern: "The zip code field must be a valid zip code.",
      },
      handleMedia: displayImageHandler,
      isMedia: true,
      accept: ".png, .jpg, .jpeg",
      control,
      children: imgPreview && (
        <>
          <img
            src={imgPreview}
            width={150}
            height={100}
            alt=""
            style={{ cursor: "pointer", marginBottom: "10px" }}
            data-fancybox
          />
          <Link
            to="#"
            name="image"
            onClick={handleRemoveMedia}
            className="mx-3"
          >
            Remove
          </Link>
        </>
      ),
    },

    {
      Component: Input,
      label: "Levels",
      type: "text",
      name: "levels",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: false },
    },

    {
      Component: Input,
      label: "Montly Price",
      type: "text",
      name: "monthly_amount",
      registerFields: {
        required: false,
       
      },
      inputData: { readOnly: false },
    },
    {
      Component: Input,
      label: "Yearly Price",
      type: "text",
      name: "yearly_amount",
      registerFields: {
        required: false,
      
      },
      inputData: { readOnly: false },
    },
  ];
  // Get the first key of the error object
  var firstKey = Object.keys(errors)[0];
  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Add New Subscription Plan"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/view-subscription-plan", name: "Back To Subscription Plans" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom ">
            <div class="card-header">
              <h3 class="card-title">Add New Subscription Plan</h3>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-xl-12">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="card card-custom gutter-b">
                      <div className="card-body">
                        <div className="row">
                          {ImageInputFields.map((input, index) => (
                            <input.Component
                              key={index}
                              {...input}
                              errors={errors}
                              register={register}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="card-header card-header-tabs-line">
                        <div className="card-toolbar">
                          <ul
                            className="nav nav-tabs nav-tabs-space-lg nav-tabs-line nav-bold nav-tabs-line-3x"
                            role="tablist"
                          >
                            {languages.length > 0 &&
                              languages.map((lang, index) => (
                                <SubTab
                                  key={index}
                                  name={lang.name}
                                  index={index}
                                  tabName={index + "one"}
                                  image={lang?.image}
                                  onClick={() => {
                                    setCurrentLanguage(lang.code);
                                  }}
                                />
                              ))}
                          </ul>
                        </div>
                      </div>

                      <div className="card-body px-0">
                        <div className="tab-content px-10">
                          {languages.length > 0 &&
                            languages.map((lang, index) => {
                             

                              return (
                                <>
                                  <SubInput
                                    key={index}
                                    index={index}
                                    errors={errors}
                                    register={register}
                                    required={true}
                                    InputFields={InputFields}
                                    code={lang.code}
                                    tabName={index + "one"}
                                    AddMoreComponant={
                                      <div className="dialog-box">
                                        <div>
                                          <h3>Add Extra Features</h3>
                                        </div>

                                        {formValues[lang.code].map(
                                          (obj, index) => (
                                            <div className="form-group">
                                              <label>Feature </label>
                                              <div className="input-button-flex">
                                                <input
                                                  type="text"
                                                  placeholder="label"
                                                  className={`form-control form-control-solid form-control-lg  ${
                                                    errors[
                                                      `feature-${lang.code}-${index}`
                                                    ] && "is-invalid"
                                                  }`}
                                                  ref={inputRef}
                                                  {...register(
                                                    `feature-${lang.code}-${index}`,
                                                    {
                                                      required:
                                                        "this field required",
                                                      setValueAs: (v) =>
                                                        v.trim(),
                                                    }
                                                  )}
                                                />

                                                {errors[
                                                  `feature-${lang.code}-${index}`
                                                ] && (
                                                  <div className="invalid-feedback">
                                                    The feauter field is
                                                    required.
                                                  </div>
                                                )}
                                                <button
                                                  className="btn btn-danger mr-1 mt-4"
                                                  onClick={(e) => {
                                                    e.preventDefault();
                                                    handleDelete(
                                                      index,
                                                      lang.code
                                                    );
                                                  }}
                                                >
                                                  Delete
                                                </button>
                                              </div>
                                            </div>
                                          )
                                        )}
                                        <button
                                          className="btn btn-primary mr-1"
                                          onClick={handleAddField}
                                        >
                                          Add
                                        </button>
                                      </div>
                                    }
                                  />
                                </>
                              );
                            })}
                        </div>

                        <div className="row"></div>
                      </div>
                    </div>

                    {/* <div className="row"></div> */}
                    <div className="row">
                      <div className="col-xl-12">
                        {Object.keys(errors).length > 0 ? (
                          <p className="invalid-feedback">
                            {errors[firstKey].type === "required"
                              ? "Please ensure all required fields are filled out before proceeding."
                              : null}
                          </p>
                        ) : null}
                        {errors.root && (
                          <p className="invalid-feedback">
                            {errors.root.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <SubmitButton
                      handleSubmit={handleSubmit}
                      onSubmit={onSubmit}
                      name="Submit"
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add_subscription_Plan;
