import React from "react";
import moment from "moment";
import Link from "next/link";
import { BASEURL } from "@/apiEndpoints/apis";
const EditJobpostContent = ({ data }) => {
  return (
    <>
      <div className="refer-earnBlock">
        <img src="/assets/img/shapbg.png" alt="" className="referUser" />
        <figure className="thankUser-img">
          <img src="/assets/img/success.png" alt="" />
        </figure>
        <div className="refer-info mb-0">
          <h3 className="modal-subTitle mb-6">Thank You</h3>
        </div>
        <div className="thank_userDlt">
          <div className="thank_userImg">
            <img
              src={
                data[0]?.user[0]?.profilePic
                  ? `${BASEURL}/${data[0]?.user[0]?.profilePic}`
                  : "/assets/img/userdummy.png"
              }
              alt=""
            />
          </div>
          <div className="provider_userDlt">
            <div className="provi_userLevel">
              {data[0]?.user[0]?.firstName + " " + data[0]?.user[0]?.lastName}
              {/* John Doe */}
              <span>
                <svg
                  width="20"
                  height="21"
                  viewBox="0 0 20 21"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <ellipse
                    cx="10"
                    cy="10.0653"
                    rx="10"
                    ry="10.0653"
                    fill="#F5F6F8"
                  ></ellipse>
                  <path
                    d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                    fill="#00207D"
                  ></path>
                  <path
                    d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                    fill="#34A853"
                  ></path>
                </svg>
                Common
              </span>
            </div>
            <span className="thankSelect_cate">{data[0]?.title}</span>
            <div className="SubCategory_select">
              {data[0]?.categoryContent?.length
                ? data[0]?.categoryContent[0]?.name +
                  "/" +
                  data[0]?.subcategorycontent[0]?.name
                : "Other Job"}
              {/* Graphic Design/Logo Design */}
            </div>
            <ul className="thankCategory_select">
              <li>Job Id : {data[0]?.job_id}</li>
              <li>
                {" "}
                {moment(data[0]?.createdAt).format("MMMM D, YYYY, h:mmA")}
              </li>
            </ul>
          </div>
        </div>
        <div className="text-center mb-3">
          <Link
            href="/my-jobs/submitted-jobs"
            className="btn-primary font-weight"
          >
            Back To Jobs
          </Link>
        </div>
      </div>
    </>
  );
};

export default EditJobpostContent;
