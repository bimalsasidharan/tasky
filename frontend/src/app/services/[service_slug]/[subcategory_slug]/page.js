import ServiceProviderListingWithMap from "@/components/services/ServiceProviderListingWithMap";
import ServiceProviders from "@/components/services/ServiceProviders";
import React from "react";

const page = ({ searchParams, params }) => {
  return (
    <div>
      <ServiceProviders params={params} searchParams={searchParams} />
    </div>
  );
};

export default page;
