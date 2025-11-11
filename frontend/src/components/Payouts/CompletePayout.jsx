import React from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import moment from "moment";
import { COMMON_MODAL, INPUT_EDIT_JOB_POST } from "@/utils/constant";
import NoRecordFound from "../NoRecordFound";

function CompletePayout({ completePayouts, selected_languageCode }) {
  return (
    <>
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>
                {INPUT_EDIT_JOB_POST[selected_languageCode]["INVOICE_NO"]}{" "}
              </th>
              <th>
                {" "}
                {
                  INPUT_EDIT_JOB_POST[selected_languageCode][
                    "Number_Of_Total_Orders"
                  ]
                }{" "}
              </th>
              <th>
                {" "}
                {
                  INPUT_EDIT_JOB_POST[selected_languageCode]["Total_amount"]
                }{" "}
              </th>
              <th>
                {" "}
                {INPUT_EDIT_JOB_POST[selected_languageCode]["Payout_Date"]}{" "}
              </th>
              <th>
                {" "}
                {
                  INPUT_EDIT_JOB_POST[selected_languageCode]["Payout_From_Date"]
                }{" "}
              </th>
              <th>
                {" "}
                {
                  INPUT_EDIT_JOB_POST[selected_languageCode]["Payout_To_Date"]
                }{" "}
              </th>
              <th> {INPUT_EDIT_JOB_POST[selected_languageCode]["Status"]} </th>
            </tr>
          </thead>
          <tbody>
            {completePayouts?.length > 0 ? (
              completePayouts?.map((item, index) => (
                <tr>
                  <td>{index + 1}</td>
                  <td>{item?.in_voice_id}</td>
                  <td>{item?.total_orders}</td>
                  <td>{item?.total_amount}</td>
                  <td>{moment(item?.updatedAt).format("DD-MM-YYYY")}</td>
                  <td>{moment(item?.payout_from).format("DD-MM-YYYY")}</td>
                  <td>{moment(item?.payout_to).format("DD-MM-YYYY")}</td>
                  <td>
                    {item?.status == "pending" ? (
                      <div className="table_status table_requested">
                        {/* Waiting for approval */}
                        {
                          INPUT_EDIT_JOB_POST[selected_languageCode][
                            "WAITING_FOR_APPROVAL"
                          ]
                        }
                      </div>
                    ) : item?.status == "approved" ? (
                      <div className="table_status table_funded">
                        {INPUT_EDIT_JOB_POST[selected_languageCode]["APPROVED"]}
                      </div>
                    ) : (
                      <div className="table_status table_cancelled">
                        {INPUT_EDIT_JOB_POST[selected_languageCode]["REJECT"]}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <NoRecordFound />
            )}

            {/* <tr>
                        <td>2</td>
                        <td>
                            23
                        </td>
                        <td>100</td>
                        <td>1000</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>£370	</td>
                      </tr>
                      <tr>
                        <td>1</td>
                        <td>
                            23
                        </td>
                        <td>100</td>
                        <td>1000</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>£370	</td>
                      </tr>
                      <tr>
                        <td>1</td>
                        <td>
                            23
                        </td>
                        <td>100</td>
                        <td>1000</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>£370	</td>
                      </tr>
                      <tr>
                        <td>1</td>
                        <td>
                            23
                        </td>
                        <td>100</td>
                        <td>1000</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>£370	</td>
                      </tr>
                      <tr>
                        <td>1</td>
                        <td>
                            23
                        </td>
                        <td>100</td>
                        <td>1000</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>05-20-2024</td>
                        <td>£370	</td>
                      </tr> */}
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

export default CompletePayout;
