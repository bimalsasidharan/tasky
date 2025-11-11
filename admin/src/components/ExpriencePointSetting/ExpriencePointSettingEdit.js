import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";

const ExpriencePointSettingEdit = (props) => {
  const { id: cmsId } = props.match.params;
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
  } = useForm();

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();
  const { response: responseFetchCms, request: requestFetchCms } = useRequest();

  useEffect(() => {
    document.title = "Edit Experience Point Setting - Tasky";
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

      requestFetchCms(
        "GET",
        `admin/get/find-exprience-point-setting-one/${cmsId}`
      );
    }
  }, [languages]);

  useEffect(() => {
    if (responseFetchCms) {
      reset({
        account_type: responseFetchCms.data.account_type,
        price: responseFetchCms.data.point,
        level: responseFetchCms.data.level,
      });
    }
  }, [responseFetchCms]);

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
      history.push("/exprience-point-setting");
    }
  }, [response]);

  const onSubmit = (data) => {

    request("PUT", `admin/get/find-exprience-point-setting-one/${cmsId}`, {
      price: data.price,
    });
  };

  const InputFields = [
    {
      Component: Input,
      label: "Level Name",
      type: "text",
      name: "account_type",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: true },
    },
    {
      Component: Input,
      label: "Level",
      type: "text",
      name: "level",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: true },
    },
    {
      Component: Input,
      label: "Points",
      type: "text",
      name: "price",
      registerFields: {
        required: true,
      },
    },
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Edit Experience Point Setting"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: "/exprience-point-setting",
            name: "Back To Experience Point Setting ",
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <form onSubmit={handleSubmit(onSubmit)}>
           

            <div className="card card-custom gutter-b">
              <div className="card-header card-header-tabs-line">
                <div className="card-toolbar">
                
                </div>
              </div>

              <div className="card-body px-0">
                <div className="card card-custom gutter-b">
                  <div className="card-body">
                    <div className="row">
                      {InputFields.map((Input, index) => (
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

export default ExpriencePointSettingEdit;
