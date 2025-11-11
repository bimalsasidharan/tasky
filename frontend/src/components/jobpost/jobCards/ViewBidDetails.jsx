import React, { useState } from "react";
import {
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
  JOB_POST_INPUT_SELECT_LABLE,
  LABELS,
  MILESTONE_FORM,
  SERVICES_CONTENT,
} from "@/utils/constant";
import moment from "moment";
import { BASEURL } from "@/apiEndpoints/apis";
import JobMediaDisplay from "../JobMediaDisplay";
import CommanModal from "@/components/Modals/CommanModal";
import JobBidPost from "../JobBidPost";
import { useSelector } from "react-redux";
const ViewBidDetails = ({
  selected_languageCode,
  data,
  register,
  job_details,
  jobdata,
  setModalShow,
  requestbid,
}) => {
  const [modalsShow, setModalsShow] = useState(false);
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      <div className="jobDetailsOffList">
        {data && data?.status ? (
          <>
            <div className="submit_paymentFlex">
              <div>
                <h4 className="jobOffcanvasHead">
                  {JOB_POST_INPUT_LABLE[selected_languageCode].SUBMIT_BID}
                </h4>

                <div className="jobDetailsOff_pdf">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="flexRadioDefault"
                      id="flexRadioDefault1"
                      disabled={data?.job_quote["en"] == "Fixed"}
                      defaultChecked={data?.job_quote["en"] == "Hourly"}
                    />
                    <label className="form-check-label" for="flexRadioDefault1">
                      {JOB_POST_INPUT_LABLE[selected_languageCode].HOURLY}
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="flexRadioDefault"
                      id="flexRadioDefault2"
                      defaultChecked={data?.job_quote["en"] == "Fixed"}
                      disabled={data?.job_quote["en"] == "Hourly"}
                    />
                    <label className="form-check-label" for="flexRadioDefault2">
                      {JOB_POST_INPUT_LABLE[selected_languageCode].FIXED}
                    </label>
                  </div>
                </div>
              </div>
              <div class="dropdown drop_customeBox">
                {/* <button
              class="paymentTerms_btn dropdown-toggle"
              type="button"
              id="dropdownMenupaymnet"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              data-bs-auto-close="outside"
            >
              {data?.payment_term == "milestone"
                ? MILESTONE_FORM[selected_languageCode].MILESTONE
                : MILESTONE_FORM[selected_languageCode].ONE_TIME}
              
            </button> */}
                <li className="paymentTerms_select">
                  <div className="form-check">
                    <input
                      className="form-check-input d-none"
                      type="radio"
                      name="flexRadioPayment32"
                      value={"milestone"}
                      id="flexRadioPayment322"
                      disabled={true}
                      defaultChecked={true}
                    />
                    <label
                      className="form-check-label"
                      for="flexRadioPayment322"
                    >
                      {data?.payment_term == "milestone"
                        ? MILESTONE_FORM[selected_languageCode].MILESTONE
                        : MILESTONE_FORM[selected_languageCode].ONE_TIME}
                    </label>
                  </div>
                </li>
                {/* <ul
              class="dropdown-menu dropdown-menu-end"
              aria-labelledby="dropdownMenupaymnet"
            >
              <li className="paymentTerms_select">
                <div className="form-check">
                  <input
                    className="form-check-input d-none"
                    type="radio"
                    name="flexRadioPayment32"
                    value={"milestone"}
                    id="flexRadioPayment322"
                    disabled={data?.payment_term == "one_time"}
                    defaultChecked={
                      data?.payment_term == "milestone" ? true : false
                    }
                  />
                  <label className="form-check-label" for="flexRadioPayment322">
                    {MILESTONE_FORM[selected_languageCode].MILESTONE}
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input d-none"
                    type="radio"
                    name="flexRadioPayment32"
                    id="flexRadioPayment32"
                    value={"one_time"}
                    defaultChecked={
                      data?.payment_term == "one_time" ? true : false
                    }
                    disabled={data?.payment_term == "milestone"}
                  />
                  <label className="form-check-label" for="flexRadioPayment32">
                    {MILESTONE_FORM[selected_languageCode].ONE_TIME}
                  </label>
                </div>
              </li>
            </ul> */}
              </div>
            </div>

            <div className="offCan_inputBox">
              {data?.payment_term == "one_time" ? (
                <form>
                  <div className="form-group">
                    <div className="position-relative">
                      <input
                        type="number"
                        className={"form-control border-input"}
                        placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].ENTER_PRICE}`}
                        value={data?.price}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <div className="position-relative">
                      <textarea
                        className={"form-control border-input textArea_height"}
                        placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].ADD_NOTE}`}
                      >
                        {data?.note}
                      </textarea>

                     
                    </div>
                  </div>
                  {data?.media_name?.length ? (
                    <JobMediaDisplay
                      data={data?.media_name.map((it, i) => {
                        return {
                          downloadLink: data?.downloadLinks?.length
                            ? `${data?.downloadLinks[i]}`
                            : "",
                          name: it,
                        };
                      })}
                    />
                  ) : null}
                </form>
              ) : data?.payment_term == "milestone" ? (
                <>
                  <div className="offcanvas_tableBlock">
                    <div className="table_bgBox">
                      <div className="table-responsive">
                        <table className="table mb-0">
                          <thead>
                            <tr>
                              <th scope="col">
                                {
                                  MILESTONE_FORM[selected_languageCode]
                                    .MILESTONE
                                }
                              </th>

                              <th scope="col">
                                {
                                  MILESTONE_FORM[selected_languageCode]
                                    .MILESTONE_DESCRIPTION
                                }
                              </th>
                              <th scope="col">
                                {data?.job_quote["en"] == "Fixed"
                                  ? MILESTONE_FORM[selected_languageCode].DATE
                                  : MILESTONE_FORM[selected_languageCode]
                                      .TOTAL_HOURS}
                              </th>
                              <th scope="col">
                                {
                                  MILESTONE_FORM[selected_languageCode]
                                    .MILESTONE_AMOUNT
                                }
                              </th>
                              {data?.job_quote["en"] == "Hourly" && (
                                <th scope="col">
                                  {
                                    MILESTONE_FORM[selected_languageCode]
                                      .TOTAL_PRICE
                                  }
                                </th>
                              )}
                              {data?.job_quote["en"] == "Hourly" && (
                                <th scope="col">
                                  {MILESTONE_FORM[selected_languageCode].DATE}
                                </th>
                              )}
                              <th scope="col">
                                {MILESTONE_FORM[selected_languageCode].STATUS}
                              </th>
                              <th scope="col">
                                {MILESTONE_FORM[selected_languageCode].OTHER}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {data?.milestone.length
                              ? data?.milestone.map((it, i) => {
                                  return (
                                    <tr key={i}>
                                      <td>{it.milestone_name}</td>

                                      <td>
                                        <div className="table_desc">
                                          {it.description?.slice(0, 25)}
                                          ...
                                        </div>
                                      </td>
                                      <td>
                                        {it.date
                                          ? moment(
                                              it.date,
                                              "YYYY-MM-DD"
                                            ).format("DD MMM YYYY")
                                          : it.duration}
                                      </td>
                                      <td>
                                        {
                                          COMMON_MODAL[selected_languageCode]
                                            .AED
                                        }{" "}
                                        {it.amount}
                                      </td>
                                      {it.duration && (
                                        <td>
                                          {
                                            COMMON_MODAL[selected_languageCode]
                                              .AED
                                          }{" "}
                                          {it.duration
                                            ? it.amount * it.duration
                                            : it.amount}
                                        </td>
                                      )}
                                      {it.endDate && (
                                        <td>
                                          {moment(
                                            it.endDate,
                                            "YYYY-MM-DD"
                                          ).format("DD MMM YYYY")}
                                        </td>
                                      )}
                                      <td>
                                        <div
                                          className={`table_status  ${
                                            it.status == "requested"
                                              ? "table_requested"
                                              : it.status == "funded"
                                              ? "table_funded"
                                              : it.status == "realesed"
                                              ? "table_released"
                                              : it.status == "cancelled"
                                              ? "table_cancelled"
                                              : ""
                                          }`}
                                        >
                                          {it.status == "requested"
                                            ? `${MILESTONE_FORM[selected_languageCode].REQUESTED}`
                                            : it.status == "funded"
                                            ? `${MILESTONE_FORM[selected_languageCode].FUNDED}`
                                            : it.status == "realesed"
                                            ? `${MILESTONE_FORM[selected_languageCode].RELEASED}`
                                            : it.status == "cancelled"
                                            ? `${MILESTONE_FORM[selected_languageCode].CANCELED}`
                                            : ""}
                                        </div>
                                      </td>

                                      <td>
                                        <div className="table_flexDiv">
                                          <a
                                            href=""
                                            onClick={(e) => {
                                              e.preventDefault();
                                              setModalsShow({
                                                type: "view",
                                                resetData: {
                                                  ...it,
                                                  index: i,
                                                },
                                              });
                                            }}
                                            className="table_linkTag"
                                          >
                                            {
                                              MILESTONE_FORM[
                                                selected_languageCode
                                              ].VIEW
                                            }
                                          </a>
                                          {it?.payment_paid == "complete" ? (
                                            <div className="table_status table_released">
                                              {
                                                SERVICES_CONTENT[
                                                  selected_languageCode
                                                ].PAYMENT
                                              }{" "}
                                              {
                                                MILESTONE_FORM[
                                                  selected_languageCode
                                                ].RELEASED
                                              }
                                            </div>
                                          ) : it?.payment_paid == "funded" ? (
                                            <div className="table_status table_released">
                                              {
                                                SERVICES_CONTENT[
                                                  selected_languageCode
                                                ].PAYMENT
                                              }{" "}
                                              {
                                                MILESTONE_FORM[
                                                  selected_languageCode
                                                ].FUNDED
                                              }
                                            </div>
                                          ) : (
                                            user.sub_role != "sub-provider" && (
                                              <a
                                                href=""
                                                onClick={(e) => {
                                                  e.preventDefault();
                                                  setModalShow({
                                                    status:
                                                      "request-milestone-fund",
                                                    md_status:
                                                      "request-milestone-fund",
                                                    id: jobdata._id,
                                                    type: data?.payment_term,
                                                    bid_id: data._id,
                                                    milestone_name:
                                                      it.milestone_name,
                                                    milestone_id: it._id,
                                                  });
                                                }}
                                                className="table_linkTag"
                                              >
                                                {
                                                  JOB_POST_INPUT_LABLE[
                                                    selected_languageCode
                                                  ].REQUEST_FOR_FUND
                                                }
                                              </a>
                                            )
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })
                              : ""}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                ""
              )}
            </div>
          </>
        ) : (
          <JobBidPost
            data={job_details}
            selected_languageCode={selected_languageCode}
            bid_details={data}
            type={data ? "edit" : ""}
            requestbid={requestbid}
          />
        )}
      </div>
      {modalsShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={
            modalsShow?.type == "add_more"
              ? "add_more"
              : "customer_view_milestone"
          }
          show={modalsShow}
          heading={
            modalsShow?.type == "add_more"
              ? "Add More Task"
              : MILESTONE_FORM[selected_languageCode].VIEW_MILESTONE
          }
          data={{
            ...modalsShow,
          }}
          onHide={() => setModalsShow(false)}
        />
      )}
    </>
  );
};

export default ViewBidDetails;
