import CreateJobpost from "@/components/jobpost/CreateJobpost";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";
import AccountDetails from "../../components/BankDetails/AccountDetails";

const page = () => {

  return (
    <>
      <AccountDetails />
    </>
  );
};

export default page;