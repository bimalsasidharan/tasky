import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";
import { SubInput, SubTab } from "../Cms/TabNInput";
import { CKEditor } from "ckeditor4-react";
import ReferEarnSection from "./ReferEarnSection";
import WhychooseSection from "./WhychooseSectionView";
import HomeIntroduction from "./HomeIntroduction";

const HomeIntroViewEdit = (props) => {
  const { id: cmsId } = props.match.params;

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const { data } = useSelector((state) => state.home);
  const [homeIntro, setHomeIntro] = useState(null);
  const [whyChoose, setwhyChoose] = useState(null);
  const [referEarn, setreferEarn] = useState(null);

  const { response, request } = useRequest();
  const { response: responseFetchCms, request: requestFetchCms } = useRequest();

  useEffect(() => {
    document.title = "Edit CMS - Tasky";
  }, []);

  useEffect(() => {
    if (languages) {
      languages.forEach((lang, index) => {
        if (lang.default) {
        } else {
        }
      });

    }
  }, [languages]);



  const InputFields = [
    {
      Component: Input,
      label: "title",
      type: "text",
      name: "name",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: false },
    },
    {
      Component: Input,
      label: "Sub Title",
      type: "text",
      name: "sub_title",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: false },
    },
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Home Introduction"
        links={[{ to: "/", name: "Dashboard" }]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <HomeIntroduction homeIntro={homeIntro} />
        </div>
      </div>
    </div>
  );
};

export default HomeIntroViewEdit;
