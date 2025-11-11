import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import useRequest from "../../../hooks/useRequest";
import Breadcrumb from "../../Breadcrumb/Breadcrumb";
import { imgArray } from "../../../constant/constant";
import {
  Textarea,
  RenderInputFields,
  SubmitButton,
  Input,
  CKEditorInput,
  SubTab,
  SubInput,
} from "../../Form/Form";

const Add = (props) => {
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
  const categoryId = props?.match?.params?.id;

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
  } = useForm();

  const ckEditorRef = useRef();

  const { response, request } = useRequest();

  const history = useHistory();

  useEffect(() => {
    document.title = "Add Sub-Category - Tasky";
  }, []);


  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
    clearErrors("image");
  };

  const handleRemoveMedia = (e) => {
    setImgPreview("");
    setValue("image", "");
    setError("image", { type: "required" });
    document.getElementsByName("image")[0].value = "";
  };

  useEffect(() => {
    if (response) {
      if (response?.status) {
        toast.success("Sub-category has been added successfully.");
        history.push(`/category/${categoryId}/subcategory`);
      }
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = {};
    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;

      dataToSend.push({
        name: data["name-" + code] ?? "",
        description: data["description-" + code] ?? "",
        language_Id: code,
      });

      if (languages[i].default) {
        defaultData.name = data["name-" + code];
        defaultData.description = data["description-" + code];
      }
    }



    const formData = new FormData();
    formData.append("category_id", categoryId);
    formData.append("content", JSON.stringify(dataToSend));

    if (data?.image?.length && data?.image[0]) {
      const imageType = data?.image[0].type;

      if (!imgArray.includes(imageType)) {
        toast.error("Please select image only in image.");
        return;
      } else {
        formData.append("image", data?.image[0]);
      }
    }

    request("POST", "admin/category/create-subcategory", formData);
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
        label: "description",
        name: "description",
        registerFields: {
          required: true,
        },
        isRequired: true,
        getValues,
        setValue,
        trigger,
      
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
        title="Add Sub-Category"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: `/category/${categoryId}/subcategory`,
            name: "Back To Sub-Categories",
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom ">
            <div class="card-header">
              <h3 class="card-title">Add New Sub-Category</h3>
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
