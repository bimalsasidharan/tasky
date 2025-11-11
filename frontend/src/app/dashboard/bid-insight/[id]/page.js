import ViewSingleProposal from "@/components/dashboard/bid_insight/ViewSingleProposal";
import React from "react";

const page = async ({ params }) => {

  return <ViewSingleProposal job_id={params.id} />;
};

export default page;
