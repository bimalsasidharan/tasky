import EditJobpost from "@/components/jobpost/EditJobpost";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const page = ({ params }) => {

  return (
    <>
      <EditJobpost params={params} />
    </>
  );
};

export default page;
