import { FRONTEND_URL } from "@/apiEndpoints/apis";
import React from "react";

const Loader = () => {
  return (
    <>
      <div className="loader-wrapper">
        <div className="loader">
          <img src={`/assets/img/mobile-logo.png`} alt="" />
        </div>
      </div>
    </>
  );
};

export default Loader;
