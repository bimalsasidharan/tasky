import { ERR_MESSAGE } from "@/utils/constant";
import Image from "next/image";
import React from "react";
import { useSelector } from "react-redux";

const NoRecordFound = () => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  return (
    <div className="no-recorad">
      <Image
        src={"/assets/img/no_recoards.png"}
        width={400}
        height={300}
        className="no-recoard"
      />
      <h2 className="no-record-title">
        {ERR_MESSAGE[selected_languageCode || "en"].NO_RECORD_FOUND}
      </h2>
    </div>
  );
};

export default NoRecordFound;
