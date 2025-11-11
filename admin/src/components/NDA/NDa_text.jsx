import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";
import { SubTab, SubInput } from "../Cms/TabNInput";

const NDA_text = (props) => {
  const { id: prefix } = props.match.params;
  const { data } = useSelector((state) => state.home);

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
  const { response: responseFetchNDA_Text, request: requestFetchNDA_Text } =
    useRequest();

  useEffect(() => {
    document.title = "Popular Service - Tasky";
    requestFetchNDA_Text("GET", `setting/all-prefix/${prefix}`);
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
    if (responseFetchNDA_Text) {
      const { title, value, key } = responseFetchNDA_Text.prefixSettings[0];
      const subData = {};

     
      const enData = JSON.parse(value)["en"];
      const arData = JSON.parse(value)["ar"];

      if (enData) {
        const code = "en";

        subData["description-" + code] = enData?.value;
        setLangDataIds((prev) => [...prev, "en"]);
      }

      if (arData) {
        const code = "ar";

        subData["description-" + code] = arData?.value;
        setLangDataIds((prev) => [...prev, "ar"]);
      }

      reset({ ...subData });
    }
  }, [responseFetchNDA_Text]);

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
    }
  }, [response]);

  const onSubmit = (data) => {
    const dataToSend = {};
    const defaultData = { name: data["name"] };

    for (let i = 0; i < languages.length; i++) {
      const code = languages[i].code;
      dataToSend[code] = {
        value: data["description-" + code] ?? "",
      };

      if (languages[i].default) {
        defaultData.value = data["description-" + code];

        if (data["description-" + code].length === 0) {
          setError("description-" + code, {
            type: "required",
          });
          return;
        }
      }
    }
    request("PUT", "setting/update/nda/text", {
      data: dataToSend,
      key: prefix,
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
        title="NDA Description"
        links={[
          { to: "/", name: "Dashboard" },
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
                        title_show={false}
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

export default NDA_text;
