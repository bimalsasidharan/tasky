import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";
import { SubTab, SubInput, SubInputOnlyCkEditor } from "../Cms/TabNInput";
import { API } from "../../constant/api";
import { Link } from "react-router-dom/cjs/react-router-dom.min";

const FooterText = (props) => {
  const { id: cmsId } = props.match.params;
  const { data } = useSelector((state) => state.home);
  const [popularService, setpopularService] = useState(data[0]?.howDoes_itwork);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    reset,
    setError,
    clearErrors,
    control,
  } = useForm();

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);

  const [imgPreview, setImgPreview] = useState("");
  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();
  const { response: responseFetchfooter, request: requestFetchfooter } =
    useRequest();

  useEffect(() => {
    document.title = "Edit CMS - Tasky";
  }, []);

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
    requestFetchfooter("GET", "admin/footer/getOne-footerlink");
  }, []);

  useEffect(() => {
    if (responseFetchfooter) {
      const enData = responseFetchfooter?.data?.content?.find(
        (lang) => lang.language_Id === "en"
      );
      const subData = {};
      const arData = responseFetchfooter?.data?.content?.find(
        (lang) => lang.language_Id === "ar"
      );
      setImgPreview(`${API.PORT}/${responseFetchfooter?.data?.image}`);
      if (enData) {
        const code = enData.language_Id;

        subData["description-" + code] = enData.text;
        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = arData.language_Id;
        subData["description-" + code] = arData.text;
        setLangDataIds((prev) => [...prev, arData.id]);
      }

      reset({ ...subData });
    }
  }, [responseFetchfooter]);

  

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
      history.push("/footer-text");
      const enData = response?.data?.content?.find(
        (lang) => lang.language_Id === "en"
      );
      const subData = {};
      const arData = response?.data?.content?.find(
        (lang) => lang.language_Id === "ar"
      );
      setImgPreview(`${API.PORT}/${response?.data?.image}`);
      if (enData) {
        const code = enData.language_Id;

        subData["description-" + code] = enData.text;
        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = arData.language_Id;
        subData["description-" + code] = arData.text;
        setLangDataIds((prev) => [...prev, arData.id]);
      }

      reset({ ...subData });
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = { name: data["name"] };
    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        text: data["description-" + code] ?? "",
        language_Id: code,
      });

      if (languages[i].default) {
        defaultData.description = data["description-" + code];

        if (data["description-" + code].length === 0) {
          setError("description-" + code, {
            type: "required",
          });
          return;
        }
      }
    }
    const formdata = new FormData();

    formdata.append("payload", JSON.stringify(dataToSend));
    if (data.image[0]) {
      formdata.append("image", data.image[0]);
    }
    request("POST", "admin/footer/create-footertext", formdata);
  };

  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
  };

  const handleRemoveMedia = (e) => {
    setImgPreview("");
    setValue("image", "");
  };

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
        title="Footer Content"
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
                  {ImageInputFields.map((Input, index) => (
                    <Input.Component
                      key={index}
                      {...Input}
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
                      <SubInputOnlyCkEditor
                        key={index}
                        index={index}
                        errors={errors}
                        register={register}
                        getValues={getValues}
                        setValue={setValue}
                        trigger={trigger}
                        required={true}
                        titleName={"title-" + lang.code}
                        descName={"description-" + lang.code}
                        clearErrors={clearErrors}
                        isEdit={true}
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

export default FooterText;
