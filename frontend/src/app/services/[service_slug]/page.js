import React from "react";
import ServicesDetails from "../../../components/services/ServicesDetails";

const page = ({ params }) => {
  return (
    <>
      <ServicesDetails params={params} />
    </>
  );
};

export default page;
