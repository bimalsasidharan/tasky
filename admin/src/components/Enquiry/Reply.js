import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useHistory, Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import useRequest from "../../hooks/useRequest.js";
import Breadcrumb from "../Breadcrumb/Breadcrumb.js";
import {
  Input,
  RenderInputFields,
  SubmitButton,
  Textarea,
} from "../Form/Form.js";


const Reply = ({onReplyAdded }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
    setValue,
    control,
    watch,
    reset
  } = useForm();

  const navigate = useHistory();
  const { response, request } = useRequest();
  const {id : enquiryId} = useParams()


  useEffect(() => {
    document.title = "Reply Enquiry - Tasky";
  }, []);

  useEffect(() => {
    if (response?.status) {
      toast.success(response.message || "Reply sended successfully.");
      onReplyAdded();
      reset({ description: "" });
    }
  }, [response, navigate, reset]);

  const onSubmit = (data) => {
  
    const payload = {
      id : enquiryId,
      description : data.description
    }
  request("POST", "admin/enquiry/create-enquiry-reply", payload);
  };



  const InputFields = [
    [
      {
        Component: Textarea,
        label: "Reply Message",
        type: "text",
        name: "description",
        registerFields: {
          required: "Message is required",
          minLength: {
            value: 3,
            message: "Message must be at least 3 characters",
          },
          maxLength: {
            value: 5000,
            message: "Message cannot be more than 5000 characters",
          },
        },
      },

    ],
  ];

  return (
 
        <div className="container">
          <div className="innerPage">
            <div className="card">
              <div className="card-body">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <RenderInputFields
                    InputFields={InputFields}
                    errors={errors}
                    register={register}
                    control={control}
                  />
                  <SubmitButton
                    handleSubmit={handleSubmit}
                    onSubmit={onSubmit}
                    name="Submit"
                  />
                </form>
              </div>
            </div>
          </div>
        </div>

  );
};

export default Reply;
