import React, { useEffect, useRef, useState } from "react";
import { useHistory } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../../hooks/useRequest";
import Breadcrumb from "../../Breadcrumb/Breadcrumb";
import {
  Textarea,
  RenderInputFields,
  SubmitButton,
  Input,
  CKEditorInput,
  SubTab,
  SubInput,
} from "../../Form/Form";

const Edit = (props) => {
  const { id: faqId } = props.match.params;

  const [langDataIds, setLangDataIds] = useState([]);
  const { languages } = useSelector((state) => state.setting);

  const history = useHistory();
  let title =
    props.match.params.key == "login"
      ? "Edit Login Content"
      : props.match.params.key == "signup"
      ? "Edit Signup Content"
      : props.match.params.key == "otp"
      ? "Edit OTP Content"
      : props.match.params.key == "role"
      ? "Edit Role Content"
      : props.match.params.key == "resetpassword"
      ? "Edit Reset Password Content"
      : props.match.params.key == "forgotpassword"
      ? "Edit Forgot Password Content"
      : "";

  let BreadcrumbHeading =
    props.match.params.key == "login"
      ? "Login Content"
      : props.match.params.key == "signup"
      ? "Signup Content"
      : props.match.params.key == "otp"
      ? "OTP Content"
      : props.match.params.key == "role"
      ? "Role Content"
      : props.match.params.key == "resetpassword"
      ? "Resetpassword Content"
      : props.match.params.key == "forgotpassword"
      ? "Forgot Password Content"
      : "";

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
  const ckEditorRef = useRef();
  const { response: responseFetchFaq, request: requestFetchFaq } = useRequest();

  const { response, request } = useRequest();

  useEffect(() => {
    if (faqId) {
      document.title = `${title} - Tasky`;
    }
  }, [faqId]);

  useEffect(() => {
    if (languages) {
      languages.forEach((lang, index) => {
        register(`description-${lang.code}`, { required: lang.default });
        register(`description-${lang.code}`);
      });

      requestFetchFaq(
        "GET",
        `regestration-text/getone-section/${props.match.params.key}/${props.match.params.id}`
      );
    }
  }, [languages]);

  useEffect(() => {
    if (responseFetchFaq) {
      const { content } = responseFetchFaq?.data;

      const subData = {};

      content.forEach((lang) => {
        const code = lang.language_Id;
        subData["title-" + code] = lang.title;
        subData["description-" + code] = lang.description;
        setLangDataIds((prev) => [...prev, lang.id]);
      });

      reset(subData);
    }
  }, [responseFetchFaq]);

  useEffect(() => {
    if (response) {
      toast.success("FAQ has been updated successfully.");
      history.push(`/auth-content-view/${props.match.params.key}`);
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = {};

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        title: data["title-" + code] ?? " ",
        description: data["description-" + code] ?? " ",
        language_Id: code,
      });

      if (languages[i].default) {
        defaultData.title = data["title-" + code];
        defaultData.description = data["description-" + code];

     
      }
    }

    request("POST", "regestration-text/update-section", {
      key: props.match.params.key,
      payload: dataToSend,
      id: props.match.params.id,
    });
  };
  const handleonInstanceReady = (editor) => {
    ckEditorRef.current = editor;
  };

  const InputFields = [
    [
      {
        Component: Input,
        type: "text",
        label: "Title",
        name: "title",
        colClass: "col-lg-12",
        registerFields: {
          required: true,
        },
      },
    ],
    [
   
      {
        Component: CKEditorInput,
        colClass: "col-xl-12",
        label: "Description",
        name: "description",
        registerFields: {
          required: true,
        },
        otherRegisterFields: {
          manual: true,
          feedback: "Description is required",
        },
        handleonInstanceReady: { handleonInstanceReady },
     
        getValues,
        setValue,
        trigger,
        clearErrors,
        isEdit: true,
        setError,
      },
    ],
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title={title}
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: { pathname: `/auth-content-view/${props.match.params.key}` },
            name: `Back To ${BreadcrumbHeading}`,
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom ">
            <div class="card-header">
              <h3 class="card-title">{title}</h3>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-xl-12">
                  <form onSubmit={handleSubmit(onSubmit)}>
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
                                  required={lang.required}
                                  InputFields={InputFields}
                                  code={lang.code}
                                  tabName={index + "one"}
                                />
                              );
                            })}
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

export default Edit;
