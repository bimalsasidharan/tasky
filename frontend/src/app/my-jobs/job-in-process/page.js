import SubmittedJob from "@/components/jobpost/SubmittedJob";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const page = () => {
  return (
    <>
      <SubmittedJob />
    </>
  );
};

export default page;
