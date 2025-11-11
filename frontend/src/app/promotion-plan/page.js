import { getAllPromotionPlan } from "@/commanServices/subscription";
import PromotionPlan from "@/components/promotion-plan/PromotionPlan";

import React from "react";
import { cookies } from "next/headers";

const page = async () => {
  const token = cookies().get("token")?.value;
  const lang_code = cookies().get("lang_code")?.value;

  let data;
  if (token) {
    data = await getAllPromotionPlan(token, lang_code);
  }
  return <PromotionPlan data={data} />;
};

export default page;
