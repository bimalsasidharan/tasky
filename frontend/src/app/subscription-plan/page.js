import { getAllSubscription } from "@/commanServices/subscription";
import Subscriptionplan from "@/components/subscription-plan/Subscriptionplan";

import { cookies } from "next/headers";
import React from "react";

const page = async () => {
  const token = cookies().get("token").value;
  const lang_code = cookies().get("lang_code").value;

  let data = [];
  if (token) {
    data = await getAllSubscription(token, lang_code);
  }

  return (
    <>
      <Subscriptionplan data={data} />
    </>
  );
};

export default page;
