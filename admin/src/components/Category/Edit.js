import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { CKEditorInput, Input, SubmitButton } from "../Form/Form";
import { SubTab, SubInputCategory } from "./LangInput";
import { API } from "../../constant/api";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import { imgArray } from "../../constant/constant";
import { CKEditor } from "ckeditor4-react";

const TestimonialEdit = (props) => {
  const { id: cmsId } = props.match.params;
  const { data } = useSelector((state) => state.home);
  const [popularService, setpopularService] = useState(
    data[0]?.whyChooseSection
  );
  const [error, setaddFieldErrors] = useState([]);
  const [currentLanguage, setCurrentLanguage] = useState("en");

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
  const { response: getresponse, request: getrequest } = useRequest();
  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
  const [imgPreview1, setImgPreview1] = useState();
  const [langDataIds, setLangDataIds] = useState([]);
  const ckEditorRef = useRef();
  const { response, request } = useRequest();

  useEffect(() => {
    document.title = "Edit Category - Tasky";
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

    if (e.target.name == "image1") {
      setImgPreview1("");
      setValue("image1", "");
      setError("image1", { type: "required" });
      document.getElementsByName("image1")[0].value = "";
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
    getrequest(
      "GET",
      `admin/category/getOne-category/${props?.match?.params?.id}`
    );
  }, []);

  useEffect(() => {
    if (getresponse) {
      const { image, icon } = getresponse?.data ?? {};
      const subData = {};

      const enData = getresponse?.data?.content?.find(
        (lang) => lang.language_Id === "en"
      );

      const arData = getresponse?.data?.content?.find(
        (lang) => lang.language_Id === "ar"
      );
      setImgPreview(`${API.PORT}/${getresponse?.data?.image}`);
      setImgPreview1(`${API.PORT}/${getresponse?.data?.image1}`);

      if (enData) {
        const code = "en";
        subData["title-" + code] = enData.name;
        subData["description-" + code] = enData?.description;
        subData["slug-" + code] = enData?.slug;

        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = "ar";
        subData["title-" + code] = arData.name;
        subData["description-" + code] = arData?.description;
        subData["slug-" + code] = arData?.slug;

        setLangDataIds((prev) => [...prev, arData.id]);
      }

      setFormValues({
        en: getresponse?.data?.faq ? getresponse?.data?.faq["en"] : [],
        ar: getresponse?.data?.faq ? getresponse?.data?.faq["ar"] : [],
      });

      getresponse?.data?.faq &&
        getresponse?.data?.faq["en"].map((it, index) => {
         
          subData[`faq_question-en-${index}`] = it.question;
          subData[`faq_answer-en-${index}`] = it.answer;
        });
      getresponse?.data?.faq &&
        getresponse?.data?.faq["ar"].map((it, index) => {
         
          subData[`faq_question-ar-${index}`] = it.question;
          subData[`faq_answer-ar-${index}`] = it.answer;
        });

      reset({ ...subData });
      setValue("image", icon);
      setValue("image1", image);
    }
  }, [getresponse]);

  useEffect(() => {
    if (response) {
      toast.success("Category has been updated successfully.");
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
    const defaultData = { name: data["name"] };

    const filteredFAQ = filterFAQ("en", data);

    const filteredFAQAr = filterFAQ("ar", data);
    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        name: data["title-" + code] ?? "",
        description: data["description-" + code] ?? "",
        slug: data["slug-" + code] ?? "",
        language_Id: code,
      });

      if (languages[i].default) {
        defaultData.title = data["title-" + code];
      }
    }
    const formData = new FormData();
    formData.append("payload", JSON.stringify(dataToSend));
    formData.append("id", props?.match?.params?.id);

    if (data?.image?.length && data?.image[0]?.type) {
      const imageType = data?.image[0]?.type;
      
      formData.append("icon", data?.image[0]);
    }

    if (data?.image1?.length && data?.image1[0]) {
     
      formData.append("image", data?.image1[0]);
    }

    formData.append(
      "faq",
      JSON.stringify({ ar: filteredFAQAr.ar, en: filteredFAQ.en })
    );

    request("POST", "admin/category/update-category", formData);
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
      previewImage: imgPreview,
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
      previewImage: imgPreview1,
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

  const ratingInput = [
    {
      Component: Input,
      label: "Rating",
      type: "text",
      name: "rating",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: true },
    },
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Edit Category"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/category", name: "Back To Categories" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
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
                            titleName={"title-" + lang.code}
                            descName={"description-" + lang.code}
                            clearErrors={clearErrors}
                            isEdit={true}
                            AddMoreComponant={
                              <div className="dialog-box">
                                <div>
                                  <h3>Add FAQ </h3>
                                </div>

                                {formValues[lang.code].map((obj, index) => (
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
                                                required: "this field required",
                                                setValueAs: (v) => v.trim(),
                                              }
                                            )}
                                          />
                                        </div>
                                        {errors[
                                          `faq_question-${lang.code}-${index}`
                                        ] && (
                                          <div className="invalid-feedback">
                                            The feauter field is required.
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div className="col-md-12">
                                      <label>Answer </label>
                                      <div className="form-group">
                                        <CKEditor
                                          {...register(
                                            `faq_answer-${lang.code}-${index}`,
                                            {
                                              required:
                                                "This field is required.",
                                            }
                                          )}
                                          initData={getValues(
                                            `faq_answer-${lang.code}-${index}`
                                          )}
                                          editorUrl="https://cdn.ckeditor.com/4.22.1/standard/ckeditor.js"
                                          config={{
                                            versionCheck: false,
                                            extraAllowedContent:
                                              "p()[]{};div()[]{};li()[]{};ul()[]{};i()[]{*}",
                                            allowedContent: true,
                                            protectedSource: [/<i[^>]*><\/i>/g],
                                          }}
                                          onChange={({ editor }) => {
                                            const data = editor.getData();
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
                                            The Answer field is required.
                                          </div>
                                        )}
                                        <button
                                          className="btn btn-danger mr-1 mt-4"
                                          onClick={(e) => {
                                            e.preventDefault();
                                            handleDelete(index, lang.code);
                                          }}
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    </div>
                                  </>
                                ))}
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

export default TestimonialEdit;
