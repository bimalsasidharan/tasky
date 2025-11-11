import { JOB_POST_INPUT_SELECT_LABLE } from "@/utils/constant";
import React from "react";
import { Spinner } from "react-bootstrap";
import { useSelector } from "react-redux";

const Loading = () => {
  const { selected_languageCode, language } = useSelector(
    (state) => state.site_feature
  );
  return (
    <>
      <>
        <Spinner
          as="span"
          animation="grow"
          size="sm"
          role="status"
          aria-hidden="true"
        />
        {JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].Loading}
      </>
    </>
  );
};

export default Loading;
