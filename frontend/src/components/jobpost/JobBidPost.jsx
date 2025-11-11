import useRequest from "@/hooks/useRequest";
import {
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
  MILESTONE_FORM,
} from "@/utils/constant";
import React, { useMemo, useState } from "react";
import { Spinner } from "react-bootstrap";
import Link from "next/link";
import { useForm } from "react-hook-form";
import JobMediaDisplay from "./JobMediaDisplay";
import CommanModal from "../Modals/CommanModal";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import moment from "moment";
import { useSelector } from "react-redux";
let multi_lang_term = {
  milestone: {
    en: "milestone",
    ar: "منعطف",
  },
  one_time: {
    en: "one_time",
    ar: "مره واحده",
  },
};
const JobBidPost = ({
  selected_languageCode,
  data,
  bid_details,
  type = "",
  requestbid,
}) => {
  const {
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    register,
    reset,
    watch,
  } = useForm({
    defaultValues: {
      job_quote: "",
      payment_term: "one_time",
    },
  });
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");
  const [previousFiles, setPreviousFile] = useState([]);
  const [modalShow, setModalShow] = useState(false);
  const { request, response, loading } = useRequest();
  const [formOpen, setFormOpen] = useState("one_time");
  const [uploadFile, setuploadFile] = useState([]);


  const { siteCommanData } = useSelector((state) => state.site_feature);
  const commission = siteCommanData?.Commission?.filter((val) => val.title === "Commission")

  const { job_quote, payment_term } = getValues();
  const [allmilestoneData, setAllmileStoneData] = useState([]);
  const [removeFiles, setremoveFiles] = useState([]);
  const [payment_terms, setPayment_term] = useState(
    JSON.stringify({
      en: "one_time",
      ar: "مره واحده",
    })
  );

  useMemo(() => {
    if (data) {
      setValue("job_quote", JSON.stringify(data.job_quote));

      if (type == "edit") {
        setValue("job_quote", JSON.stringify(bid_details?.job_quote));
        setFormOpen(bid_details?.payment_term ?? "one_time");
        setValue("payment_term", bid_details?.payment_term);
        setValue("alluploadfiles", bid_details?.media_name);
        setValue("price", bid_details?.price);
        setValue("note", bid_details?.note);
        setValue("id", bid_details?._id);
        setPayment_term(
          bid_details?.payment_term == "milestone"
            ? JSON.stringify({
                en: "milestone",
                ar: "منعطف",
              })
            : JSON.stringify({
                en: "one_time",
                ar: "مره واحده",
              })
        );
        let defaultFiles = bid_details?.media_name.map((it, i) => {
          return {
            downloadLink: bid_details?.downloadLinks?.length
              ? `${BASEURL}/${bid_details?.downloadLinks[i]}`
              : "",
            name: it,
          };
        });
        setuploadFile(defaultFiles);
        setAllmileStoneData(bid_details?.milestone);
      }
    }
  }, [response]);

  const removeFile = (fileToRemove) => {
    let { media, alluploadfiles } = getValues();

    const filteredFiles = uploadFile.filter(
      (file) => file.name !== fileToRemove
    );
    const filterfile = previousFiles.filter(
      (file) => file.name !== fileToRemove
    );
    setPreviousFile(filterfile);
    setuploadFile(filteredFiles);
    const newObj = {};
    Object.values(media)?.filter((it) => {
      let count = 0;
      if (it.name != fileToRemove) {
        count += 1;
        newObj[count] = it;
      }
    });
    setValue("media", newObj);
    if (type == "edit") {
      let filterremovefile = [];
      alluploadfiles.filter((it, i) => {
        if (it == fileToRemove) {
          filterremovefile.push(i);
        }
      });
      setremoveFiles((pre) => [...pre, ...filterremovefile]);
    }
  };

  const onsubmit = (payload) => {
    const formdata = new FormData();
    formdata.append("job_id", data._id);
    formdata.append("note", payload.note);
    formdata.append("price", payload.price);
    formdata.append("job_quote", payload.job_quote);
    formdata.append("language", selected_languageCode);
    formdata.append("removeFiles", removeFiles);
    formdata.append("payment_term", formOpen);
    formdata.append(
      "multi_lang_payment_term",
      formOpen == "milestone"
        ? JSON.stringify(multi_lang_term["milestone"])
        : JSON.stringify(multi_lang_term["one_time"])
    );
    formdata.append("id", payload.id);
    if (previousFiles.length) {
      previousFiles?.map((it) => {
        formdata.append("attachment", it);
      });
    }
    if (type == "edit") {
      requestbid("put", `${apis.EDIT_BID}`, formdata);
    } else {
      requestbid("POST", `${apis.SUBMIT_BID}`, formdata);
    }
  };

  const bid_sbumit_with_mileston = () => {
    if (allmilestoneData.length) {
      let milestone = allmilestoneData.map((it) => {
        return {
          milestone_name: it.milestone_name,
          date: it.date,
          description: it.description,
          status: it.status,
          multi_lang_status: it.multi_lang_status,
          amount: it.amount,
        };
      });

      const { id } = getValues();

      const formdata = new FormData();
      formdata.append("job_id", data._id);

      formdata.append("milestone", JSON.stringify(milestone));
      formdata.append("payment_term", formOpen);
      formdata.append(
        "multi_lang_payment_term",
        formOpen == "milestone"
          ? JSON.stringify(multi_lang_term["milestone"])
          : JSON.stringify(multi_lang_term["one_time"])
      );
      formdata.append("job_quote", job_quote);
      formdata.append("language", selected_languageCode);
      formdata.append("id", id);

      if (type == "edit") {
        requestbid("put", `${apis.EDIT_BID}`, formdata);
      } else {
        requestbid("POST", `${apis.SUBMIT_BID}`, formdata);
      }
    }
  };

  return (
    <>
      <div className="jobDetailsOffList">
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
                  value={JSON.stringify({
                    en: "Hourly",
                    ar: "ساعيا",
                  })}
                  {...register("job_quote", {
                    onChange: () => {
                      setValue("job_quote", e.target.value);
                    },
                  })}
                  disabled={data?.job_quote["en"] == "Fixed"}
                  defaultChecked={
                    data?.job_quote["en"] == "Hourly"
                
                  }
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
                  value={JSON.stringify({
                    en: "Fixed",
                    ar: "مُثَبَّت",
                  })}
                  {...register("job_quote", {
                    onChange: (e) => {
                      setValue("job_quote", e.target.value);
                    },
                  })}
                  disabled={data?.job_quote["en"] == "Hourly"}
                  defaultChecked={
                    data?.job_quote["en"] == "Fixed"
                
                  }
                />
                <label className="form-check-label" for="flexRadioDefault2">
                  {JOB_POST_INPUT_LABLE[selected_languageCode].FIXED}
                </label>
              </div>
            </div>
          </div>
          <div class="dropdown drop_customeBox">
            <button
              class="paymentTerms_btn dropdown-toggle"
              type="button"
              id="dropdownMenupaymnet"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              data-bs-auto-close="outside"
            >
              {MILESTONE_FORM[selected_languageCode].PAYMENT_TERM}
            </button>
            <ul
              class="dropdown-menu dropdown-menu-end"
              aria-labelledby="dropdownMenupaymnet"
            >
              <li className="paymentTerms_select">
                <div
                  className="form-check"
                  onClick={() => setFormOpen("milestone")}
                >
                  <input
                    className="form-check-input d-none"
                    type="radio"
                    name="flexRadioPayment32"
                    value={"milestone"}
                    id="flexRadioPayment322"
                    {...register("payment_term", {
                      setValueAs: (v) => v,
                   
                    })}
                    defaultChecked={payment_term == "milestone" ? true : false}
                  />
                  <label className="form-check-label" for="flexRadioPayment322">
                    {MILESTONE_FORM[selected_languageCode].MILESTONE}
                  </label>
                </div>
                <div
                  className="form-check"
                  onClick={() => setFormOpen("one_time")}
                >
                  <input
                    className="form-check-input d-none"
                    type="radio"
                    name="flexRadioPayment32"
                    id="flexRadioPayment32"
                    value={"one_time"}
                    {...register("payment_term", {
                      setValueAs: (v) => v,
                    
                    })}
                    defaultChecked={payment_term == "one_time" ? true : false}
                  />
                  <label className="form-check-label" for="flexRadioPayment32">
                    {MILESTONE_FORM[selected_languageCode].ONE_TIME}
                  </label>
                </div>
              </li>
            </ul>
          </div>
        </div>
        <div className="offCan_inputBox">
          {formOpen == "one_time" ? (
            <form onSubmit={handleSubmit(onsubmit)}>
              <div className="form-group">
                <div className="position-relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className={
                      errors.price
                        ? "form-control is-invalid"
                        : "form-control border-input"
                    }
                    placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].ENTER_PRICE}`}
                    {...register("price", {
                      required: "The price is required",
                      setValueAs: (v) => v,
                    })}
                  />
                  <span className="error_message">
                    {errors.price && `${errors.price.message}`}
                  </span>
                
                </div>
              </div>
              <div className="form-group">
                <div className="position-relative">
                  <textarea
                    className={
                      errors.note
                        ? "red_borderInput form-control border-input textArea_height"
                        : "form-control border-input textArea_height"
                    }
                    placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].ADD_NOTE}`}
                    {...register("note", {
                      required: "The note is required",
                      setValueAs: (v) => v,
                    })}
                  ></textarea>
                  <span className="error_message">
                    {errors.note && `${errors.note.message}`}
                  </span>
                 
                  <a
                    href="javascript:void(0)"
                    className="viewMoreBTn textArea_position"
                  >
                    <input
                      type="file"
                      name=""
                      {...register("media", {
                        onChange: (e) => {
                          const files = Array.from(e.target.files);
                          const allowedExtensions =
                            /(\.jpg|\.jpeg|\.png|\.pdf|\.doc|\.docx|\.xls|\.xlsx)$/i;
                          let invalidFiles = [];
                          const validfilename = [];
                          let lastfiles = [];
                          files.forEach((file) => {
                            if (!allowedExtensions.exec(file.name)) {
                              invalidFiles.push(file.name);
                            } else {
                              if (uploadFile?.find((it) => it == file.name)) {
                                return;
                              } else {
                                lastfiles.push(file);
                                validfilename.push({
                                  name: file.name,
                                  downloadLink: "",
                                });
                              }
                            
                            }
                          });

                          if (invalidFiles.length > 0) {
                            setinvalidFileTypeError(
                              `Unsupported file types! Please upload files with extensions .jpg, .jpeg, .png, .pdf, .doc, .docx, .xls, .xlsx.\nInvalid files: ${invalidFiles.join(
                                ", "
                              )}`
                            );

                           
                          } else {
                            setinvalidFileTypeError("");

                            setuploadFile((pre) => [...pre, ...validfilename]);
                            const { media } = getValues();

                            setPreviousFile((pre) => [...pre, ...lastfiles]);
                            setValue("media", {
                              ...media,
                              ...e.target.files,
                            });
                          }
                        },
                      })}
                      hidden
                      accept=".jpg, .doc, .docx, .jpeg, .png, .pdf, .xls, .xlsx"
                      multiple
                      id="attacment"
                    />
                    <label htmlFor="attacment">
                      <img
                        src="/assets/img/exportSVG.png"
                        alt=""
                        className="me-1"
                      />
                      {
                        JOB_POST_INPUT_LABLE[selected_languageCode]
                          .ADD_ATTACHMENT
                      }
                    </label>
                  </a>
                </div>
              </div>
              {uploadFile?.length ? (
                <JobMediaDisplay
                  data={uploadFile}
                  removeBtn={true}
                  removeFile={removeFile}
                />
              ) : null}
              <div className="submint_offcanvasBox">

              <p>
                                            {MILESTONE_FORM[selected_languageCode].PLATFORM_FEE_DESCRIPTION} {commission?.[0]?.value}%.
                                            <Link href="/cms/payment-terms">
                   
                    {" "}{MILESTONE_FORM[selected_languageCode].PAYMENT_TERM_CONDITION}
                  </Link>
                          </p>
                <button
                  className="submintBidBtn"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="grow"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                      />
                      {MILESTONE_FORM[selected_languageCode].LOADING}
                    </>
                  ) : (
                    <>
                    {JOB_POST_INPUT_LABLE[selected_languageCode].SUBMIT_BID}
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : formOpen == "milestone" ? (
            <>
              <div className="offcanvas_tableBlock">
                <div className="table_bgBox">
                  <div className="table-responsive">
                    <table className="table mb-0">
                      <thead>
                        <tr>
                          <th scope="col">
                            {MILESTONE_FORM[selected_languageCode].MILESTONE}
                          </th>
                          <th scope="col">
                            {MILESTONE_FORM[selected_languageCode].DATE}
                          </th>
                          <th scope="col">
                            {
                              MILESTONE_FORM[selected_languageCode]
                                .MILESTONE_DESCRIPTION
                            }
                          </th>
                          <th scope="col">
                            {
                              MILESTONE_FORM[selected_languageCode]
                                .MILESTONE_AMOUNT
                            }
                          </th>
                          <th scope="col">
                            {MILESTONE_FORM[selected_languageCode].STATUS}
                          </th>
                          <th scope="col">
                            {MILESTONE_FORM[selected_languageCode].OTHER}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {allmilestoneData.length
                          ? allmilestoneData.map((it, i) => {
                              return (
                                <tr key={i}>
                                  <td>{it.milestone_name}</td>
                                  <td>
                                    {moment(it.date, "YYYY-MM-DD").format(
                                      "D MMM YYYY"
                                    )}
                                  </td>
                                  <td>
                                    <div className="table_desc">
                                      {it.description?.slice(0, 25)}
                                      ...
                                    </div>
                                  </td>
                                  <td>
                                    {COMMON_MODAL[selected_languageCode].AED}{" "}
                                    {it.amount}
                                  </td>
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
                                          setModalShow({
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
                                          MILESTONE_FORM[selected_languageCode]
                                            .VIEW
                                        }
                                      </a>
                                      <a
                                        href=""
                                        className="table_editIcon"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          setModalShow({
                                            type: "edit",
                                            resetData: {
                                              ...it,
                                              index: i,
                                            },
                                          });
                                        }}
                                      >
                                        <svg
                                          width="12"
                                          height="13"
                                          viewBox="0 0 12 13"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <path
                                            d="M6.94553 1.80077L2.53463 6.6363C2.36808 6.81993 2.2069 7.18162 2.17467 7.43202L1.97588 9.23491C1.90604 9.88596 2.35733 10.3311 2.98055 10.2198L4.71053 9.91378C4.9523 9.86926 5.29077 9.68564 5.45732 9.49644L9.86823 4.66091C10.6311 3.82624 10.975 2.87472 9.78764 1.71174C8.60566 0.559897 7.70844 0.966103 6.94553 1.80077V1.80077Z"
                                            stroke="#55597D"
                                            stroke-miterlimit="10"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                          />
                                          <path
                                            d="M6.21374 2.60938C6.32637 3.35549 6.67503 4.04175 7.20499 4.56042C7.73495 5.07909 8.4162 5.40081 9.1418 5.47508M1.4375 12.0412H11.3685"
                                            stroke="#55597D"
                                            stroke-miterlimit="10"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                          />
                                        </svg>
                                      </a>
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
              <div className="addOffCanvasBtn">
                <button
                  onClick={() => {
                    setModalShow({ type: "add" });
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M4.5 9H13.5"
                      stroke="white"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M9 13.5V4.5"
                      stroke="white"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  {MILESTONE_FORM[selected_languageCode].ADD}
                </button>
              </div>
              <div className="submint_offcanvasBox">
                <button
                  className="submintBidBtn"
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    bid_sbumit_with_mileston();
                  }}
                >
                  {loading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="grow"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                      />
                      {MILESTONE_FORM[selected_languageCode].LOADING}
                      {/* Loading... */}
                    </>
                  ) : (
                    JOB_POST_INPUT_LABLE[selected_languageCode].SUBMIT_BID
                  )}
                </button>
              </div>
            </>
          ) : (
            ""
          )}
        </div>
      </div>
      {modalShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={"add-milestone"}
          show={modalShow}
          heading={
            modalShow?.type == "view"
              ? MILESTONE_FORM[selected_languageCode].VIEW_MILESTONE
              : modalShow?.type == "edit"
              ? MILESTONE_FORM[selected_languageCode].EDIT_MILESTONE
              : MILESTONE_FORM[selected_languageCode].CREATE_MILESTONE
          }
          apiType="POST"
          api={apis.REJECT_JOB}
          data={{
            job_quote,
            job_id: data._id,
            selected_languageCode,
            ...modalShow,
          }}
        
          onHide={() => setModalShow(false)}
          addMilestone={(data) => {
            if (data.index == undefined) {
              setAllmileStoneData([...allmilestoneData, data]);
            } else {
              let updateData = allmilestoneData.map((it, i) => {
                if (i == data.index) {
                  return data;
                } else {
                  return it;
                }
              });

              setAllmileStoneData(updateData);
            }
          }}
        />
      )}
    </>
  );
};

export default JobBidPost;
