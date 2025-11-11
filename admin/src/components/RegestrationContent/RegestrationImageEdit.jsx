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
import { imgArray } from "../../constant/constant";

const RegestrationImageEdit = (props) => {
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
    control,
    clearErrors,
  } = useForm();

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState();
 

  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();
  const { response: getimgResponse, request: getimgRequest } = useRequest();
  const { response: responseFetchCms, request: requestFetchCms } = useRequest();
  let title =
  props.match.params.id == "login"
    ? "Login Image"
    : props.match.params.id == "signup"
    ? "Signup Image"
    : props.match.params.id == "otp"
    ? "OTP Image"
    : props.match.params.id == "role"
    ? "Role Image"
    : props.match.params.id == "resetpassword"
    ? "Reset Password Image"
    : props.match.params.id == "forgotpassword"
    ? "Forgot Password Image"
    : "";

  useEffect(() => {
    document.title = `Edit ${title} - Tasky`;
  }, []);

  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
    clearErrors("image");
  };

  const handleRemoveMedia = (e) => {
    setImgPreview("");
    setValue("image", "");
    setError("image", {type:"required"});
    document.getElementsByName("image")[0].value = "";
  };

  useEffect(() => {
    getimgRequest(
      "GET",
      `regestration-text/getOne-image/${props.match.params.id}`
    );
  }, []);

  useEffect(() => {
    if (getimgResponse) {
      setImgPreview(`${API.PORT}/${getimgResponse.data.image}`);
    }
  }, [getimgResponse]);

  useEffect(() => {
    if (response) {
      toast.success(`${title} has been updated successfully.`);
      history.push("/auth-content-images/view");
    }
  }, [response]);

  const onSubmit = (data) => {
    const formData = new FormData();

    formData.append("key", props?.match?.params?.id);

    if (data?.image?.length && data?.image[0]?.type) {
      const imageType = data?.image[0]?.type;
      if (!imgArray.includes(imageType)) {
        toast.error("Please select image only in image.");
        return;
      } else {
        formData.append("image",  data?.image[0]);
      }
    }

    request("POST", "regestration-text/add-images", formData);
  };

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
      previewImage:imgPreview,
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
      title={`Edit ${title}`}
      links={[
        { to: "/", name: "Dashboard" },
          { to: "/auth-content-images/view", name: `Back To All Images` },
      ]}
    />

    <div className="d-flex flex-column-fluid">
      <div className=" container ">
        <div className="card card-custom ">
          <div class="card-header">
            <h3 class="card-title">Edit {title}</h3>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-xl-12">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="card card-custom gutter-b">
                  

                    <div className="card-body px-0">
                      <div className="tab-content px-10">
                        {ImageInputFields.map((input, index) => (
                          <input.Component
                            key={index}
                            {...input}
                            errors={errors}
                            register={register}
                          />
                        ))}
                      </div>

                      <div className="row"></div>
                    </div>
                  </div>

                  <div className="row"></div>

                  <SubmitButton
                    handleSubmit={handleSubmit}
                    onSubmit={onSubmit}
                    name="Update"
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

export default RegestrationImageEdit;
