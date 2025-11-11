import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import moment from "moment";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import GooglePlace from "../../util/Googleplace";

import {
  Input,
  SelectInput,
  Textarea,
  RenderInputFields,
  SubmitButton,
  ReactSelectInput,
  PhoneNumber,
} from "../Form/Form";
import { imgArray } from "../../constant/constant";

const Add = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    setValue,
    control,
  } = useForm();

  const { response, request } = useRequest();

  const [image, setImage] = useState("");

  const history = useHistory();

  useEffect(() => {
    document.title = `Add Service Provider - Tasky`;
  }, []);
  useEffect(() => {
    if (response) {
      toast.success("Service Provider has been added successfully.");
      history.push("/serviceprovider");
    }
  }, [response]);

  const displayImageHandler = (e) => {
    setImage(URL.createObjectURL(e.target.files[0]));
  };
  const handleRemoveMedia = () => {
    setValue("profilePic", "");
    setImage("");
    document.getElementsByName("profilePic")[0].value = "";
  };


  const onSubmit = (data) => {
    let {
      firstName,
      lastName,
      email,
      phonenumber,
      countryCode,
      profilePic,
      businessName,
      businessemail,
      address1,
      address2,
      city,
      postalcode,
      country,
      description,
      contactPersonName,
      contactPersonPhoneNumber,
      contactPersonCountrycode,
      password,
      confirmPassword,
      latitude,
      longitude,
    } = data;

    let error = 0;
    if (email) {
      email = email.toLowerCase();
    }

    if (password !== confirmPassword) {
      setError("confirmPassword", {
        type: "manual",
      });
      error = 1;
    }

    if (error == 1) {
      return;
    }
    const formData = new FormData();
    formData.append("lastName", lastName);
    formData.append("firstName", firstName);
    formData.append("email", email);
    formData.append("contact", phonenumber);
    formData.append("countryCode", countryCode);
    formData.append("businessName", businessName);
    formData.append("businessemail", businessemail);
    formData.append("address1", address1);
    formData.append("address2", address2);
    formData.append("city", city);
    formData.append("postalcode", postalcode);
    formData.append("country", country);
    formData.append("description", description);
    formData.append("longitude", longitude);
    formData.append("latitude", latitude);
    formData.append("contactPersonName", contactPersonName);
    if (contactPersonPhoneNumber) {
      formData.append(
        "contactPersonPhoneNumber",
        contactPersonPhoneNumber ?? null
      );
    }

    if (contactPersonCountrycode) {
      formData.append(
        "contactPersonCountrycode",
        contactPersonCountrycode ?? null
      );
    }
    formData.append("password", password);
    formData.append("role", "provider");

    if (profilePic?.length && profilePic[0]) {
      const profilePicType = profilePic[0].type;

      if (!imgArray.includes(profilePicType)) {
        toast.error("Please select image only in profile pic");
        return;
      } else {
        formData.append("profilePic", profilePic[0]);
      }
    }

  
    request("POST", "user/create?role=provider", formData);
  };

  const setValueFrom = (key, value) => {
    setValue((prev) => ({ ...prev, [key]: value }));
  };

  const saveAddress = (address, geoLocation, key) => {
    setValue("address1", address);
  };

  const customOtherLocationDetailHandler = (postalCode, city, state, key) => {
    setValue("postalcode", postalCode);
    setValue("city", city);
  };

  const ProfileInformationInputFields = [
    [
      {
        Component: Input,
        label: "First Name",
        type: "text",
        name: "firstName",
        registerFields: {
          required: true,
          pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "Name can only contain letters.",
        },
      },
      {
        Component: Input,
        label: "Last Name",
        type: "text",
        name: "lastName",
        registerFields: {
          required: true,
          pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "Last Name can only contain letters.",
        },
      },
      {
        Component: Input,
        label: "Email",
        type: "email",
        name: "email",
        registerFields: {
          required: true,
          pattern: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "The email field must be a valid email address.",
        },
      },
      {
        Component: Input,
        label: "Profile Pic",
        type: "file",
        name: "profilePic",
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
        children: image && (
          <>
            <img
              src={image}
              width={150}
              height={100}
              alt=""
              style={{ cursor: "pointer", marginBottom: "10px" }}
              data-fancybox
            />
            <Link to="#" onClick={handleRemoveMedia} className="mx-3">
              Remove
            </Link>
          </>
        ),
      },
      {
        Component: Input,
        label: "Password",
        type: "password",
        name: "password",
        registerFields: {
          required: true,
          pattern: /(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/,
        },
        registerFieldsFeedback: {
          pattern:
            "Password must be of 8 characters long with atleast one uppercase, one lowercase and one number.",
        },
      },
      {
        Component: Input,
        label: "Confirm Password",
        type: "password",
        name: "confirmPassword",
        registerFields: {
          required: true,
          pattern: /(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}/,
        },
        registerFieldsFeedback: {
          pattern:
            "Confirm password must be of 8 characters long with atleast one uppercase, one lowercase and one number.",
        },
        otherRegisterFields: {
          manual: true,
          feedback: "Confirm password doesn't match with password",
        },
      },
      {
        Component: PhoneNumber,
        label: "Phone Number",
        type: "number",
        name: "phonenumber",
        control: control,
        setValue: setValue,
        registerFields: {
          required: true,
          pattern: {
            value: /^[0-9][0-9]{7,14}$/,
          },
        },
        registerFieldsFeedback: {
          pattern: "Please enter valid 8-15 digit contact number.",
        },
      },
    ],
  ];

  const BusinessInformationInputFields = [
    [
      {
        Component: Input,
        label: "Business Name",
        type: "text",
        name: "businessName",
        registerFields: {
          required: false,
          pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "Business Name can only contain letters.",
        },
      },
      {
        Component: Input,
        label: "Email",
        type: "email",
        name: "businessemail",
        registerFields: {
          required: false,
          pattern: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "The email field must be a valid email address.",
        },
      },
      {
        Component: () => (
          <GooglePlace
            saveAddress={saveAddress}
            setValue={setValue}
            customOtherLocationDetailHandler={customOtherLocationDetailHandler}
            label="Address 1"
            index="someUniqueKey"
          />
        ),
      },

    

      {
        Component: Input,
        label: "City",
        type: "text",
        name: "city",
        registerFields: {
          required: false,
          pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "City can only contain letters.",
        },
      },
      {
        Component: Input,
        label: "Postal Code",
        type: "text",
        name: "postalcode",
        registerFields: {
          required: false,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "Postal Code can only contain numbers.",
        },
      },
      {
        Component: Input,
        label: "Country",
        type: "text",
        name: "country",
        registerFields: {
          required: false,
          pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "Country only contain letters.",
        },
      },
      {
        Component: Input,
        label: "Address 2",
        type: "text",
        name: "address2",
        registerFields: {
          required: false,
          pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "Business Address can only contain letters.",
        },
      },
    ],
  ];

  const AboutInformationInputFields = [
    [
      {
        Component: Textarea,
        label: "Description",
        name: `description`,
        registerFields: {
          required: false,
          setValueAs: (v) => v.trim(),
        },
      },
    ],
  ];
  const ContactPersonInputFields = [
    [
      {
        Component: Input,
        label: "Name",
        type: "text",
        name: "contactPersonName",
        registerFields: {
          required: false,
          pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          pattern: "Name can only contain letters.",
        },
      },
      {
        Component: PhoneNumber,
        label: "Phone Number",
        type: "number",
        name: "contactPersonPhoneNumber",
        control: control,
        setValue: setValue,
        registerFields: {
          required: false,
          pattern: {
            value: /^[0-9][0-9]{7,14}$/,
          },
        },
        registerFieldsFeedback: {
          pattern: "Please enter valid 8-15 digit contact number.",
        },
        countryCode: "contactPersonCountrycode",
      },
    ],
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Add Service Provider"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/serviceprovider", name: "Back To Service Providers" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom">
            <div class="card-header">
              <h3 class="card-title">Add New Service Provider</h3>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-xl-12">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div class="accordion" id="accordionExample">
                      <div class="card">
                        <div class="card-header" id="headingOne">
                          <h2 class="mb-0">
                            <button
                              class="btn btn-link btn-block text-left"
                              type="button"
                              data-toggle="collapse"
                              data-target="#collapseOne"
                              aria-expanded="true"
                              aria-controls="collapseOne"
                            >
                              Personal Information
                            </button>
                          </h2>
                        </div>

                        <div
                          id="collapseOne"
                          class="collapse show"
                          aria-labelledby="headingOne"
                          data-parent="#accordionExample"
                        >
                          <div class="card-body">
                            <RenderInputFields
                              InputFields={ProfileInformationInputFields}
                              errors={errors}
                              register={register}
                            />
                          </div>
                        </div>
                      </div>

                      <div class="card">
                        <div class="card-header" id="headingTwo">
                          <h2 class="mb-0">
                            <button
                              class="btn btn-link btn-block text-left"
                              type="button"
                              data-toggle="collapse"
                              data-target="#collapseTwo"
                              aria-expanded="true"
                              aria-controls="collapseTwo"
                            >
                              Business Details
                            </button>
                          </h2>
                        </div>

                        <div
                          id="collapseTwo"
                          class="collapse show"
                          aria-labelledby="headingTwo"
                          data-parent="#accordionExample"
                        >
                          <div class="card-body">
                            <RenderInputFields
                              InputFields={BusinessInformationInputFields}
                              errors={errors}
                              register={register}
                            />
                          </div>
                        </div>
                      </div>

                      <div class="card">
                        <div class="card-header" id="headingThree">
                          <h2 class="mb-0">
                            <button
                              class="btn btn-link btn-block text-left"
                              type="button"
                              data-toggle="collapse"
                              data-target="#collapseThree"
                              aria-expanded="true"
                              aria-controls="collapseThree"
                            >
                              About
                            </button>
                          </h2>
                        </div>

                        <div
                          id="collapseThree"
                          class="collapse show"
                          aria-labelledby="headingThree"
                          data-parent="#accordionExample"
                        >
                          <div class="card-body">
                            <RenderInputFields
                              InputFields={AboutInformationInputFields}
                              errors={errors}
                              register={register}
                            />
                          </div>
                        </div>
                      </div>

                      <div class="card">
                        <div class="card-header" id="headingThree">
                          <h2 class="mb-0">
                            <button
                              class="btn btn-link btn-block text-left"
                              type="button"
                              data-toggle="collapse"
                              data-target="#collapseThree"
                              aria-expanded="true"
                              aria-controls="collapseThree"
                            >
                              Contact Person
                            </button>
                          </h2>
                        </div>

                        <div
                          id="collapseThree"
                          class="collapse show"
                          aria-labelledby="headingThree"
                          data-parent="#accordionExample"
                        >
                          <div class="card-body">
                            <RenderInputFields
                              InputFields={ContactPersonInputFields}
                              errors={errors}
                              register={register}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row"></div>

                    <SubmitButton
                      handleSubmit={handleSubmit}
                      onSubmit={onSubmit}
                      name="Submit"
                    />
                  </form>
                </div>
                <div className="col-xl-1"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add;
