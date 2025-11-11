import React, { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";

import useRequest from "../../hooks/useRequest";
import { SubTab, SubInput, SubInputNotification } from "../Cms/TabNInput";

import Breadcrumb from "../Breadcrumb/Breadcrumb";
import {
  Input,
  CKEditorInput,
  SelectInput,
  RenderInputFields,
  SubmitButton,
  Textarea,
} from "../Form/Form";
import { useSelector } from "react-redux";

const AddNotification_Template = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    clearErrors,
  } = useForm();


  const [emailActions, setEmailActions] = useState([]);
  const [emailConstants, setEmailConstants] = useState([]);
  const [activeTab, setactiveTab] = useState(0);
  const { response, request } = useRequest();
  const [currentlanguage, setCurrentLanguage] = useState("");
  const { response: responseEmailActions, request: requestEmailActions } =
    useRequest();
  const { response: responseConstants, request: requestConstants } =
    useRequest();

  const history = useHistory();

  const { languages } = useSelector((state) => state.setting);

  useEffect(() => {
    if (languages) {
      if (languages?.length) {
        setCurrentLanguage(languages[0].code);
      }
      languages.forEach((lang) => {
        register(`description-${lang.code}`, { required: true });
        register(`title-${lang.code}`, { required: true });

        
      });
    }
  }, [languages]);

  useEffect(() => {
    requestEmailActions("GET", "email-action/all");
    document.title = "Add Notification Template - Tasky";
  }, []);

  useEffect(() => {
    if (responseEmailActions) {
      setEmailActions(responseEmailActions.emailActions || []);
    }
  }, [responseEmailActions]);

  useEffect(() => {
    if (responseConstants) {
      setEmailConstants(responseConstants.emailAction.constants);
    }
  }, [responseConstants]);

  useEffect(() => {
    if (response) {
      toast.success("Notification Template has been added successfully.");
      history.push("/notification-template");
    }
  }, [response]);

  const constantHandler = (id) => {
    if (!id) {
      return;
    }
    requestConstants("GET", `email-action/${id}`);
  };

  const insertConstantHandler = () => {
    const constant = getValues("constant");
    if (constant.length == 0) {
      return;
    }
    setValue(`description-${currentlanguage}`, `{${constant}}`);

  
  };

  const onSubmit = (data) => {
    const { action, name, title, subject } = data;

    let body = {};
    languages.map((it) => {
      body[it.code] = {
        title: data[`title-${it.code}`],
        description: data[`description-${it.code}`],
      };
    });

    request("POST", "notification-template", {
      action,
      body,
      name,
      subject,
    });
  };

  const InputFields = [
    [
      {
        Component: Input,
        label: "Name",
        type: "text",
        name: "name",
        registerFields: {
          required: true,
        },
      },
      {
        Component: Input,
        label: "Subject",
        type: "text",
        name: "subject",
        registerFields: {
          required: true,
        },
      },
      {
        Component: SelectInput,
        label: "Action",
        name: "action",
        registerFields: {
          required: true,
          minLength: 1,
        },
        onChange: constantHandler,
        children: (
          <>
            <option value="">{"Select Page Name"}</option>
            {emailActions.length > 0 &&
              emailActions.map((action) => (
                <option key={action._id} value={action._id}>
                  {action.action}
                </option>
              ))}
          </>
        ),
      },
      {
        Component: SelectInput,
        label: "Constants",
        name: "constant",
        registerFields: {},
        children: (
          <>
            <option value="">{"Select Constant"}</option>
            {emailConstants.length > 0 &&
              emailConstants.map((constant, index) => (
                <option key={index} value={constant}>
                  {constant}
                </option>
              ))}
          </>
        ),
        moreData: (
          <button
            onClick={insertConstantHandler}
            type="button"
            className="btn btn-success font-weight-bold text-uppercase px-4 py-2"
          >
            Insert
          </button>
        ),
      },
      
    ],
    [
    
    ],
    [
      
    ],
  ];


  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Add Notification Template"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: "/notification-template",
            name: "Back To Notification Template",
          },
        ]}
      />
      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-xl-1"></div>
                <div className="col-xl-10">
                  <h3 className="mb-10 font-weight-bold text-dark">
                    Add New Notification Template
                  </h3>{" "}
                  <RenderInputFields
                    InputFields={InputFields}
                    errors={errors}
                    register={register}
                  />
                </div>
                <div className="col-xl-1"></div>
              </div>
            </div>
          </div>
        </div>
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
                    image={lang?.image}
                    onClick={(e) => {
                      setactiveTab(index);
                      setCurrentLanguage(lang.code);
                    }}
                  />
                ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-xl-1"></div>
                <div className="col-xl-10">
                  
                  {languages.length > 0 &&
                    languages.map((lang, index) => {
                      const isActive = index === 0 ? "active" : "";
                      if (activeTab === index) {
                        return (
                          <div
                            className={`tab-pane ${isActive}`}
                            id={`kt_apps_contacts_view_tab_${index}`}
                            role="tabpanel"
                          >
                            <SubInputNotification
                              InputFields={InputFields}
                              errors={errors}
                              register={register}
                              titleName={"title-" + lang.code}
                              descName={"description-" + lang.code}
                              required={true}
                            />

                            <div className="row"></div>

                            <div className="row"></div>
                          </div>
                        );
                      }
                    })}
                  <SubmitButton
                    handleSubmit={handleSubmit}
                    onSubmit={onSubmit}
                    name="Submit"
                  />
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

export default AddNotification_Template;
