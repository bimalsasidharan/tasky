import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";
import { SubTab, SubInput } from "../Cms/TabNInput";

const GettingStartedHeadEdit = (props) => {
  const { id: cmsId } = props.match.params;
  const { data } = useSelector((state) => state.home);

  const { request: requestGet, response: responseGet } = useRequest();
  const [popularService, setpopularService] = useState(null);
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
    requestGet("GET", "admin/become_tasker/get_all");
  }, []);

  useEffect(() => {
    if (responseGet) {
      setpopularService(responseGet.data?.getting_started);
    }
  }, [responseGet]);

  useEffect(() => {
    if (languages) {
      languages.forEach((lang, index) => {
        if (lang.default) {
          register(`description-${lang.code}`, { required: true });
        } else {
          register(`description-${lang.code}`);
        }
      });
    }
  }, [languages]);

  useEffect(() => {
    if (popularService) {
      
      const subData = {};

      const enData = popularService.find((lang) => lang.language_Id === "en");
      const arData = popularService.find((lang) => lang.language_Id === "ar");
      

      if (enData) {
        const code = enData.language_Id;
        subData["title-" + code] = enData.title;
        subData["description-" + code] = enData.description;
        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = arData.language_Id;
        subData["title-" + code] = arData.title;
        subData["description-" + code] = arData.description;
        setLangDataIds((prev) => [...prev, arData.id]);
      }

      reset({ ...subData });
    }
  }, [popularService]);

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
      window.location.href = "/become-task/getting-started";
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = { name: data["name"] };

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        title: data["title-" + code] ?? "",
        description: data["description-" + code] ?? "",
        language_Id: code,
      });

      if (languages[i].default) {
        defaultData.title = data["title-" + code];

        defaultData.description = data["description-" + code];

        if (data["description-" + code].length === 0) {
          setError("description-" + code, {
            type: "required",
          });
          return;
        }
      }
    }
    request("POST", "admin/become_tasker/getting-started-update/heading-data", {
      payload: dataToSend,
    });
  };

  const InputFields = [
    {
      Component: Input,
      label: "Page Name",
      type: "text",
      name: "name",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: true },
    },
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Getting Started"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: "/become-task/getting-started",
            name: "Back To Getting Started",
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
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
                          image={lang?.image}
                        />
                      ))}
                  </ul>
                </div>
              </div>

              <div className="card-body px-0">
                <div className="tab-content px-10">
                  {languages.length > 0 &&
                    languages.map((lang, index) => (
                      <SubInput
                        key={index}
                        index={index}
                        errors={errors}
                        register={register}
                        getValues={getValues}
                        setValue={setValue}
                        trigger={trigger}
                        required={lang.required}
                        titleName={"title-" + lang.code}
                        descName={"description-" + lang.code}
                        clearErrors={clearErrors}
                        isEdit={true}
                        differentname={"Title"}
                      />
                    ))}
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

export default GettingStartedHeadEdit;
