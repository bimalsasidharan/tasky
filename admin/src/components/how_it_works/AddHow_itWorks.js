import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SelectInput, SubmitButton } from "../Form/Form";
import { SubTab, SubInput } from "../Cms/TabNInput";
import { API } from "../../constant/api";
import { Link } from "react-router-dom/cjs/react-router-dom.min";

const AddHow_itWorks = (props) => {
  const { id: cmsId } = props.match.params;
  const { data } = useSelector((state) => state.home);
  const [popularService, setpopularService] = useState(
    data[0]?.referEarn?.content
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

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();

  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();
  const { response: responseFetchCms, request: requestFetchCms } = useRequest();

  useEffect(() => {
    document.title = "Tasky";
  }, []);

  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
  };

  const handleRemoveMedia = (e) => {
    setImgPreview("");
    setValue("image", "");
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
    if (response) {
      toast.success("create successfully.");
      window.location.reload();
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = { name: data["name"] };

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        title: data["title-" + code] ?? "",
        description: data["description-" + code] ?? "",
        language_Id: code,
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
    formData.append("content", JSON.stringify(dataToSend));

    if (data?.image[0]) {
      formData.append("image", data.image[0]);
    }
    formData.append("key", data.key);

    request("POST", "admin/how_it_works/create", formData);
  };

  const InputFields = [
    {
      Component: Input,
      label: "Page Name",
      type: "text",
      name: "name",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: true },
    },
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
      Component: SelectInput,
      label: "Type",
      name: "key",
      registerFields: { required: true },
      children: (
        <>
          <option value="">{"Select Type"}</option>
          <option value="customer">{"Customer"}</option>
          <option value="provider">{"Provider"}</option>
        </>
      ),
    },
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Add How It's Work"
        links={[
          { to: "/", name: "Dashboard" },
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
                    languages.map((lang, index) => (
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
                        isEdit={false}
                        differentname={"Title"}
                      />
                    ))}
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

export default AddHow_itWorks;
