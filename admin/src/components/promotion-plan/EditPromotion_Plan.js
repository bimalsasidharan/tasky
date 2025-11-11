import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { CKEditorInput, Input, SelectInput, SubmitButton } from "../Form/Form";
import { SubTab, SubInputCategory } from "../Category/LangInput";
import { API } from "../../constant/api";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import { imgArray } from "../../constant/constant";
import { extractFeatures } from "../../util/fn";

const EditPromotion_Plan = (props) => {
  const { id: cmsId } = props.match.params;
  const { data } = useSelector((state) => state.home);
  const [popularService, setpopularService] = useState(
    data[0]?.whyChooseSection
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    reset,
    setError,
    watch,
    control,
    unregister,
    clearErrors,
  } = useForm();
  const [category, setCategory] = useState([]);
  const [subcategory, setSubCategory] = useState([]);
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const inputRef = useRef();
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

  const monthlyAmount = watch("monthly_amount");
  const yearlyAmount = watch("yearly_amount");
  const [error, setaddFieldErrors] = useState([]);
  const [formValues, setFormValues] = useState({ en: [], ar: [] });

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

    const newErrors = { ...errors };
    newErrors[currentLanguage].push(false);
    setaddFieldErrors(newErrors);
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
  const { response: getresponse, request: getrequest, clear } = useRequest();
  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
  const [imgPreview1, setImgPreview1] = useState();
  const [langDataIds, setLangDataIds] = useState([]);
  const ckEditorRef = useRef();
  const { response, request } = useRequest();

  useEffect(() => {
    document.title = "Edit Category - Tasky";
    requestcategory("GET", `jobs/category?language=${"en"}`);
  }, []);
  const handleonInstanceReady = (editor) => {
    ckEditorRef.current = editor;
  };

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
  };

  useEffect(() => {
    if (languages) {
      languages.forEach((lang, index) => {
        if (lang.default) {
          register(`description-${lang.code}`, { required: true });
        } else {
          register(`description-${lang.code}`);
        }
      });
    }
  }, [languages]);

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
    getrequest(
      "GET",
      `admin/get/single/promotion-plan/${props?.match?.params?.id}`
    );
  }, []);
  useEffect(() => {
    if (getresponse) {
      const { amount, category_id, promotion_days, subcategory_id } =
        getresponse?.data ?? {};

      const subData = {};
      const multi_data = getresponse?.data?.multi_lang_data;

      subData["name-" + "en"] = multi_data["en"].name;
      subData["description-" + "en"] = multi_data["en"].description;

      subData["name-" + "ar"] = multi_data["ar"].name;
      subData["description-" + "ar"] = multi_data["ar"].description;

      subData["amount"] = amount;
      subData["subcategory"] = subcategory_id;
      subData["category"] = category_id;
      subData["promotion_days"] = promotion_days;
      reset({ ...subData });

      requestsubcategory(
        "GET",
        `jobs/sub-category?language=en&category_id=${category_id}`
      );
      clear();
    }
  }, [getresponse]);

  useEffect(() => {
    if (response) {
      toast.success("Plan has been updated successfully.");
      history.push("/view-promotion-plan");
    }
  }, [response]);

  const validateAtLeastOne = (monthlyAmount, yearlyAmount) => {
   
    if (!monthlyAmount && !yearlyAmount) {
      return "At least one of Monthly Amount or Yearly Amount is required";
    }
    return true;
  };

  const onSubmit = (data) => {

    const dataToSend = {};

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
    request(
      "POST",
      `admin/edit/promotion-plan/${props?.match?.params?.id}`,
      payload
    );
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

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Edit Promotions Plan"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/view-promotion-plan", name: "Back To Promotion Plans" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card card-custom gutter-b">
              <div className="card-body">
                <div className="row">
                  {subcategory.length && category.length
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
            </div>

            <div className="card card-custom gutter-b">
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
                          <SubInputCategory
                            key={index}
                            index={index}
                            errors={errors}
                            register={register}
                            getValues={getValues}
                            setValue={setValue}
                            trigger={trigger}
                            required={lang.required}
                            titleName={"name-" + lang.code}
                            descName={"description-" + lang.code}
                            clearErrors={clearErrors}
                            isEdit={true}
                          />
                        </>
                      );
                    })}
                </div>

                <div className="row">
                  <div className="col-xl-12">
                    {errors.root && (
                      <p className="invalid-feedback">{errors.root.message}</p>
                    )}
                  </div>
                </div>

                <SubmitButton
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  name="Update"
                  pxClass="px-10"
                />
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPromotion_Plan;
