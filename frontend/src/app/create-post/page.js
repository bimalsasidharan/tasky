import CreateJobpost from "@/components/jobpost/CreateJobpost";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const page = () => {

  return (
    <>
      <CreateJobpost />
    </>
  );
};

export default page;
