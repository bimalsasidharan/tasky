import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { SubTab, SubInputReadable } from "../Cms/TabNInput";
import moment from "moment";
import { Input, Textarea } from "../Form/Form";
import { useForm } from "react-hook-form";
import { API } from "../../constant/api";
import OrdersList from "./OrdersList";

const tabs = ["Payout Information", "Bank Information", "Orders"];

const Approved = () => (
  <span className="label label-lg label-light-success label-inline">
    Approved
  </span>
);

const Primary = () => (
  <span className="label label-lg label-light-success label-inline">
    Primary
  </span>
);

const Rejected = () => (
  <span className="label label-lg label-light-danger label-inline">
    Rejected
  </span>
);

const NonPrimary = () => (
  <span className="label label-lg label-light-danger label-inline">
    NonPrimary
  </span>
);

const Waiting_for_approval = () => (
  <span
    style={{ width: "150px" }}
    className="label label-lg label-light-success label-inline bg-warning text-dark"
  >
    Waiting for approval
  </span>
);
const ViewPayoutDetails = (props) => {
  const { id: jobId } = props.match.params;
  const { languages } = useSelector((state) => state.setting);
  const [payoutDetails, setPayoutDetails] = useState(null);
  const [cmsDetails, setCmsDetails] = useState({});
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const [provider, setProvider] = useState(null);
  const { response: responseFetchJobInfo, request: requestFetchJobInfo } =
    useRequest();
  const { response: responseFetchJobBid, request: requestFetchJobBid } =
    useRequest();

  useEffect(() => {
    document.title = "View Job Information - Tasky";
  }, []);

  useEffect(() => {
    if (jobId) {
      requestFetchJobInfo("GET", `admin/get-payouts/${jobId}`);
    }
  }, [jobId]);

  useEffect(() => {
    if (responseFetchJobInfo && responseFetchJobInfo.status) {
      setPayoutDetails(responseFetchJobInfo.data);
      
    }
  }, [responseFetchJobInfo]);

  const InputFields = [
    {
      Component: Input,
      type: "text",
      label: "City",
      name: "city",
      colClass: "col-lg-12",
      registerFields: {
        disabled: true,
      },
    },
    {
      Component: Input,
      type: "text",
      label: "Country",
      name: "country",
      colClass: "col-lg-12",
      registerFields: { disabled: true },
    },
    {
      Component: Input,
      type: "text",
      label: "Street Name",
      name: "street_name",
      colClass: "col-lg-12",
      registerFields: { disabled: true },
    },
    {
      Component: Input,
      type: "text",
      label: "Job Location",
      name: "job_location",
      colClass: "col-lg-12",
      registerFields: { disabled: true },
    },
    {
      Component: Input,
      type: "text",
      label: "Postal Code",
      name: "postal_code",
      colClass: "col-lg-12",
      registerFields: { disabled: true },
    },
  ];

  const TextareaFields = [
    {
      Component: Textarea,
      type: "text",
      label: "Description",
      name: "description",
      colClass: "col-lg-12",
      registerFields: {
        disabled: true,
      },
    },
  ];

  return (
    <div
      className="content d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="View Payout Details"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/view-payouts", name: "Back To Payouts" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className="container">
          <div className="card card-custom gutter-b">
            <div className="card-header card-header-tabs-line">
              <div className="card-toolbar">
                <ul
                  className="nav nav-tabs nav-tabs-space-lg nav-tabs-line nav-bold nav-tabs-line-3x"
                  role="tablist"
                >
                  {tabs.length > 0 &&
                    tabs.map((tab, index) => (
                      <SubTab key={index} name={tab} index={index} />
                    ))}
                </ul>
              </div>
            </div>

            {/* <div className="card-body px-0"> */}
            <div className="tab-content px-10">
              {tabs.map((tab, index) => {
                const isActive = index === 0 ? "active" : "";
                if (tab === "Documents") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    ></div>
                  );
                }
                if (tab === "Bank Information") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                      <>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">Name:</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.bank_details[0].account_type ==
                              "bank"
                                ? payoutDetails?.bank_details[0].bank_name
                                : payoutDetails?.bank_details[0].name}
                            </span>
                          </div>
                        </div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Address:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.bank_details[0].address}
                            </span>
                          </div>
                        </div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">City</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.bank_details[0].city}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Zip Code{" "}
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.bank_details[0].zip_code}
                            </span>
                          </div>
                        </div>
                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            {payoutDetails?.bank_details[0].paypal_email
                              ? "Paypal ID"
                              : payoutDetails?.bank_details[0].account_number
                              ? "Account Number"
                              : payoutDetails?.bank_details[0].bitcoin_id
                              ? "Bit Coin Id"
                              : ""}{" "}
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.bank_details[0].paypal_email
                                ? payoutDetails?.bank_details[0].paypal_email
                                : payoutDetails?.bank_details[0].account_number
                                ? payoutDetails?.bank_details[0].account_number
                                : payoutDetails?.bank_details[0].bitcoin_id
                                ? payoutDetails?.bank_details[0].bitcoin_id
                                : ""}
                            </span>
                          </div>
                        </div>

                        {payoutDetails?.bank_details[0]?.account_type ==
                        "bank" ? (
                          <>
                            <div className="row"></div>

                            <div
                              key={index + 6}
                              className="form-group row my-2"
                            >
                              <label className="col-4 col-form-label">
                                Bank Country:
                              </label>
                              <div className="col-8">
                                <span className="form-control-plaintext font-weight-bolder">
                                  {payoutDetails?.bank_details[0].bank_country}
                                </span>
                              </div>
                            </div>

                            <div className="row"></div>

                            <div
                              key={index + 6}
                              className="form-group row my-2"
                            >
                              <label className="col-4 col-form-label">
                                SWIFT BIC:
                              </label>
                              <div className="col-8">
                                <span className="form-control-plaintext font-weight-bolder">
                                  {payoutDetails?.bank_details[0].SWIFT_BIC}
                                </span>
                              </div>
                            </div>

                            <div className="row"></div>

                            <div
                              key={index + 6}
                              className="form-group row my-2"
                            >
                              <label className="col-4 col-form-label">
                                Account Type:
                              </label>
                              <div className="col-8">
                                <span className="form-control-plaintext font-weight-bolder">
                                  {
                                    payoutDetails?.bank_details[0]
                                      .bank_account_type
                                  }
                                </span>
                              </div>
                            </div>
                          </>
                        ) : (
                          ""
                        )}

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Account Status:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.bank_details[0].status ==
                              "approved" ? (
                                <Approved />
                              ) : payoutDetails?.bank_details[0].status ==
                                "reject" ? (
                                <Rejected />
                              ) : payoutDetails?.bank_details[0].status ==
                                "pending" ? (
                                <Waiting_for_approval />
                              ) : (
                                ""
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Qr code image
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              <a
                                href={`${API.PORT}/${payoutDetails?.bank_details[0].qr_image}`}
                                data-fancybox="gallery"
                                data-caption=""
                              >
                                .
                                <img
                                  src={`${API.PORT}/${payoutDetails?.bank_details[0].qr_image}`}
                                  alt=""
                                  height="60"
                                  width="60"
                                />
                              </a>
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                      </>
                    </div>
                  );
                }

                if (tab === "Payout Information") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                      <>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Host name:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.host_name}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Invoice number:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.in_voice_id}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Number of total orders:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.total_orders}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Amount of total order:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {payoutDetails?.total_amount}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Payout date:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {moment(payoutDetails?.createdAt).format(
                                "YYYY-MM-DD"
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Payout from date:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {moment(payoutDetails?.payout_from).format(
                                "YYYY-MM-DD"
                              )}
                            </span>
                          </div>
                        </div>
                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Payout end date:
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {moment(payoutDetails?.payout_to).format(
                                "YYYY-MM-DD"
                              )}
                            </span>
                          </div>
                        </div>
                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">Status</label>
                          <div className="col-8">
                            {payoutDetails?.status == "approved" ? (
                              <Approved />
                            ) : payoutDetails?.status == "reject" ? (
                              <Rejected />
                            ) : payoutDetails?.status == "pending" ? (
                              <Waiting_for_approval />
                            ) : (
                              ""
                            )}
                          </div>
                        </div>

                        <div className="row"></div>
                      </>
                    </div>
                  );
                }

                if (tab === "Description") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive} `}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                     
                      <div key={index + 6} className="form-group row my-2">
                        <label className="col-4 col-form-label">
                          {"Description"}
                        </label>
                        <div className="col-8">
                          <span className="form-control-plaintext font-weight-bolder">
                            {payoutDetails?.description}
                          </span>
                        </div>
                      </div>
                      <div className="row"></div>
                    </div>
                  );
                }

                if (tab === "Awarded Service Provider") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    ></div>
                  );
                }

                if (tab === "Orders") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                      {payoutDetails?.order_ids.length && (
                        <OrdersList ids={payoutDetails?.order_ids} />
                      )}
                    </div>
                  );
                }
                return null;
              })}
            </div>
            {/* </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewPayoutDetails;
