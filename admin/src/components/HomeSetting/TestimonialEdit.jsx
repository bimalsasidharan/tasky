import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton, CKEditorInput } from "../Form/Form";
import { SubTab, SubInput } from "../Cms/TabNInput";

import { API } from "../../constant/api";

import { Link } from "react-router-dom/cjs/react-router-dom.min";

const TestimonialEdit = (props) => {
  const { id: cmsId } = props.match.params;
  const { data } = useSelector((state) => state.home);
 
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    reset,
    setError,
    control,
    clearErrors,
  } = useForm();

  const { response: getresponse, request: getrequest } = useRequest();
  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
 
  const ckEditorRef = useRef();

  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();
  const { response: responseFetchCms, request: requestFetchCms } = useRequest();

  useEffect(() => {
    document.title = "Tasky";
  }, []);

  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
  };

  useEffect(() => {
    if (props.match.params.id) {
      getrequest("GET", `admin/testimonial/${props.match.params.id}`);
    }
  }, [props.match.params.id]);

  const handleRemoveMedia = (e) => {
    setImgPreview("");
    setValue("image", "");
  };
  const handleonInstanceReady = (editor) => {
    ckEditorRef.current = editor;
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
    if (getresponse) {
      const subData = {};

      const enData = getresponse?.data?.testimonial?.content?.find(
        (lang) => lang.language_Id === "en"
      );

      const arData = getresponse?.data?.testimonial?.content?.find(
        (lang) => lang.language_Id === "ar"
      );
      setImgPreview(`${API.PORT}/${getresponse?.data?.testimonial?.image}`);

      subData["is_active"] = getresponse?.data?.testimonial?.is_active;
      subData["rating"] = getresponse?.data?.testimonial?.rating;
      if (enData) {
        const code = "en";
        subData["title-" + code] = enData.name;
        subData["description-" + code] = enData.description;
        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = "ar";
        subData["title-" + code] = arData.name;
        subData["description-" + code] = arData.description;
        setLangDataIds((prev) => [...prev, arData.id]);
      }

      reset({ ...subData });
    }
  }, [getresponse]);

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
      history.push("/testimonial");
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = { name: data["name"] };

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        name: data["title-" + code] ?? "",
        description: data["description-" + code] ?? "",
        language_Id: code,
        rating: data["rating"],
      });

      if (languages[i].default) {
        defaultData.title = data["title-" + code];

        defaultData.description = data["description-" + code];

        if (data["description-" + code].length === 0) {
          setError("description-" + code, {
            type: "required",
          });
          return;
        }
      }
    }
    const formData = new FormData();
    formData.append("payload", JSON.stringify(dataToSend));
    formData.append("is_active", data["is_active"]);
    formData.append("rating", data["rating"]);

    if (data?.image[0]) {
      formData.append("image", data.image[0]);
    }

    request(
      "PUT",
      `admin/testimonial/update/${props.match.params.id}`,
      formData
    );
  };

  const InputFields = [
    [
      {
        Component: Input,
        type: "text",
        label: "Name",
        name: "title",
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
        label: "About",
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
        required: false,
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
            name="image1"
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
      label: "Active",
      type: "checkbox",
      name: "is_active",
      registerFields: {
        required: false,
        // disabled: true,
      },
      inputData: { readOnly: false },
    },
    {
      Component: Input,
      label: "Rating",
      type: "text",
      name: "rating",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: false },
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
        title="Edit Testimonial"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/testimonial", name: "Back To Testimonial Page" },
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
                            getValues={getValues}
                            setValue={setValue}
                            trigger={trigger}
                            required={lang.required}
                            titleName={"title-" + lang.code}
                            descName={"description-" + lang.code}
                            clearErrors={clearErrors}
                            isEdit={true}
                            differentname={"Title"}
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
