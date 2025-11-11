import { getProviderList } from "@/commanServices/service_provider";
import FeatureServiceProvider from "@/components/services/FeatureServiceProvider";
import { cookies } from "next/headers";
import React from "react";

const page = async ({ searchParams }) => {
  let {
    page = 1,
    page_size = 10,
    search,
    start_price,
    end_price,
    rating,
    longitude: paramslongitude,
    latitude: paramslatitude,
  } = searchParams;

  const lat = cookies().get("latitude")?.value;
  const longitude = cookies().get("longitude")?.value;
  const lang_code = cookies().get("lang_code")?.value;

  const token = cookies().get("token")?.value;
  const data = await getProviderList(
    token,
    lang_code,
    paramslatitude ?? lat,
    paramslongitude ?? longitude,
    page,
    page_size,
    search,
    start_price,
    end_price,
    rating
  );
  return (
    <>
      <FeatureServiceProvider
        page={page}
        page_size={page_size}
        data={data}
        longitude={longitude}
        latitude={lat}
      />
    </>
  );
};

export default page;
