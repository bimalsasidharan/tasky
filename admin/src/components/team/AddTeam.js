import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import {
  Textarea,
  RenderInputFields,
  SubmitButton,
  Input,
  CKEditorInput,
  SubTab,
  SubInput,
} from "../Form/Form";

const AddTeam = (props) => {
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    clearErrors,
  } = useForm();

  const ckEditorRef = useRef();

  const { response, request } = useRequest();

  const history = useHistory();

  useEffect(() => {
    document.name = "Add Faq - Tasky";
  }, []);

  useEffect(() => {
    if (languages) {
      ckEditorRef.current = {};

      languages.forEach((lang, index) => {
        
      });
    }
  }, [languages]);

  useEffect(() => {
    if (response) {
      toast.success("Team Member has been added successfully.");
      history.push("/our-team");
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = {};

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i]._id;

      dataToSend.push({
        language_Id: code,
        name: data["name-" + code] ?? " ",
        role: data["role-" + code] ?? " ",
      });

      if (languages[i].default) {
        defaultData.name = data["name-" + code];
        defaultData.role = data["role-" + code];
      }
    }

   

    const formdata = new FormData();
    formdata.append("content", JSON.stringify(dataToSend));

    if (data.image[0]) {
      formdata.append("image", data.image[0]);
    }

    for (const entry of formdata.entries()) {
    }


    request("POST", "admin/team/create-team", formdata);
  };

  const InputFields = [
    [
      {
        Component: Input,
        type: "text",
        label: "name",
        name: "name",
        colClass: "col-lg-12",
        registerFields: {
          required: true,
        },
        isRequired: true,
      },
      {
        Component: Input,
        type: "text",
        label: "role",
        name: "role",
        colClass: "col-lg-12",
        registerFields: {
          required: true,
        },
        isRequired: true,
      },
    ],
 
  ];

  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
  };

  var firstKey = Object.keys(errors)[0];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Add Team Member"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: "/our-team",
            name: "Back To Our Team",
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom ">
            <div class="card-header">
              <h3 class="card-title">Add New Team Member</h3>
            </div>

            <div className="card-body">
              <div className="row">
                <div className="col-xl-12">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      <label>Image</label>
                      <input
                        type="file"
                        {...register("image", {
                          required: "Please upload an image",
                          onChange: displayImageHandler,
                        })}
                        name="image"
                        className="form-control form-control-solid form-control-lg"
                      />

                      <div className="d-flex">
                        {imgPreview && (
                          <img alt="" className="imageMedia" src={imgPreview} />
                        )}
                      </div>
                      {errors.image && (
                        <p className="invalid-feedback d-block">{errors.image.message}</p>
                      )}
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
                                  tabName={index + "one"}
                                  image={lang?.image}
                                />
                              ))}
                          </ul>
                        </div>
                      </div>

                      <div className="card-body px-0">
                        <div className="tab-content px-10">
                          {languages.length > 0 &&
                            languages.map((lang, index) => {
                              

                              return (
                                <SubInput
                                  key={index}
                                  index={index}
                                  errors={errors}
                                  register={register}
                                  InputFields={InputFields}
                                  code={lang._id}
                                  tabName={index + "one"}
                                />
                              );
                            })}
                        </div>

                        <div className="row">
                          <div className="col-xl-12">
                            {Object.keys(errors).length > 0 ? (
                              <p className="invalid-feedback">
                                {errors[firstKey].type === "required"
                                  ? "Please ensure all required fields are filled out before proceeding."
                                  : null}
                              </p>
                            ) : null}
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTeam;
