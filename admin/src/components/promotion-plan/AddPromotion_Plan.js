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
  SearchInput,
  SelectInput,
} from "../Form/Form";
import { imgArray } from "../../constant/constant";

import { extractFeatures } from "../../util/fn";
let renderCount = 0;

const AddPromotion_Plan = () => {
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
  const [imgPreview1, setImgPreview1] = useState();
  const [error, setaddFieldErrors] = useState([]);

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
  } = useForm();
  const {
    request: requestcategory,
    response: responsecategory,
    clear: clearCategory,
  } = useRequest();
  const {
    request: requestsubcategory,
    response: responsesubcategory,
    clear: clearsubCategory,
  } = useRequest();

  const [category, setCategory] = useState([]);
  const [subcategory, setSubCategory] = useState([]);
  const [formValues, setFormValues] = useState({ en: [], ar: [] });

  const [currentLanguage, setCurrentLanguage] = useState("en");

  const monthlyAmount = watch("monthlyAmount");
  const yearlyAmount = watch("yearlyAmount");

  const ckEditorRef = useRef();

  const { response, request } = useRequest();

  const history = useHistory();

  useEffect(() => {
    document.title = "Add Promotion Plan - Tasky";
    requestcategory("GET", `jobs/category?language=${"en"}`);
    // requestsubcategory("GET", `admin/subcategory-for-admin?language=${"en"}`);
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
    if (responsecategory) {
      if (responsecategory.status == true) {
        setCategory(responsecategory.data);
      }
      clearCategory();
    }
    if (responsesubcategory) {
      if (responsesubcategory.status == true) {
        setSubCategory(responsesubcategory.data);
      }
      clearsubCategory();
    }
  }, [responsecategory, responsesubcategory]);

  useEffect(() => {
    if (response) {
      toast.success("Plan has been added successfully.");
      history.push("/view-promotion-plan");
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


    let payload = {
      multi_lang_data: dataToSend,
      name: data["name-en"],
      description: data["description-en"],
      amount: data["amount"],
      category_id: data.category,
      subcategory_id: data.subcategory,
      promotion_days: data.promotion_days,
    };

    request("POST", "admin/create/promotion-plan", payload);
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
      Component: SelectInput,
      label: "Select Category",
      name: "category",

      registerFields: {
        required: true,
        minLength: 1,
      },
      onChange: (val) => {
        setValue("subcategory", "");
        requestsubcategory(
          "GET",
          `jobs/sub-category?language=en&category_id=${val}`
        );
      },

      children: (
        <>
          <option value={""}>Select Category</option>
          {category?.map((it) => {
            return <option value={it?._id}>{it?.contents[0]?.name}</option>;
          })}
        </>
      ),
    },
    {
      Component: SelectInput,
      label: "Select Subcategory",
      name: "subcategory",
      registerFields: {
        required: true,
        minLength: 1,
      },
      children: (
        <>
          <option value={""}>Select SubCategory</option>
          {subcategory?.map((it) => {
            return <option value={it?._id}>{it?.contents[0]?.name}</option>;
          })}
        </>
      ),
    },
    {
      Component: Input,
      label: "Amount",
      type: "text",
      name: "amount",
      registerFields: {
        required: true,
   
      },
      inputData: { readOnly: false },
    },
    {
      Component: Input,
      label: "Promotion Days",
      type: "text",
      name: "promotion_days",
      registerFields: {
        required: true,
      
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
        title="Add New Promotion Plan"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/view-promotion-plan", name: "Back To Promotion Plans" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom ">
            <div class="card-header">
              <h3 class="card-title">Add New Promotion Plan</h3>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-xl-12">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="card card-custom gutter-b">
                      <div className="card-body">
                        <div className="row">
                          {category && subcategory
                            ? ImageInputFields.map((input, index) => (
                                <input.Component
                                  key={index}
                                  {...input}
                                  errors={errors}
                                  register={register}
                                />
                              ))
                            : ""}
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

export default AddPromotion_Plan;
