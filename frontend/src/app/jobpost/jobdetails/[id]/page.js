import { apis } from "@/apiEndpoints/apis";
import DashSidebar from "@/components/DashSidebar";

import JobDetails from "@/components/jobpost/JobDetails";
import JobDetailsForProvider from "@/components/jobpost/JobDetailsForProvider";
import axiosInstance from "@/utils/AxiosInstance";
import axios from "axios";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const page = async ({ params }) => {

  const role = cookies()?.get("role")?.value;

  return (
    <>
      {/* {role == "provider" ? (
        <JobDetailsForProvider job_id={params.id} />
      ) : ( */}
      <JobDetails params={params} role={role} />
      {/* )} */}
    </>
  );
};

export default page;
