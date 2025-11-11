import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";
import { SubTab, SubInput } from "../Cms/TabNInput";
import { API } from "../../constant/api";
import { Link } from "react-router-dom/cjs/react-router-dom.min";

const Edit_HowIt_works = (props) => {
  const { id } = props.match.params;
  const { data } = useSelector((state) => state.home);
  const querySearch = new URLSearchParams(window.location.search);
  const [popularService, setpopularService] = useState();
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
    watch,
  } = useForm();

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState("");

  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();
  const { response: responseFetchData, request: requestFetchData } =
    useRequest();

  useEffect(() => {
    document.title = "Tasky";
    requestFetchData("GET", `admin/how_it_works/get_single/${id}`);
  }, []);

  useEffect(() => {
    if (responseFetchData) {
      const subData = {};
      setImgPreview(
        responseFetchData?.data?.image
          ? `${API.PORT}/${responseFetchData?.data?.image}`
          : ""
      );
      const enData = responseFetchData?.data?.content?.find(
        (lang) => lang.language_Id === "en"
      );

      const arData = responseFetchData?.data?.content?.find(
        (lang) => lang.language_Id === "ar"
      );

    

      if (enData) {
        const code = "en";
        subData["title-" + code] = enData.title;
        subData["description-" + code] = enData.description;
        subData["external_title-" + code] = enData.external_main_title;

        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = "ar";
        subData["title-" + code] = arData.title;
        subData["description-" + code] = arData.description;
        subData["external_title-" + code] = arData.external_main_title;
        setLangDataIds((prev) => [...prev, arData.id]);
      }

      reset({
        ...subData,
        key:
          responseFetchData?.data?.key?.slice(0, 1).toUpperCase() +
          responseFetchData?.data?.key?.slice(
            1,
            responseFetchData?.data?.key?.length
          ),
        send_url: responseFetchData?.data?.key,
      });
    }
  }, [responseFetchData]);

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
      toast.success("updated successfully.");
      history.push(`/how-works/get/${response?.key}`);
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = { name: data["name"] };

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      let obj = {
        title: data["title-" + code] ?? "",
        description: data["description-" + code] ?? "",
        language_Id: code,
      };
      if (querySearch.get("external") == "true") {
        obj["external_main_title"] = data["external_title-" + code];
      }
      dataToSend.push(obj);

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
    formData.append("id", id);

    request("PUT", "admin/how_it_works/update", formData);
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
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Edit"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: `/how-works/get/${watch("send_url")}`,
            name: "Back To  How It's Work" + ` ${watch("key")}`,
          },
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
                        isEdit={true}
                        differentname={"Title"}
                        external_title={
                          querySearch.get("external") == "true" ? true : false
                        }
                        externaltitleName={"external_title-" + lang.code}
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

export default Edit_HowIt_works;
