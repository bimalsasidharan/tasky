"use client";
import { REFER_MODAL_CONTENT } from "@/utils/constant";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import copy from "copy-text-to-clipboard";
import toast from "react-hot-toast";
const ReferEarnContent = ({ selected_languageCode }) => {
  const { siteCommanData } = useSelector((state) => state.site_feature);
  const { user } = useSelector((state) => state.auth);
  const [referalLink, setReferalLink] = useState(
    process.env.NEXT_PUBLIC_FRONTEND_URL +
      "/signup?referal_code=" +
      user?.unique_code
  );
  const copyurl = (e) => {
    e.preventDefault();
    copy(referalLink);
    toast.success("copied");
  };

  return (
    <>
      <img src="/assets/img/shapbg.png" alt="" className="referUser" />
      <div className="refer-earnBlock">
        <figure className="referUser-img">
          <img src="/assets/img/referUser.png" alt="" />
        </figure>
        <div className="refer-info">
          <h3 className="modal-subTitle mb-6">
            {REFER_MODAL_CONTENT[selected_languageCode].HEADING}{" "}
            {siteCommanData?.Referal?.length &&
              siteCommanData?.Referal[0]?.value}
          </h3>
          <p className="modal-subText">
            {REFER_MODAL_CONTENT[selected_languageCode].TEXT}
          </p>
        </div>
        <div className="referral_codeDetails">
          <label className="form-label font-size">
            {" "}
            {REFER_MODAL_CONTENT[selected_languageCode].LABLE}
          </label>
          <div className="position-relative">
            <input
              type="text"
              className="form-control refer_linkCode"
              value={referalLink}
            />
            <a href="#!" className="copy_text" onClick={copyurl}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10.0012 6.35875H19.1239C20.1023 6.35875 20.992 6.75846 21.6364 7.40364C22.2808 8.04795 22.6813 8.93687 22.6813 9.91622V19.0388C22.6813 20.0173 22.2816 20.907 21.6364 21.5514C20.9921 22.1957 20.1032 22.5963 19.1239 22.5963H10.0012C9.02283 22.5963 8.13307 22.1966 7.48867 21.5514C6.84435 20.9071 6.44377 20.0182 6.44377 19.0388V9.91622C6.44377 8.93781 6.84348 8.04804 7.48867 7.40364C8.13298 6.75933 9.0219 6.35875 10.0012 6.35875ZM4.61412 16.5341C4.88855 16.5597 5.08969 16.8034 5.06412 17.0778C5.03855 17.3523 4.7948 17.5534 4.52037 17.5278C3.61782 17.4392 2.81157 17.0105 2.23295 16.3722C1.65937 15.7389 1.30908 14.9028 1.30908 13.9892V4.86656C1.30908 3.88814 1.70879 2.99838 2.35398 2.35398C2.99829 1.70966 3.88721 1.30908 4.86656 1.30908H13.9892C14.8858 1.30908 15.7074 1.64489 16.3355 2.19715C16.9687 2.75454 17.4034 3.53606 17.5159 4.41649C17.5509 4.69007 17.3565 4.93978 17.0829 4.97388C16.8094 5.00883 16.5597 4.81451 16.5256 4.54092C16.4454 3.91195 16.1318 3.35115 15.6733 2.94802C15.2233 2.55171 14.6327 2.30966 13.9892 2.30966H4.86658C4.1643 2.30966 3.52596 2.59688 3.06233 3.06051C2.59869 3.52415 2.31147 4.16251 2.31147 4.86477V13.9874C2.31147 14.6462 2.56289 15.2479 2.9737 15.7013C3.3896 16.1598 3.9683 16.4684 4.61517 16.5323L4.61412 16.5341ZM19.125 7.3602H10.0023C9.30093 7.3602 8.66172 7.64742 8.19809 8.11105C7.7353 8.57469 7.44723 9.21305 7.44723 9.91531V19.0379C7.44723 19.7393 7.73445 20.3785 8.19809 20.8422C8.66172 21.3058 9.30008 21.593 10.0023 21.593H19.125C19.8272 21.593 20.4656 21.3058 20.9292 20.8422C21.3928 20.3785 21.6801 19.7402 21.6801 19.0379V9.91531C21.6801 9.21302 21.3928 8.57469 20.9292 8.11105C20.4656 7.64827 19.8272 7.3602 19.125 7.3602Z"
                  fill="currentcolor"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReferEarnContent;
