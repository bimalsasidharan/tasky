import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";

const EditXpPoints = (props) => {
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
    document.title = "Edit XP-Point-Setting - Tasky";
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

      requestFetchCms("GET", `admin/get/find-xp-point-one/${cmsId}`);
    }
  }, [languages]);

  useEffect(() => {
    if (responseFetchCms) {
      reset({
        title: responseFetchCms.data.title,
        point: responseFetchCms.data.point,
      });
    }
  }, [responseFetchCms]);

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
      history.push("/xp-point-setting");
    }
  }, [response]);

  const onSubmit = (data) => {

    request("PUT", `admin/get/find-xp-point-one/${cmsId}`, {
      point: data.point,
    });
  };

  const InputFields = [
    {
      Component: Input,
      label: "Title",
      type: "text",
      name: "title",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: true },
    },

    {
      Component: Input,
      label: "Point",
      type: "text",
      name: "point",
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
        title="XP Point Setting"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: "/xp-point-setting",
            name: "Back To XP Point Setting ",
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* <div className="card card-custom gutter-b">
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
            </div> */}

            <div className="card card-custom gutter-b">
              <div className="card-header card-header-tabs-line">
                <div className="card-toolbar">
                  {/* <ul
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
                  </ul> */}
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

export default EditXpPoints;
