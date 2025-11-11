import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { SubTab, SubInputReadable } from "../Cms/TabNInput";
import JobMediaDisplay from "./JobMediaDisplay";
import { Input, Textarea } from "../Form/Form";
import { useForm } from "react-hook-form";
import Bids from "./Bid";
import AwardedProvider from "./AwardedProvider";
import MileStone from './MileStone'
const tabs = [
  "Job Information",
  "Bids",
  "Documents",
  "Address",
  "Description",
  "Awarded Service Provider",
  "Payments"
];

const JobInfo = (props) => {
  const { id: jobId } = props.match.params;
  const { languages } = useSelector((state) => state.setting);
  const [jobDetails, setJobDetails] = useState(null);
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
      requestFetchJobInfo("GET", `admin/job/get-job-one?id=${jobId}`);
    }
  }, [jobId]);

  useEffect(() => {
    if (responseFetchJobInfo && responseFetchJobInfo.status) {
      setJobDetails(responseFetchJobInfo.data);
      reset({
        city: responseFetchJobInfo?.data?.city,
        country: responseFetchJobInfo?.data?.country,
        street_name: responseFetchJobInfo?.data?.street_name,
        job_location: responseFetchJobInfo?.data?.job_location,
        postal_code: responseFetchJobInfo?.data?.postal_code,
        description: responseFetchJobInfo?.data?.description,
      });
      setProvider(
        responseFetchJobInfo.data?.award_provider.length
          ? responseFetchJobInfo.data?.award_provider[0]
          : {}
      );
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

  console.log("tabs",tabs)

  return (
    <div
      className="content d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="View Job Information"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/jobs", name: "Back To Jobs Page" },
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
                console.log(index,'check index herer')
                if (tab === "Documents") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                      {jobDetails?.media_name.length ? (
                        <JobMediaDisplay
                          data={jobDetails?.media_name?.map((name, i) => ({
                            name,
                            downloadLink: jobDetails.media[i] || "",
                          }))}
                        />
                      ) : (
                        <div  style={{
                          minHeight: "300px", // set your preferred height
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}>

                          <span style={{ fontSize: "16px", color: "#777" }}>No Media</span>

                        </div>
                      )}
                    </div>
                  );
                }
               if (tab === "Address") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                      <>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">City</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.city}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Country
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.country}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Street Name
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.street_name}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Job Location
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.job_location}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Postal Code{" "}
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.postal_code}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                      </>
                    </div>
                  );
                }
                 if (tab === "Job Information") {
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                      <>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">Job ID</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.job_id}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Job quote
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.job_quote["en"]}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">Title</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.title}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>

                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Category
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.categoryContent?.length &&
                                jobDetails?.categoryContent[0]?.name}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">
                            Subcategory
                          </label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.subcategorycontent?.length &&
                                jobDetails?.subcategorycontent[0]?.name}
                            </span>
                          </div>
                        </div>

                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">Submitted Price</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.budget}
                            </span>
                          </div>
                        </div>
                        <div className="row"></div>
                        <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">Status</label>
                          <div className="col-8">
                            {jobDetails?.job_status == "in_process" ? (
                              <span className="label label-lg label-light-success label-inline bg-warning text-dark">
                                In Process
                              </span>
                            ) : jobDetails?.job_status == "bid_submitted" ? (
                              <span className="label label-lg label-light-success label-inline bg-danger text-white">
                                On Bid
                              </span>
                            ) : jobDetails?.job_status == "completed" ? (
                              <span className="label label-lg label-light-success label-inline bg-success text-white">
                                Completed
                              </span>
                            ) : jobDetails?.job_status == "submitted" ? (
                              <span className="label label-lg label-light-success label-inline bg-info text-white text-wrap">
                                Job Submitted
                              </span>
                            ) : (
                              ""
                            )}
                          </div>
                        </div>

                        <div className="row"></div>
                        {jobDetails?.latest_bid_price && <div key={index + 6} className="form-group row my-2">
                          <label className="col-4 col-form-label">Approved Bid Price</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {jobDetails?.latest_bid_price}
                            </span>
                          </div>
                        </div>}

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
                            {jobDetails?.description}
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
                    >
                      {provider ? (
                        <AwardedProvider provider={provider} />
                      ) : (
                        "No Data"
                      )}
                    </div>
                  );
                }
                if (tab === "Bids") {
                  console.log("render bid",isActive ? "true":"false", index )
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >
                      <Bids jobId={jobId} />
                    </div>
                  );
                }
                if (tab === "Payments") {
                  console.log("render milestine",isActive ? "true":"false", index )
                  return (
                    <div
                      key={index}
                      className={`tab-pane ${isActive}`}
                      id={`kt_apps_contacts_view_tab_${index}`}
                      role="tabpanel"
                    >

                     <MileStone jobId={jobId} type={"milestone"}/>
                     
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

export default JobInfo;
