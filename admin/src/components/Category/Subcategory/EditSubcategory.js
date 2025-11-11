import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../../hooks/useRequest";
import Breadcrumb from "../../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../../Form/Form";
import { SubTab, SubInputCategory, SubInputsubCategory } from "../LangInput";
import { API } from "../../../constant/api";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import { imgArray } from "../../../constant/constant";

const EditSubcategory = (props) => {
  const { id: cmsId } = props.match.params;
  const categoryId = props?.match?.params?.cateid ?? "";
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
    control,
    clearErrors,
  } = useForm();

  const { response: getresponse, request: getrequest, loading } = useRequest();
  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
 
  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();

  useEffect(() => {
    document.title = "Edit Sub-Category - Tasky";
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
      `admin/category/getOne-subcategory/${props?.match?.params?.id}`
    );
  }, []);
  useEffect(() => {
    if (getresponse) {
      const subData = {};

      const enData = getresponse?.data?.content?.find(
        (lang) => lang.language_Id === "en"
      );

      const arData = getresponse?.data?.content?.find(
        (lang) => lang.language_Id === "ar"
      );
      setImgPreview(`${API.PORT}/${getresponse?.data?.image}`);

      if (enData) {
        const code = "en";
        subData["title-" + code] = enData.name;
        subData["slug-" + code] = enData?.slug;
        subData["description-" + code] = enData?.description;
        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = "ar";
        subData["title-" + code] = arData.name;
        subData["slug-" + code] = arData?.slug;
        subData["description-" + code] = arData?.description;

        setLangDataIds((prev) => [...prev, arData.id]);
      }

      reset({ ...subData });
    }
  }, [getresponse]);

  useEffect(() => {
    if (response) {
      if (response?.status) {
        toast.success("Sub-category has been updated successfully.");
        history.push(`/category/${categoryId}/subcategory`);
      }
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = { name: data["name"] };

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        name: data["title-" + code] ?? "",
        slug: data["slug-" + code] ?? "",
        description: data["description-" + code] ?? "",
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
      if (!imgArray.includes(imageType)) {
        toast.error("Please select image only in image.");
        return;
      } else {
        formData.append("image", data?.image[0]);
      }
    }
    request("POST", "admin/category/update-sub-category", formData);
  };

  const InputFields = [
    {
      Component: Input,
      label: "Active",
      type: "text",
      name: "name",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: false },
    },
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
        title="Edit Sub-Category"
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
              <h3 class="card-title">Edit Sub-Category</h3>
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
                                  />
                                </>
                              );
                            })}
                        </div>

                        <div className="row"></div>
                      </div>
                    </div>


                    <SubmitButton
                      handleSubmit={handleSubmit}
                      onSubmit={onSubmit}
                      name="Update"
                      pxClass="px-10"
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

export default EditSubcategory;
