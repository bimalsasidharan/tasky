import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";
import { SubTab, SubInput } from "../Cms/TabNInput";
import { API } from "../../constant/api";
import { Link } from "react-router-dom/cjs/react-router-dom.min";

const WhyChooseHeadDataEdit = (props) => {
  const { id: cmsId } = props.match.params;
  const { data } = useSelector((state) => state.home);
  const [popularService, setpopularService] = useState(data[0]?.howDoes_itwork);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    reset,
    setError,
    control,
    clearErrors,
  } = useForm();

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);


  const [langDataIds, setLangDataIds] = useState([]);

  const { response, request } = useRequest();
  const { response: responseFetchCms, request: requestFetchCms } = useRequest();

  useEffect(() => {
    document.title = "Tasky";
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
    }
  }, [languages]);

  useEffect(() => {
    if (popularService) {
    
      const subData = {};
      const enData = popularService.find((lang) => lang.language_Id === "en")
        ?.work[props?.match?.params?.id];
      const arData = popularService.find((lang) => lang.language_Id === "ar")
        ?.work[props?.match?.params?.id];
   

      if (enData) {
        const code = "en";
        subData["title-" + code] = enData.worktitle;
        subData["description-" + code] = enData.description;
        setLangDataIds((prev) => [...prev, enData.id]);
      }

      if (arData) {
        const code = "ar";
        subData["title-" + code] = arData.worktitle;
        subData["description-" + code] = arData.description;
        setLangDataIds((prev) => [...prev, arData.id]);
      }

      reset({ ...subData });
    }
  }, [popularService]);

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
      window.location.href = "/how-does";
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = [];
    const defaultData = { name: data["name"] };

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend.push({
        worktitle: data["title-" + code] ?? "",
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
    request("POST", "admin/home/howdoes-itwork", {
      payload: dataToSend,
      index: props?.match?.params?.id,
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
        // disabled: true,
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
        title="How Does It Work"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/how-does", name: "Back To How Does It Work" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card card-custom gutter-b">
             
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

export default WhyChooseHeadDataEdit;
