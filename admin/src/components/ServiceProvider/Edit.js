import React, { useEffect, useState } from "react";
import { Link, useHistory } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import moment from "moment";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import {
  Input,
  SelectInput,
  Textarea,
  RenderInputFields,
  SubmitButton,
  ReactSelectInput,
  PhoneNumber,
  ReactSelectInputTwo,
} from "../Form/Form";
import { API } from "../../constant/api";
import { imgArray } from "../../constant/constant";
import GooglePlace from "../../util/Googleplace";

const apiName = "user";
const titleSingular = "Service Provider";
const titlePlural = "Companies";

const Edit = (props) => {
  const { id } = props.match.params;
  const history = useHistory();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
  } = useForm();

  const { response: responseFetchUser, request: requestFetchSeeker } =
    useRequest();

  const { response, request } = useRequest();

  const [image, setImage] = useState("");
  const [isProfilePicRemove, setIsProfilePicRemove] = useState(false);

  // Use state for defaultAddress

  const [defaultAddress, setDefaultAddress] = useState({});

  useEffect(() => {
    if (id) {
      requestFetchSeeker("GET", `${apiName}/${id}`);
      document.title = `Edit ${titleSingular} - Tasky`;
    }
  }, [id]);

  useEffect(() => {
    if (responseFetchUser) {
      const {
        firstName,
        lastName,
        email,
        contact,
        countryCode,
        profilePic,
       
        businessName,
        address1,
        address2,
        city,
        postalcode,
        country,
        description,
        bussiness_email,
        contactPerson,
        services,
        location,
      } = responseFetchUser.user;
      const businessdata = responseFetchUser?.businessdata ?? {};

      setDefaultAddress(responseFetchUser?.businessdata?.address1 || "");

      if (profilePic) {
        setImage(`${API.PORT}/${profilePic}`);
      }
      // user
      setValue("firstName", firstName);
      setValue("lastName", lastName);
      setValue("phonenumber", contact ? countryCode + contact : "");
      setValue("countryCode", countryCode ?? "");
      setValue("email", email);
      setValue(
        "longitude",
        location?.coordinates?.length && location.coordinates[0]
      );
      setValue(
        "latitude",
        location?.coordinates?.length && location.coordinates[1]
      );

      //businessData

      setValue("businessName", businessName);
      setValue("businessemail", bussiness_email);
      setValue("address1", address1);
      setValue("address2", address2);
      setValue("city", city);
      setValue("postalcode", postalcode);
      setValue("country", country);
      setValue("description", description);

      //contactPerson
      setValue("contactPersonName", contactPerson?.name);
      setValue(
        "contactPersonPhoneNumber",
        contactPerson?.phone_number ? contactPerson?.phone_number : ""
      );
      setValue(
        "contactPersonCountrycode",
        contactPerson?.countryCode ? contactPerson?.countryCode : ""
      );
      //services
      services?.forEach((item, index) => {
        setValue(`services[${index}].category`, item.category);
        // Assuming subcategory is an array and you want to set it as an array
        setValue(`services[${index}].subcategory`, item.subcategory);
      });
    }
  }, [responseFetchUser]);

  useEffect(() => {
    if (response) {
      toast.success("Service Provider has been updated successfully.");
      history.push("/serviceprovider");
    }
  }, [response]);

  const displayImageHandler = (e) => {
    setImage(URL.createObjectURL(e.target.files[0]));
    setIsProfilePicRemove(false);
  };
  const handleRemoveMedia = () => {
    setIsProfilePicRemove(true);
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
      longitude,
      latitude,
    } = data;
    if (email) {
      email = email.toLowerCase();
    }
    const formData = new FormData();
    formData.append("id", id);
    formData.append("isProfilePicRemove", isProfilePicRemove);
    formData.append("lastName", lastName);
    formData.append("firstName", firstName);
    formData.append("email", email);
    formData.append("contact", phonenumber);
    formData.append("countryCode", countryCode);
    formData.append("businessName", businessName ?? "");
    formData.append("businessemail", businessemail ?? "");
    formData.append("address1", address1 ?? "");
    formData.append("address2", address2 ?? "");
    formData.append("city", city ?? "");
    formData.append("postalcode", postalcode ?? "");
    formData.append("country", country ?? "");
    formData.append("description", description ?? "");
    formData.append("contactPersonName", contactPersonName ?? "");
    formData.append("contactPersonPhoneNumber", contactPersonPhoneNumber ?? "");
    formData.append(
      "contactPersonCountrycode",
      parseInt(contactPersonCountrycode) ?? ""
    );
    formData.append("longitude", longitude);
    formData.append("latitude", latitude);

    if (profilePic && profilePic[0]) {
      const profilePicType = profilePic[0].type;
      if (!imgArray.includes(profilePicType)) {
        toast.error("Please select image only in profile pic");
        return;
      } else {
        formData.append("profilePic", profilePic[0]);
      }
    }



    request("PUT", apiName, formData);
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
          //  pattern: /^[A-Za-z ]+$/,
          setValueAs: (v) => v.trim(),
        },
        registerFieldsFeedback: {
          required: "Last Name is required.",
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
            defaultAddress={defaultAddress}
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
          // pattern: /^\d+$/,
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

  const ServiceInputFields = responseFetchUser?.businessdata?.services?.map(
    (item, i) => {
      return [
        [
          {
            Component: ReactSelectInputTwo, // Example component, adjust as needed
            label: "Category",
            name: `services[${i}].category`, // Use index to ensure uniqueness
            registerFields: {
              required: true,
              setValueAs: (v) => v.trim(),
            },
          },
        ],
        // Add more fields as needed
      ];
    }
  );

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Edit Service Provider"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: { pathname: "/serviceprovider" /*backPageNum: page */ },
            name: "Back To Service Providers",
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom">
            <div class="card-header">
              <h3 class="card-title">Edit Service Provider</h3>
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

export default Edit;
