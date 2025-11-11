import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Input, PhoneNumber, SubmitButton } from "../Form/Form";
import { SubInput, SubTab } from "../Cms/TabNInput";
import useRequest from "../../hooks/useRequest";
import { toast } from "react-toastify";
import { fetchHomeData } from "../../store/home/action";
import { BASEURL } from "../../constant/api";

const ContactDetails = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
    reset,
  } = useForm();
  const dispatch = useDispatch();
  const { data } = useSelector((state) => state.home);
  const [contactDetails, setContactDetails] = useState({});

  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState(
     ''
  );
  const { response, request } = useRequest();
  const { response: fetchResponse, request: fetchRequest } = useRequest();

  useEffect(() => {
    fetchRequest("GET","admin/contact/get-contact-detail");
  },[]);

  useEffect(() => {
    if (fetchResponse) {
        setContactDetails(fetchResponse.data[0]);
        if (contactDetails.image) {
            setImgPreview(contactDetails?.image);
        }
    }
  },[fetchResponse, contactDetails.image])

  useEffect(() => {
    if (response) {
      toast.success(response.message);
    }
  }, [response]);

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("email", data.email);
    formData.append("contactNumber", data.contactNumber);
    if (data?.image[0]) {
      Object.values(data?.image).map((file) => {
        formData.append("image", file);
      });
    }

    request("PUT", "admin/contact/edit-contact-detail", formData);
  };

  const InputFields = [
    {
      Component: Input,
      label: "Email",
      type: "text",
      name: "email",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: false },
    },
 
  ];

  useEffect(() => {
    if (contactDetails) {
      setValue("email", contactDetails.email);
      setValue("contactNumber", contactDetails.contactNumber);
      setValue("countryCode", contactDetails.countryCode);
    }
  }, [contactDetails, setValue]);



  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    let previewarr = selectedFiles.map((file) => {
      return URL.createObjectURL(file);
    });
    setImgPreview(previewarr);
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="card card-custom gutter-b">
          <div className="card-header">
            <h3 className="card-title">Contact Detaiils</h3>
          </div>
          <div className="card-body">
            <div className="row">
              <label>Image</label>
              <input
                type="file"
                {...register("image", {
                  required: false,
                  onChange: handleImageChange,
                })}
                accept="image/*"
                multiple
                name="image"
                className="form-control form-control-solid form-control-lg"
              />

              <div className="d-flex">
                {imgPreview &&
                <img alt="" className="imageMedia" src={`${BASEURL.PORT}/${imgPreview}`} /> 
                  }
              </div>
            </div>
          </div>
          <div className="card-header card-header-tabs-line">
            <div className="card-toolbar">
              <ul
                className="nav nav-tabs nav-tabs-space-lg nav-tabs-line nav-bold nav-tabs-line-3x"
                role="tablist"
              >
                
              </ul>
            </div>
          </div> 

          <div className="card-body px-0">
            <div className="tab-content px-10">
              <div className="card-body">
                <div className="row">
                  {InputFields.map((input, index) => (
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

            <SubmitButton
              handleSubmit={handleSubmit}
              onSubmit={onSubmit}
              name="Update"
              pxClass="px-10"
            />
          </div>
        </div>
      </form>
    </>
  );
};

export default ContactDetails;
