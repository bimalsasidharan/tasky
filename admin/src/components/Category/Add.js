import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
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
import { CKEditor } from "ckeditor4-react";

const Add = () => {
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
  const [imgPreview1, setImgPreview1] = useState();
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const [error, setaddFieldErrors] = useState([]);
  const inputRef = useRef();

  const [formValues, setFormValues] = useState({ en: [], ar: [] });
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

  const handleAddField = (e) => {
    e.preventDefault();
    const newValues = { ...formValues };
    newValues[currentLanguage].push("");
    setFormValues(newValues);

    register(
      `faq_answer-${currentLanguage}-${formValues[currentLanguage].length - 1}`,
      {
        required: "This field is required.",
      }
    );

  };

  const handleDelete = (index, lang_code) => {
    const newValues = { ...formValues };
    const newErrors = { ...error };

    newValues[currentLanguage] = newValues[currentLanguage].filter(
      (_, i) => i !== index
    );
    unregister(`faq_question-${currentLanguage}-${index}`);
    unregister(`faq_answer-${currentLanguage}-${index}`);

    setFormValues(newValues);
    setaddFieldErrors(newErrors);
  };

  const ckEditorRef = useRef();

  const { response, request } = useRequest();

  const history = useHistory();

  useEffect(() => {
    document.title = "Add Category - Tasky";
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
      toast.success("Category has been added successfully.");
      history.push("/category");
    }
  }, [response]);

  function filterFAQ(language, data) {
    const faqData = {
      en: [],
      ar: [],
    };

    if (language === "en") {
      // Filtering English FAQ
      let i = 0;
      while (data[`faq_question-en-${i}`] !== undefined) {
        faqData.en.push({
          question: data[`faq_question-en-${i}`],
          answer: data[`faq_answer-en-${i}`],
        });
        i++;
      }
    } else if (language === "ar") {
      // Filtering Arabic FAQ
      let i = 0;
      while (data[`faq_question-ar-${i}`] !== undefined) {
        faqData.ar.push({
          question: data[`faq_question-ar-${i}`],
          answer: data[`faq_answer-ar-${i}`],
        });
        i++;
      }
    }
    return faqData;
  }

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = {};
    let faqs = {};
    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;

      dataToSend.push({
        name: data["name-" + code] ?? "",
        description: data["description-" + code] ?? "",
        language_Id: code,
      });

  
    }

    const filteredFAQ = filterFAQ("en", data);

    const filteredFAQAr = filterFAQ("ar", data);



    const formData = new FormData();
    formData.append("content", JSON.stringify(dataToSend));

    if (data?.image?.length && data?.image[0]) {
      const imageType = data?.image[0].type;
      if (!imgArray.includes(imageType)) {
        toast.error("Please select image only in image.");
        return;
      } else {
        formData.append("icon", data?.image[0]);
      }
    }

    if (data?.image1?.length && data?.image1[0]) {
      const imageType = data?.image1[0].type;
      if (!imgArray.includes(imageType)) {
        toast.error("Please select image only in image.");
        return;
      } else {
        formData.append("image", data?.image1[0]);
      }
    }

    formData.append(
      "faq",
      JSON.stringify({ ar: filteredFAQAr.ar, en: filteredFAQ.en })
    );

    request("POST", "admin/category/create-category", formData);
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
      label: "Icon",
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
      label: "Image",
      type: "file",
      name: "image1",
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
      children: imgPreview1 && (
        <>
          <img
            src={imgPreview1}
            width={150}
            height={100}
            alt=""
            style={{ cursor: "pointer", marginBottom: "10px" }}
            data-fancybox
          />
          <Link
            to="#"
            name="image1"
            onClick={handleRemoveMedia}
            className="mx-3"
          >
            Remove
          </Link>
        </>
      ),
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
        title="Add New Category"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/category", name: "Back To Categories" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom ">
            <div class="card-header">
              <h3 class="card-title">Add New Category</h3>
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
                                        <h3>Add FAQ </h3>
                                      </div>

                                      {formValues[lang.code].map(
                                        (obj, index) => (
                                          <>
                                            <div className="col-md-12">
                                              <div className="form-group">
                                                <label>Question </label>
                                                <div className="input-button-flex">
                                                  <input
                                                    type="text"
                                                    placeholder="label"
                                                    className={`form-control form-control-solid form-control-lg  ${
                                                      errors[
                                                        `faq_question-${lang.code}-${index}`
                                                      ] && "is-invalid"
                                                    }`}
                                                    ref={inputRef}
                                                    {...register(
                                                      `faq_question-${lang.code}-${index}`,
                                                      {
                                                        required:
                                                          "this field required",
                                                        setValueAs: (v) =>
                                                          v.trim(),
                                                      }
                                                    )}
                                                  />
                                                </div>
                                                {errors[
                                                  `faq_question-${lang.code}-${index}`
                                                ] && (
                                                  <div className="invalid-feedback">
                                                    The feauter field is
                                                    required.
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                            <div className="col-md-12">
                                              <label>Answer </label>
                                              <div className="form-group">
                                                <CKEditor
                                                  initData={getValues(
                                                    `faq_answer-${lang.code}-${index}`
                                                  )}
                                                  editorUrl="https://cdn.ckeditor.com/4.22.1/standard/ckeditor.js"
                                                  config={{
                                                    versionCheck: false,
                                                    extraAllowedContent:
                                                      "p()[]{};div()[]{};li()[]{};ul()[]{};i()[]{*}",
                                                    allowedContent: true,
                                                    protectedSource: [
                                                      /<i[^>]*><\/i>/g,
                                                    ],
                                                  }}
                                                  onChange={({ editor }) => {
                                                    const data =
                                                      editor.getData();
                                                    setValue(
                                                      `faq_answer-${lang.code}-${index}`,
                                                      data
                                                    );
                                                    trigger(
                                                      `faq_answer-${lang.code}-${index}`
                                                    );
                                                    clearErrors(
                                                      `faq_answer-${lang.code}-${index}`
                                                    );
                                                  }}
                                                  onInstanceReady={
                                                    handleonInstanceReady
                                                  }
                                                />

                                                {errors[
                                                  `faq_answer-${lang.code}-${index}`
                                                ] && (
                                                  <div className="invalid-feedback">
                                                    The Answer field is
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
                                          </>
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

export default Add;
