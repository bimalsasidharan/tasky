"use client";
import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import toast from "react-hot-toast";
import { getUserProfile } from "@/lib/slice/auth";
import { useDispatch, useSelector } from "react-redux";
import {
  LABELS,
  MY_PROFILE_CONTENT,
  ERR_MESSAGE,
  COMMON_MODAL,
} from "@/utils/constant";
import Loader from "@/components/Loader";
import Link from "next/link";
import ProfileLevelSlider from "../ProfileLevelSlider";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import Modal from "react-bootstrap/Modal";
import ImageCropper from "../imageCroper/ImageCropper";

const PersnolForm = ({ info, image }) => {
  const {
    register,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
    control,
  } = useForm();


  
  const { request, response, loading } = useRequest();
  const [countryCode, setCountryCode] = useState("in");
  const [contact, setContact] = useState("");
  const [imagePreview, setImagePreview] = useState("/assets/img/userdummy.png");
  const [defualtVal, setdefualtVal] = useState("");
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [showCropperModal, setShowCropperModal] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [croppedImage, setCroppedImage] = useState(null);
  const [crop, setCrop] = useState({ unit: "%", width: 100, height: 100 });
  const [errorMessage, setErrorMessage] = useState("");

  const cropperRef = React.createRef();

  function setFormValue(info, image) {
    setImagePreview(image);
    setValue("first_name", info?.firstName);
    setValue("last_name", info?.lastName);
    setValue("email", info?.email);
    setCountryCode(info.countryCode);
    setValue("contact", info.countryCode + info.contact);
    setContact(info.countryCode + info.contact);
    setdefualtVal(info.countryCode + info.contact);
  }

  useEffect(() => {
    if (info || image) {
      setFormValue(info, image);
    }
  }, [info, image]);

  const onsubmit = (data) => {
    const formdata = new FormData();
    formdata.append("firstName", data?.first_name);
    formdata.append("lastName", data?.last_name);
    formdata.append("email", data?.email);
    formdata.append("contact", contact.replace(countryCode, ""));
    formdata.append("countryCode", countryCode);
    let file;
    if (data?.profilePic && data?.profilePic[0]) {
      file = data?.profilePic[0];
    }
    if (croppedImage) {
      file = croppedImage;
    }

    formdata.append("profilePic", file && file);
    request("POST", apis.UPDATE_PERSNOL_INFO, formdata);
  };

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        setFormValue(response?.data?.data, response?.data?.profilePic);
        toast.success(response?.message);
        dispatch(getUserProfile());
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file); 
      setShowCropperModal(true); 
    }
  };

  const handleCrop = () => {
    if (imageFile && crop) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        const image = new Image();
        image.src = imageData;

        image.onload = () => {
          const { x, y, width, height } = crop;
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(image, x, y, width, height, 0, 0, width, height);

          const croppedDataUrl = canvas.toDataURL(); 
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const croppedFile = new File([blob], imageFile.name, {
                  type: "image/jpeg", 
                });

                setCroppedImage(croppedFile);
                setImagePreview(URL.createObjectURL(croppedFile)); 
              }
            },
            "image/jpeg", 
            0.9 
          );
          setImagePreview(croppedDataUrl); 
          setShowCropperModal(false); 
        };
      };
      reader.readAsDataURL(imageFile);
    }
  };

  function base64ToFile(base64String, fileName, fileType) {
    const base64Data = base64String.split(",")[1];

    const binaryData = atob(base64Data);

    const byteArray = new Uint8Array(binaryData.length);

    for (let i = 0; i < binaryData.length; i++) {
      byteArray[i] = binaryData.charCodeAt(i);
    }

    const blob = new Blob([byteArray], { type: fileType });

    const file = new File([blob], fileName, { type: fileType });

    return file;
  }
  const updateAvatar = (imgSrc) => {
    const fileName = "image.png";
    const fileType = "image/png";
    const file = base64ToFile(imgSrc, fileName, fileType);

    setCroppedImage(file);
    setImagePreview(imgSrc);
  };

  return (
    <>
      {loading && <Loader />}
      {/* <ImageCropper user={user} selected_languageCode={selected_languageCode} /> */}
      <div className="dash-whiteBox">
        <div className="myProfile_upload">
          <div className="avatar-upload">
            <div className="avatar-edit">
              <input
                className="Upload_input"
                type="file"
                id="imageUpload"
                accept=".png, .jpg, .jpeg"
                onChange={async (e) => {
                  const file = e.target.files[0];
                  const allowedExtensions = /(\.jpg|\.jpeg|\.png)$/i;

                  if (file && allowedExtensions.test(file.name)) {
                    handleImageChange(e);
                    setImagePreview(URL.createObjectURL(e.target.files[0]));
                    setValue("profilePic", e.target.files);
                    setErrorMessage("");
                  } else {
                    setErrorMessage(
                      COMMON_MODAL[selected_languageCode]["IMAGE_VALIDATION"]
                    );
                  }
                }}
              />
              <label className="Upload_icon" htmlFor="imageUpload">
                <svg
                  width="13"
                  height="10"
                  viewBox="0 0 13 10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4.67088 0L3.95176 1.43823H1.50676C0.949017 1.43823 0.5 1.88725 0.5 2.445V8.77324C0.5 9.33098 0.949017 9.78 1.50676 9.78H11.2868C11.8445 9.78 12.2935 9.33098 12.2935 8.77324V2.445C12.2935 1.88725 11.8445 1.43823 11.2868 1.43823H8.84176L8.12264 0H4.67088ZM6.39676 2.58882C8.05972 2.58882 9.41705 3.94617 9.41705 5.60911C9.41705 7.27207 8.05972 8.62941 6.39676 8.62941C4.73382 8.62941 3.37647 7.27207 3.37647 5.60911C3.37647 3.94617 4.73383 2.58882 6.39676 2.58882ZM6.39676 3.45176C5.20019 3.45176 4.23941 4.41255 4.23941 5.60911C4.23941 6.80569 5.20021 7.76647 6.39676 7.76647C7.59336 7.76647 8.55411 6.80569 8.55411 5.60911C8.55411 4.41255 7.59336 3.45176 6.39676 3.45176Z"
                    fill="white"
                  />
                </svg>
              </label>
            </div>
            {user && (
              <div className="avatar-preview">
                <div
                  id="imagePreview"
                  style={{
                    backgroundImage: `url(${
                      imagePreview ? imagePreview : "/assets/img/userdummy.png"
                    })`,
                  }}
                ></div>
              </div>
            )}
          </div>
          <span className="error_message">{errorMessage && errorMessage}</span>
          <div className="profile_uploadName">
            <h3 className="profile-title">
              {" "}
              {user && user.firstName + " " + user.lastName}
            </h3>
          </div>{" "}
          {user?.sub_role != "sub-provider" ? (
            <>
              <ProfileLevelSlider
                selected_languageCode={selected_languageCode}
                user={user}
              />
            </>
          ) : (
            ""
          )}
        </div>
        <form className="form_input_box" onSubmit={handleSubmit(onsubmit)}>
          <div className="row">
            <div className="col-sm-12 col-xl-6">
              <div className="form-group ">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.FIRST_NAME}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control border-input"
                  {...register("first_name", {
                    required: `${ERR_MESSAGE[selected_languageCode]?.FIRST_NAME}`,
                    pattern: {
                      value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                      message:
                        ERR_MESSAGE[selected_languageCode]?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                />
                <span className="error_message">
                  {errors.first_name && `${errors.first_name.message}`}
                </span>
              </div>
            </div>

            <div className="col-sm-12 col-xl-6">
              <div className="form-group ">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.LAST_NAME}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control border-input"
                  {...register("last_name", {
                    required: `${ERR_MESSAGE[selected_languageCode]?.LAST_NAME}`,
                    pattern: {
                      value: /^[A-Za-z\s]*$/, // Only letters and spaces allowed, no numbers
                      message:
                        ERR_MESSAGE[selected_languageCode]?.SPECIAL_CHARACTERS, // Custom error message for invalid characters
                    },
                    setValueAs: (v) => v.trim(),
                  })}
                />
                <span className="error_message">
                  {errors.last_name && `${errors.last_name.message}`}
                </span>
              </div>
            </div>

            <div className="col-sm-12 col-xl-6">
              <div className="form-group ">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.EMAIL}{" "}
                  <span className="text-danger">*</span>
                </label>
                <div className="position-relative">
                  <input
                    type="email"
                    className="form-control border-input padding-right"
                    disabled
                    {...register("email", {
                      required: `${ERR_MESSAGE[selected_languageCode]?.EMAIL}`,
                      pattern: {
                        value: "",
                        message: "",
                      },
                      setValueAs: (v) => v.trim(),
                    })}
                  />
                  {/* <span className="verify-btn">{MY_PROFILE_CONTENT[selected_languageCode]?.VERIFY}</span> */}
                </div>
                <span className="error_message">
                  {errors.email && `${errors.email.message}`}
                </span>
              </div>
            </div>

            <div className="col-sm-12 col-xl-6">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode]?.CONTACT}{" "}
                  <span className="text-danger">*</span>
                </label>

                <Controller
                  name="contact"
                  control={control}
                  defaultValue=""
                  rules={{
                    required: `${ERR_MESSAGE[selected_languageCode]?.CONTACT}`,
                    validate: (value) =>
                      value.length >= 10 || "Phone number is invalid",
                  }}
                  render={({ field }) => (
                    <PhoneInput
                      country={"us"}
                      value={field.value}
                      onChange={(value, data) => {
                        setValue("contact", value);
                        setContact(value.slice(data.dialCode.length));
                        setCountryCode(`+${data.dialCode}`);
                      }}
                      inputProps={{
                        name: "contact",
                        required: true,
                        autoFocus: true,
                        style: { paddingLeft: "47px" },
                      }}
                    />
                  )}
                />
                {errors.contact && (
                  <label className="error_message">
                    {errors.contact.message}
                  </label>
                )}
              </div>
            </div>
          </div>
          <div className="form_buttonBox">
            <button
              disabled={loading}
              type="submit"
              className="theme_button save-btn"
            >
              {MY_PROFILE_CONTENT[selected_languageCode]?.SAVE}
            </button>
            <Link href="/promotion-plan" className="theme_button">
              {MY_PROFILE_CONTENT[selected_languageCode]?.PROMOTION}
            </Link>
            <button
              onClick={(e) => {
                setFormValue(info, image);
              }}
              type="button"
              className="theme_button"
            >
              {MY_PROFILE_CONTENT[selected_languageCode]?.CANCEL}
            </button>
          </div>
        </form>
      </div>
      {/* Cropper Modal */}
      <Modal
        show={showCropperModal}
        onHide={() => setShowCropperModal(false)}
        centered
        dialogClassName="ImgCroper_box"
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title>Crop Image</Modal.Title>
        </Modal.Header>
        <Modal.Body>
       

          <ImageCropper
            updateAvatar={updateAvatar}
            closeModal={() => setShowCropperModal(false)}
            imageFile={imageFile && URL.createObjectURL(imageFile)}
          />
        </Modal.Body>
        <Modal.Footer>
          
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PersnolForm;
