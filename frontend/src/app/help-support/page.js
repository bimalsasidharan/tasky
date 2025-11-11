import React from "react";
import { getFaq } from "@/commanServices/faq";
import Help_supportRender from "@/components/help-support/Help_supportRender";
const page = async () => {
  let faq = await getFaq();
  return (
    <>
      <Help_supportRender faq={faq} />
    </>
  );
};

export default page;
