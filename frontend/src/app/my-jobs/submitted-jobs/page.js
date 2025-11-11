import SubmittedJob from "@/components/jobpost/SubmittedJob";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const page = () => {
  const role = cookies().get("role").value;
  if (role == "provider") {
    redirect("/jobpost/new-jobs");
  }
  return (
    <>
      <SubmittedJob />
    </>
  );
};

export default page;
