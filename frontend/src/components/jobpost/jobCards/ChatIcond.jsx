import { JOB_POST_INPUT_LABLE } from "@/utils/constant";
import React from "react";
import { useSelector } from "react-redux";

const ChatIcond = ({ provider, selected_languageCode, detaildata, router }) => {
  let provider_detail = provider.provider ?? provider.provider_id;
  const { user } = useSelector((state) => state.auth);
  return (
    <>
      <div
        className="pdfDesignBox cht-icn"
        onClick={(e) => {
          router.push(
            `/mychat?provider_id=${
              provider_detail?._id ?? provider_detail?.u_id
            }&job_id=${detaildata?._id}
            `
          );
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8.00002 0.666992C4.92616 0.666992 3.0206 1.34658 1.91621 2.60157C0.824164 3.84254 0.666687 5.48556 0.666687 7.00033C0.666687 8.51854 0.828294 10.1042 1.60517 11.318C2.38064 12.5297 3.68604 13.2541 5.66206 13.3275L6.93335 15.0225C7.46669 15.7337 8.53335 15.7337 9.06669 15.0225L10.338 13.3275C12.314 13.2541 13.6194 12.5297 14.3949 11.318C15.1717 10.1042 15.3334 8.51854 15.3334 7.00033C15.3334 5.48556 15.1759 3.84254 14.0838 2.60157C12.9794 1.34658 11.0739 0.666992 8.00002 0.666992ZM2.00002 7.00033C2.00002 5.51509 2.17588 4.32478 2.91716 3.48241C3.6461 2.65407 5.07388 2.00033 8.00002 2.00033C10.9262 2.00033 12.3539 2.65407 13.0829 3.48241C13.8242 4.32478 14 5.51509 14 7.00033C14 8.48211 13.8283 9.72983 13.2718 10.5993C12.7573 11.4032 11.8338 12.0003 10 12.0003C9.79018 12.0003 9.59259 12.0991 9.46669 12.267L8.00002 14.2225L6.53335 12.267C6.40745 12.0991 6.20986 12.0003 6.00002 12.0003C4.16628 12.0003 3.24269 11.4032 2.7282 10.5993C2.17175 9.72983 2.00002 8.48211 2.00002 7.00033Z"
            fill="#1E1E1E"
          />
        </svg>

        {JOB_POST_INPUT_LABLE[selected_languageCode].CHAT}
      </div>
    </>
  );
};

export default ChatIcond;
