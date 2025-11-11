import React from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import moment from "moment";
import { COMMON_MODAL } from "@/utils/constant";
import { BASEURL } from "@/apiEndpoints/apis";
import { Delete, Edit, MakeActivate, MakeDeactivate, View } from "@/icons/svg";

function SubProviderContent({ allSubProviderData, setShowmodal }) {
  return (
    <>
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Profile</th>
              <th>Name</th>
              {/* <th>Last Name </th> */}
              <th>Email</th>
              <th>Contact</th>
              <th colSpan={5}>Actions </th>
              {/* <th>Payout To Date </th>
              <th>Status</th> */}
            </tr>
          </thead>
          <tbody>
            {allSubProviderData?.map((item, index) => {
              return (
                <tr>
                  <td>{index + 1}</td>
                  <td>
                    <figure className="job_offcanvasImage userImg_track">
                      <img
                        src={
                          item?.profilePic
                            ? ` ${BASEURL}/${item?.profilePic}`
                            : "/assets/img/userdummy.png"
                        }
                        alt=""
                      />
                    </figure>
                  </td>
                  <td>{item?.fullName}</td>
                  <td>{item?.email}</td>
                  <td>{item?.contact}</td>
                  <td>
                    <span
                      onClick={() => {
                        setShowmodal({
                          type: "change-status",
                          id: item?._id,
                          is_active: item.isActive,
                          status: !item.isActive,
                        });
                      }}
                      className="cursor-pointer iconTrack"
                    >
                      {" "}
                      {item.isActive ? <MakeDeactivate /> : <MakeActivate />}
                    </span>
                  </td>
                  <td>
                    <span
                      className="cursor-pointer iconTrack"
                      onClick={() => {
                        setShowmodal({
                          type: "view_subProvider",
                          id: item?._id,
                        });
                      }}
                    >
                      <View />
                    </span>
                  </td>
                  <td>
                    <span
                      className="cursor-pointer iconTrack"
                      onClick={() => {
                        setShowmodal({
                          type: "edit-sub-provider",
                          id: item?._id,
                          firstName: item?.firstName,
                          lastName: item?.lastName,
                          email: item?.email,
                          profilePic: item?.profilePic,
                          contact: item?.contact,
                        });
                      }}
                    >
                      <Edit />
                    </span>
                  </td>

                  <td>
                    <span
                      onClick={() => {
                        setShowmodal({
                          type: "delete-sub-provider",
                          id: item?._id,
                        });
                      }}
                      className="cursor-pointer iconTrack delete"
                    >
                      {" "}
                      <Delete />
                    </span>
                  </td>

                  {/* <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>£370	</td> */}
                </tr>
              );
            })}
          </tbody>
        </table>
        {/* {totalCount > completePayouts.length ? (
                    <div
                      className="loadMoreButton mb-0"
                      style={{ cursor: "pointer" }}
                    >
                      <a className="loadButton" onClick={loadMore}>
                        {COMMON_MODAL[selected_languageCode].LOAD_MORE}
                      </a>
                    </div>
                  ) : (
                    ""
                  )} */}
      </div>
    </>
  );
}

export default SubProviderContent;
