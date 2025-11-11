"use client";
import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";

import { convertImageToBase64 } from "@/utils/helper";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useDispatch, useSelector } from "react-redux";
import ChangePassword from "./ChangePassword";
import Loader from "@/components/Loader";
import {
  CUSTOMER_PROFILE_CONTENT,
  LABELS,
  ERR_MESSAGE,
  COMMON_MODAL,
} from "@/utils/constant";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import ProfileLevelSlider from "../ProfileLevelSlider";
import { getUserProfile } from "@/lib/slice/auth";
import ReactCrop, {
  centerCrop,
  convertToPixelCrop,
  makeAspectCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

import Modal from "react-bootstrap/Modal";
import setCanvasPreview from "../imageCroper/setCanvasPreview";
import Profile from "../imageCroper/Profile";
import ImageCropper from "../imageCroper/ImageCropper";

const ASPECT_RATIO = 1;
const MIN_DIMENSION = 150;
const CustomerProfile = () => {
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

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [showCropperModal, setShowCropperModal] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [croppedImage, setCroppedImage] = useState(null);
  const [crop, setCrop] = useState({ unit: "%", width: 100, height: 100 });
  const [errorMessage, setErrorMessage] = useState("");

  const cropperRef = React.createRef();
  const [countryCode, setCountryCode] = useState("in");
  const [contact, setContact] = useState("");
  const [defualtVal, setdefualtVal] = useState("");
  const { request, response, loading } = useRequest();
  const [imagePreview, setImagePreview] = useState("/assets/img/userdummy.png");

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setCroppedImage(null);
      setImageFile(file); 
      setShowCropperModal(true); 
    }
  };

  const handleCrop = () => {
    if (imageFile && crop) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result;
        const image = new Image();
        image.src = imageData;

        image.onload = () => {
          const scaleX = image.naturalWidth / image.width;
          const scaleY = image.naturalHeight / image.height;

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          const { x, y, width, height } = crop;
          canvas.width = width;
          canvas.height = height;

          ctx.drawImage(
            image,
            x * scaleX,
            y * scaleY,
            width * scaleX,
            height * scaleY,
            0,
            0,
            width,
            height
          );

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
          setShowCropperModal(false); 
        };
      };

      reader.readAsDataURL(imageFile); 
    }
  };

  useEffect(() => {
    if (user) {
      setValue("firstName", user.firstName);
      setValue("lastName", user.lastName);
      setValue("email", user.email);
      setValue("profilePic", "");
      setValue("country", user.country);
      setValue("country_flag_code", user.country_flag_code);
      setCountryCode(user.countryCode);
      setValue("contact", user.countryCode + user.contact);
      setContact(user.countryCode + user.contact);
      setdefualtVal(user.countryCode + user.contact);

      setImagePreview(user.profilePic);
    }
  }, [user]);

  useEffect(() => {
    dispatch(getUserProfile());
  }, []);

  const onsubmit = (data) => {
    const formdata = new FormData();
    formdata.append("firstName", data.firstName);
    formdata.append("lastName", data.lastName);
    formdata.append("email", data.email);
    formdata.append("contact", contact.replace(countryCode, ""));
    formdata.append("countryCode", countryCode);
    formdata.append("country", data.country);
    formdata.append("country_flag_code", data.country_flag_code);
    let file;
    if (data?.profilePic && data?.profilePic[0]) {
      file = data?.profilePic[0];
    }
    if (croppedImage) {
      file = croppedImage;
    }
    formdata.append("profilePic", file && file);

    request("PUT", apis.UPDATEPROFILE, formdata);
  };

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        toast.success(response?.message);
        dispatch(getUserProfile());
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);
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
      <div className="content-right">
        <div className="dash-borderBox">
          <div className="setup-tabsBox">
            <ul className="nav nav-pills" id="pills-tab" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link tab-link active"
                  id="Personal-tab"
                  data-bs-toggle="pill"
                  data-bs-target="#Personal"
                  type="button"
                  role="tab"
                  aria-controls="Personal"
                  aria-selected="true"
                >
                  {
                    CUSTOMER_PROFILE_CONTENT[selected_languageCode]
                      ?.PERSONAL_INFO
                  }
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link tab-link"
                  id="Password-tab"
                  data-bs-toggle="pill"
                  data-bs-target="#Password"
                  type="button"
                  role="tab"
                  aria-controls="Password"
                  aria-selected="false"
                  tabIndex="-1"
                >
                  {CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.CHANGE_PASS}
                </button>
              </li>
            </ul>
            <div className="tab-content" id="pills-tabContent">
              <div
                className="tab-pane fade active show"
                id="Personal"
                role="tabpanel"
                aria-labelledby="Personal-tab"
              >
                <div className="profile-section">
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
                              const url = await convertImageToBase64(file);
                              handleImageChange(e);
                              setImagePreview(url);
                              setValue("profilePic", e.target.files);
                              setErrorMessage(""); 
                            } else {
                              setErrorMessage(
                                COMMON_MODAL[selected_languageCode][
                                  "IMAGE_VALIDATION"
                                ]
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
                                imagePreview
                                  ? imagePreview
                                  : "/assets/img/userdummy.png"
                              })`,
                            }}
                          ></div>
                        </div>
                      )}
                    </div>
                    <span className="error_message">
                      {errorMessage && errorMessage}
                    </span>
                    <div className="profile_uploadName">
                      <h3 className="profile-title">
                        {user && user.firstName + " " + user.lastName}
                      </h3>
                    </div>

                    <ProfileLevelSlider
                      selected_languageCode={selected_languageCode}
                      user={user}
                    />
                  </div>
                  {user && (
                    <form
                      className="form_input_box abs-button"
                      onSubmit={handleSubmit(onsubmit)}
                    >
                      <div className="row">
                        <div className="col-sm-12 col-xl-6">
                          <div className="form-group">
                            <label className="form-label">
                              {LABELS[selected_languageCode]?.FIRST_NAME}
                            </label>
                            <input
                              type="text"
                              className="form-control font-size"
                              {...register("firstName", {
                                required: `${ERR_MESSAGE[selected_languageCode]?.FIRST_NAME}`,
                                setValueAs: (v) => v.trim(),
                                pattern: {
                                  value: /^[A-Za-z\s]*$/,
                                  message:
                                    ERR_MESSAGE[selected_languageCode]
                                      ?.SPECIAL_CHARACTERS, 
                                },
                              })}
                            />
                            <span className="error_message">
                              {errors.firstName &&
                                `${errors.firstName.message}`}
                            </span>
                          </div>
                        </div>
                        <div className="col-sm-12 col-xl-6">
                          <div className="form-group">
                            <label className="form-label">
                              {LABELS[selected_languageCode]?.LAST_NAME}
                            </label>
                            <input
                              type="text"
                              className="form-control font-size"
                              {...register("lastName", {
                                required: `${ERR_MESSAGE[selected_languageCode]?.LAST_NAME}`,
                                setValueAs: (v) => v.trim(),
                                pattern: {
                                  value: /^[A-Za-z\s]*$/, 
                                  message:
                                    ERR_MESSAGE[selected_languageCode]
                                      ?.SPECIAL_CHARACTERS,
                                },
                              })}
                            />
                            <span className="error_message">
                              {errors.lastName && `${errors.lastName.message}`}
                            </span>
                          </div>
                        </div>
                        <div className="col-sm-12 col-xl-6">
                          <div className="form-group">
                            <label className="form-label">
                              {LABELS[selected_languageCode]?.EMAIL}
                            </label>
                            <input
                              type="email"
                              className="form-control font-size"
                              {...register("email", {
                                required: `${ERR_MESSAGE[selected_languageCode]?.EMAIL}`,
                                setValueAs: (v) => v.trim(),
                              })}
                              disabled
                            />
                            <span className="error_message">
                              {errors.email && `${errors.email.message}`}
                            </span>
                          </div>
                        </div>
                        <div className="col-sm-12 col-xl-6">
                          <div className="form-group">
                            <label className="form-label">
                              {LABELS[selected_languageCode]?.CONTACT}
                            </label>

                            <Controller
                              name="contact"
                              control={control}
                              defaultValue=""
                              rules={{
                                required: `${ERR_MESSAGE[selected_languageCode]?.CONTACT}`,
                                validate: (value) =>
                                  value.length >= 10 ||
                                  "Phone number is invalid",
                              }}
                              render={({ field }) => (
                                <PhoneInput
                                  country={"us"}
                                  value={field.value}
                                  onChange={(value, data) => {
                                    setValue(
                                      "country_flag_code",
                                      data.countryCode
                                    );
                                    setValue("country", data.name);
                                    setValue("contact", value);
                                    setContact(
                                      value.slice(data.dialCode.length)
                                    );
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
                            {/* {errors.contact && <p>{errors.contact.message}</p>} */}
                          </div>
                        </div>
                     
                      </div>
                      <div className="theme-borderBox">
                        <button
                          type="submit"
                          disabled={loading}
                          className="btn-primary theme-btn"
                        >
                          {
                            CUSTOMER_PROFILE_CONTENT[selected_languageCode]
                              ?.EDIT
                          }
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
              <div
                className="tab-pane fade"
                id="Password"
                role="tabpanel"
                aria-labelledby="Password-tab"
              >
                <ChangePassword />
              </div>
            </div>
          </div>
        </div>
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
      </Modal>
    </>
  );
};

export default CustomerProfile;
