import { BASEURL, apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Loader from "../Loader";
import JobMediaDisplay from "./JobMediaDisplay";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import CommanModal from "../Modals/CommanModal";
import moment from "moment";

import {
  COMMON_MODAL,
  ERR_MESSAGE,
  INPUT_EDIT_JOB_POST,
  JOBCREATE_FORM_CONTENT,
  JOB_CONTENT,
  JOB_DETAILS_CONTENT,
  JOB_FILTER,
  JOB_POST_INPUT_LABLE,
  JOB_POST_INPUT_SELECT_LABLE,
  LABELS,
  MILESTONE_FORM,
  ROLE_CONTENT,
} from "@/utils/constant";

import Button from "react-bootstrap/Button";
import Offcanvas from "react-bootstrap/Offcanvas";
import { Spinner } from "react-bootstrap";
import ViewBidDetails from "./jobCards/ViewBidDetails";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import Link from "next/link";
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

const JobDrawer = ({
  selected_languageCode,
  job_id,
  type,
  requestbid,
  loading,
  blankJob_id,
  handleClose,
  drawerShow,
}) => {
  const { request, response } = useRequest();
  const [textarea_desc, settextarea_desc] = useState("");

  const { request: requestSubprovider, response: responseSubprovider } =
    useRequest();
  const [noteShow, setNoteShow] = useState(null);
  const {
    request: requestAssingJob,
    response: responseAssingJob,
    loading: loadingAssingJob,
    clear,
  } = useRequest();
  const {
    request: requestTask,
    response: reponseTask,
    loading: loadingTask,
  } = useRequest();
  const {
    request: requestFund,
    response: reponseFund,
    loading: loadingFund,
  } = useRequest();

  const {
    request: requestMilestone,
    response: reponseMilestone,
    loading: loadingMilestone,
  } = useRequest();

  const {
    request: requestAdditionalTask,
    response: reponseAdditionalTask,
    loading: loadingAdditionalTask,
  } = useRequest();

  const [modalShow, setModalShow] = useState(false);
  const [formOpen, setFormOpen] = useState("one_time");
  const [allmilestoneData, setAllmileStoneData] = useState([]);
  const router = useRouter();
  const { user, socket } = useSelector((state) => state.auth);
  const { siteCommanData } = useSelector((state) => state.site_feature);
  const [assign_provider, setassign_provider] = useState(
    JOB_POST_INPUT_LABLE[selected_languageCode].ASSIGN_JOB
  );

  const commission = siteCommanData?.Commission?.filter((val) => val.title === "Commission")

 console.log(commission,"commisioncommisioncommisioncommision")
  const [previousFiles, setPreviousFile] = useState([]);
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");
  const [invalidNDAFileTypeError, setinvalidNDAFileTypeError] = useState("");
  const [removeFiles, setremoveFiles] = useState([]);
  const bottomRef = useRef();
  const [uploadFile, setuploadFile] = useState([]);
  const [payment_terms, setPayment_term] = useState(
    JSON.stringify({
      en: "one_time",
      ar: "مره واحده",
    })
  );
  const [data, setData] = useState(null);
  const [bid_details, setBidDetails] = useState(null);
  const [time, setTime] = useState({
    hours: "",
    minutes: "",
    days: "",
  });


  const validateForm = () => {
    const { days, hours, minutes } = getValues();
    if (!days && !hours && !minutes) {
      setError("days", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
      setError("hours", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
      setError("minutes", {
        type: "manual",
        message: ERR_MESSAGE[selected_languageCode].ONE_FIELD,
      });
    } else {
      clearErrors("days");
      clearErrors("hours");
      clearErrors("minutes");
    }
  };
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

  const { job_quote, payment_term } = getValues();

  useEffect(() => {
    requestSubprovider("GET", apis.GET_ALL_SUB_SERVICE_PROVIDER_FOR_JOB);
  }, []);

  useEffect(() => {
    if (responseAssingJob) {
      setassign_provider(responseAssingJob?.find_sub_provider?.fullName);
      setModalShow(false);
      toast.success(responseAssingJob?.message);
      clear();
    }
  }, [responseAssingJob]);
  

  const sub_provider = useMemo(() => {
    if (responseSubprovider) {
      return responseSubprovider?.data;
    }
  }, [responseSubprovider]);

  useMemo(() => {
    if (reponseTask) {
      if (reponseTask.status) {
        setModalShow(false);
        toast.success(reponseTask?.message);

        socket?.emit("notification-send", {
          userid: reponseTask.user_id,
        });

        if (user?.role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/id=${job_id}&language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${job_id}&language=${selected_languageCode}`
          );
        }
      }
    }
  }, [reponseTask]);

  useMemo(() => {
    if (reponseFund) {
      if (reponseFund.status) {
        setModalShow(false);
        toast.success(reponseFund?.message);
        socket?.emit("notification-send", {
          userid: reponseFund.user_id,
        });
        if (user?.role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/id=${job_id}&language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${job_id}&language=${selected_languageCode}`
          );
        }
      } else {
        setModalShow(false);
      }
    }
  }, [reponseFund]);

  useMemo(() => {
    if (reponseMilestone) {
      if (reponseMilestone.status) {
        setModalShow(false);
        toast.success(reponseMilestone?.message);
        if (user?.role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/id=${job_id}&language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${job_id}&language=${selected_languageCode}`
          );
        }
      }
    }
  }, [reponseMilestone]);

  useMemo(() => {
    if (reponseAdditionalTask) {
      if (reponseAdditionalTask.status) {
        setModalShow(false);
        toast.success(reponseAdditionalTask?.message);

        if (user?.role == "customer") {
          request(
            "GET",
            `${apis.GET_JOB_DETAILS}/id=${job_id}&language=${selected_languageCode}`
          );
        } else {
          request(
            "GET",
            `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${job_id}&language=${selected_languageCode}`
          );
        }
      }
    }
  }, [reponseAdditionalTask]);

  useEffect(() => {
    if (selected_languageCode && job_id) {
      setData(null);
      request(
        "GET",
        `${apis.GET_SINGLE_JOB_FOR_PROVIDER}?id=${job_id}&language=${selected_languageCode}`
      );
    }
  }, [job_id, selected_languageCode]);

  useMemo(() => {
    if (response) {
      if (response.status == true) {
        setData(response.data);
        setBidDetails(response.bid_details);
        setValue("job_quote", JSON.stringify(response.data?.job_quote));
        setassign_provider(
          response?.data?.assign_sub_provider?.length
            ? response?.data?.assign_sub_provider?.[0]?.fullName
            : assign_provider
        );
        if (type == "edit") {
          setValue(
            "job_quote",
            JSON.stringify(response?.bid_details?.job_quote)
          );
          setFormOpen(response?.bid_details?.payment_term ?? "one_time");
          setValue("payment_term", response?.bid_details?.payment_term);
          setValue("alluploadfiles", response?.bid_details?.media_name);
          setValue("price", response?.bid_details?.price);
          setValue("note", response?.bid_details?.note);
          setValue("id", response?.bid_details?._id);
          setValue("duration", response?.bid_details?.duration);
          setValue("days", response?.bid_details?.time?.days);
          setValue("hours", response?.bid_details?.time?.hours);
          setValue("minutes", response?.bid_details?.time?.minutes);
          settextarea_desc(response?.bid_details?.note);
          setTime({
            hours: response?.bid_details?.time?.hours,
            days: response?.bid_details?.time?.days,
            minutes: response?.bid_details?.time?.minutes,
          });
          setPayment_term(
            response?.bid_details?.payment_term == "milestone"
              ? JSON.stringify({
                  en: "milestone",
                  ar: "منعطف",
                })
              : JSON.stringify({
                  en: "one_time",
                  ar: "مره واحده",
                })
          );
          let defaultFiles = response?.bid_details?.media_name.map((it, i) => {
            return {
              downloadLink: response?.bid_details?.downloadLinks?.length
                ? `${BASEURL}/${response?.bid_details?.downloadLinks[i]}`
                : "",
              name: it,
            };
          });
          setuploadFile(defaultFiles);
          setValue("nda_file", { 0: response?.bid_details?.nda_file });
          setAllmileStoneData(response?.bid_details?.milestone);
        }
      }
    }
  }, [response]);

  const onsubmit = (data) => {
    const formdata = new FormData();
    formdata.append("job_id", job_id);
    formdata.append("note", data?.note);
    formdata.append("price", data?.price);
    formdata.append("job_quote", data?.job_quote);
    formdata.append("language", selected_languageCode);
    formdata.append("removeFiles", removeFiles);
    formdata.append("payment_term", formOpen);
    let time = {
      days: data?.days || 0,
      minutes: data?.minutes || 0,
      hours: data?.hours || 0,
    };
    if (data?.duration) {
      formdata.append("duration", data?.duration);
    }
    formdata.append("time", JSON.stringify(time));

    formdata.append(
      "multi_lang_payment_term",
      formOpen == "milestone"
        ? JSON.stringify(multi_lang_term["milestone"])
        : JSON.stringify(multi_lang_term["one_time"])
    );
    formdata.append("id", data.id);
    if (previousFiles.length) {
      previousFiles?.map((it) => {
        formdata.append("attachment", it);
      });
    }

    if (data?.nda_file && data?.nda_file?.[0]) {
      formdata.append("nda_file", data?.nda_file?.[0]);
    }
    if (type == "edit") {
      requestbid("put", `${apis.EDIT_BID}`, formdata);
    } else {
      requestbid("POST", `${apis.SUBMIT_BID}`, formdata);
    }
  };

  const bid_sbumit_with_mileston = () => {
    if (allmilestoneData.length) {
      if (data.nda == "on_service_provider") {
        if (!getValues()?.nda_file) {
          return setError("nda_file", {
            message: JOB_POST_INPUT_LABLE[selected_languageCode].NDA_DOCUMENT,
          });
        }
      }

      let milestone = allmilestoneData.map((it) => {
        return {
          milestone_name: it?.milestone_name,
          date: it?.date,
          description: it?.description,
          status: it?.status,
          multi_lang_status: it?.multi_lang_status,
          amount: it?.amount,
          duration: it?.duration,
          time: {
            days: it?.time.days,
            minutes: it?.time.minutes || 0,
            hours: it?.time.hours || 0,
          },
        };
      });
      let payload = {
        language: selected_languageCode,
        job_quote: job_quote,
        job_id,
        payment_term: payment_term,
      };

      const { id } = getValues();

      const formdata = new FormData();
      formdata.append("job_id", job_id);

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
      if (getValues()?.nda_file && getValues()?.nda_file[0]) {
        formdata.append("nda_file", getValues()?.nda_file[0]);
      }

      if (type == "edit") {
        requestbid("put", `${apis.EDIT_BID}`, formdata);
      } else {
        requestbid("POST", `${apis.SUBMIT_BID}`, formdata);
      }
    }
  };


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


  const clickChatIcon = () => {
    router.push(
      `/mychat?provider_id=${bid_details?.provider_id?._id}&job_id=${data?._id}`
    );
  };


console.log(type,"check details data here")

  return (
    <>
      
      <Offcanvas
        className={"offcanvas_rigthSidebar serviceOffcanvas"}
        show={drawerShow}
        placement="end"
        onHide={() => {
          handleClose();
          setValue("job_quote", "Hourly");
          setValue("note", "");
          setValue("price", "");
          blankJob_id();
          setuploadFile([]);
          setPreviousFile([]);
        }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title></Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body id="offcanvasScroll" ref={bottomRef}>
          {!data ? (
            <Loader />
          ) : (
            <div className="job_searchoffcanvas">
              <div className="jobDetailsOffList">
                <figure className="job_offcanvasImage">
                  <img
                    src={
                      data?.user.length
                        ? data?.user[0]?.profilePic
                          ? ` ${BASEURL}/${data?.user?.[0]?.profilePic}`
                          : "/assets/img/userdummy.png"
                        : "/assets/img/userdummy.png"
                    }
                    alt=""
                  />
                </figure>
                <div className="jobNameHoure">
                  <h3 className="job_nameUser">
                    {data?.user?.length
                      ? data?.user?.[0]?.firstName + " " + data?.user?.[0]?.lastName
                      : ""}
                  </h3>
                  <div className="provi_userLevel pb-0 pt-1">
                    {data?.user[0]?.exprience_type === "Common" ? (
                      <span>
                        <Common />
                        {JOB_FILTER[selected_languageCode].COMMON}
                      </span>
                    ) : data?.user?.[0]?.exprience_type === "Rare" ? (
                      <span>
                        <Rare />
                        {JOB_FILTER[selected_languageCode].RARE}
                      </span>
                    ) : data?.user?.[0]?.exprience_type === "Epic" ? (
                      <span>
                        <Epic />
                        {JOB_FILTER[selected_languageCode].EPIC}
                      </span>
                    ) : data?.user?.[0]?.exprience_type === "Legendary" ? (
                      <span>
                        <Legendary />
                        {JOB_FILTER[selected_languageCode].LEGENDARY}
                      </span>
                    ) : (
                      " "
                    )}
                   
                  </div>
                </div>
                <h4 className="job_fildText">
                  {data?.title}({data?.job_id})
                </h4>
                <h4 className="job_fildText">
                  {data?.categoryContent && data?.categoryContent?.length > 0
                    ? data?.categoryContent?.[0]?.name
                    : JOB_CONTENT[selected_languageCode].JOB_OTHER}
                  /
                  {data?.subcategorycontent &&
                  data?.subcategorycontent?.length > 0
                    ? data?.subcategorycontent?.[0]?.name
                    : JOB_CONTENT[selected_languageCode].JOB_OTHER}
                </h4>
                <div className="jobAed">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <g clipPath="url(#clip0_1254_23240)">
                      <path
                        d="M15.0992 0.894644L14.1092 4.76664H7.49446L6.81981 3.168C6.65852 2.69129 7.01046 2.2 7.51646 2.2H10.0391C10.1491 2.2 10.2517 2.178 10.3471 2.14129V2.74264C10.3471 3.11664 10.5965 3.41729 10.8971 3.41729C11.1977 3.41729 11.4471 3.11664 11.4471 2.74264V0.0292875C11.5058 0.0072875 11.5645 0 11.6305 0H14.3805C14.8498 0 15.2018 0.432644 15.0992 0.894644Z"
                        fill="#00207D"
                      />
                      <path
                        d="M14.7121 5.86644H7.28711C6.90741 5.86644 6.59961 6.17424 6.59961 6.55394V7.37894C6.59961 7.75864 6.90741 8.06644 7.28711 8.06644H14.7121C15.0918 8.06644 15.3996 7.75864 15.3996 7.37894V6.55394C15.3996 6.17424 15.0918 5.86644 14.7121 5.86644Z"
                        fill="#00207D"
                      />
                      <path
                        d="M19.8654 15.0337C19.3447 12.1884 17.0128 10.1057 15.4361 8.99837C15.2014 9.10837 14.9374 9.16709 14.6661 9.16709H7.33273C7.06137 9.16709 6.79744 9.10837 6.56273 8.99837C4.98602 10.1057 2.65403 12.1884 2.13339 15.0337C1.26075 19.8224 3.6221 22.0004 10.9994 22.0004C18.4573 22.0004 20.7381 19.8224 19.8654 15.0337Z"
                        fill="#00207D"
                      />
                    </g>
                    <defs>
                      <clipPath id="clip0_1254_23240">
                        <rect width="22" height="22" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>

                  <div>
                    {COMMON_MODAL[selected_languageCode].AED} -{" "} 
                    <span>{data?.budget ?? ""}</span>
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <div className="jobDetailsOffList">
                    <h4 className="jobOffcanvasHead">
                      {
                        JOB_POST_INPUT_LABLE[selected_languageCode]
                          .TIME_DURATION
                      }
                    </h4>
                   
                    {/* {data?.time?.days
                      ? data?.time?.days +
                        " " +
                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                      : ""}{" "}
                    {data?.time?.hours
                      ? data?.time?.hours +
                        " " +
                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                      : ""}{" "}
                    {data?.time?.minutes
                      ? data?.time?.minutes +
                        " " +
                        `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                      : ""} */}

                  {["days", "hours", "minutes"]
                    .map((unit) =>
                      data?.time?.[unit]
                        ? `${data.time[unit]} ${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode][unit.toUpperCase()]}`
                        : ""
                    )
                    .filter(Boolean)
                    .join(" ")}
                  </div>
                </div>

                {data?.project_end_date && (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {
                          JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                            .PROJECT_END_DATE
                        }
                      </h4>
                      {moment(data?.project_end_date).format("DD MMM, YYYY")}
                    </div>
                  </div>
                )}

                {data?.job_complete_date && (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {
                          JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                            .PROJECT_COMPLETE_DATE
                        }
                      </h4>
                      {moment(data?.job_complete_date).format("DD MMM, YYYY")}
                    </div>
                  </div>
                )}
                {data?.street_name && (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {" "}
                        {
                          JOB_POST_INPUT_LABLE[selected_languageCode]
                            .STREET_NAME
                        }
                      </h4>

                      {data?.street_name}
                    </div>
                  </div>
                )}
                {data?.country && (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {JOB_POST_INPUT_LABLE[selected_languageCode].COUNTRY}
                      </h4>

                      {data?.country}
                    </div>
                  </div>
                )}

                {data?.city && (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {JOB_POST_INPUT_LABLE[selected_languageCode].CITY}
                      </h4>

                      {data?.city}
                    </div>
                  </div>
                )}
                {data?.postal_code ? (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {LABELS[selected_languageCode].POSTAL_CODE}
                      </h4>

                      {data?.postal_code}
                    </div>
                  </div>
                ) : (
                  ""
                )}

                  {bid_details ? (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {LABELS[selected_languageCode].LATEST_BID_PRICE}
                      </h4>
                      <div >
  <span>
    {COMMON_MODAL[selected_languageCode].AED}{" "}
    {bid_details?.milestone?.length
      ? bid_details.milestone.reduce(
          (sum, milestone) => sum + Number(milestone.amount),
          0
        )
      : bid_details?.price || ""}
  </span>{" "}
  {bid_details.job_quote["en"] === "Hourly" && bid_details?.milestone?.length
    ? `| ${bid_details.milestone.reduce(
        (acum, item) => acum + (item?.time?.hours || 0),
        0
      )} ${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS ?? ""}`
    : bid_details?.duration
    ? `| ${bid_details.duration} ${
        JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS ?? ""
      }`
    : ""}
</div>


                      {/* {data?.postal_code} */}
                      {/* {COMMON_MODAL[selected_languageCode].AED} -{" "}{((Number(bid_details?.duration) || 0) * (Number(bid_details?.price) || 0)).toFixed(2)} */}
                    </div>
                  </div>
                ) : (
                  ""
                )}      

                <div className="col-md-12">
                  <div className="jobDetailsOffList">
                    <h4 className="jobOffcanvasHead">
                      {
                        JOB_POST_INPUT_LABLE[selected_languageCode]
                          .JOB_DESCRIPTION
                      }
                    </h4>
                  
                    {data?.description}
                  </div>
                </div>

                {data?.ratings?.length ? (
                  <>
                    <div className="col-md-6">
                      <div className="jobDetailsOffList">
                        <h4 className="jobOffcanvasHead">
                          {LABELS[selected_languageCode].RATING}
                        </h4>
                        <a
                          href="javascript:void(0)"
                          className="provi_userRating"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                              fill="#FBC418"
                            />
                          </svg>
                          {data?.ratings?.[0]?.rating}
                        </a>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="jobDetailsOffList">
                        <h4 className="jobOffcanvasHead">
                          {LABELS[selected_languageCode].REVIEW}
                        </h4>
                        <a
                          href="javascript:void(0)"
                          className="provi_userRating"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                              fill="#FBC418"
                            />
                          </svg>
                          {data?.ratings?.[0]?.reviews}
                        </a>
                      </div>
                    </div>
                  </>
                ) : (
                  ""
                )}

                {data?.award_provider ? (
                  <div className="col-md-6">
                    <div className="jobDetailsOffList">
                      <h4 className="jobOffcanvasHead">
                        {MILESTONE_FORM[selected_languageCode].STATUS}
                      </h4>

                      {data?.award_provider == user?._id ? (
                        <span
                          style={{
                            color:
                              data?.job_status == "cancelled" ? "red" : "green",
                          }}
                        >
                          {data?.job_status == "cancelled"
                            ? INPUT_EDIT_JOB_POST
                            : data.job_status == "completed"
                            ? "Completed"
                            : data?.job_status == "in_process"
                            ? "In Process"
                            : ""}
                        </span>
                      ) : (
                        ""
                      )}
                    </div>
                  </div>
                ) : (
                  ""
                )}
                <div className="col-md-12">
                  <div className="jobDetailsOffList">
                    {data?.media_name?.length > 0 ? (
                      <>
                        <h4 className="jobOffcanvasHead">
                          {
                            JOB_POST_INPUT_LABLE[selected_languageCode]
                              .DOCUMENTS
                          }
                        </h4>
                        <div className="jobDetailsOff_pdf">
                          <JobMediaDisplay
                            data={data?.media_name?.map((it, i) => {
                              return {
                                name: it,
                                downloadLink: data?.downloadLinks?.length
                                  ? data?.downloadLinks[i]
                                  : "",
                              };
                            })}
                          />
                        </div>
                      </>
                    ) : (
                      " "
                    )}
                    
                  </div>
                </div>
              </div>

              {type == "view-in-process" ? (
                <>
                  <div className="jobAssign_flexBox">
                    {data?.job_status != "completed" &&
                      sub_provider?.length > 0 && (
                        <div className="jobAssign_drop">
                          <div className="dropdown">
                            <button
                              className="jobAssign_btn  dropdown-toggle"
                              type="button"
                              id="dropdownMenuButton1"
                              data-bs-toggle="dropdown"
                              aria-expanded="false"
                            >
                              {assign_provider}
                            </button>
                            <ul
                              className="dropdown-menu"
                              aria-labelledby="dropdownMenuButton1"
                            >
                              {sub_provider?.length ? sub_provider?.map((it) => {
                                return (
                                  <li
                                    onClick={() => {
                                      setModalShow({
                                        sub_provider_id: it?._id,
                                        job_id: data?._id,
                                        asg_status: "assign-provider",
                                      });
                                    }}
                                  >
                                    <a className="dropdown-item" href="#">
                                      {it?.fullName ?? ""} 
                                    </a>
                                  </li>
                                );
                              }) : ""}
                            </ul>
                          </div>
                        </div>
                      )}
                    <a onClick={clickChatIcon} className="pdfDesignBox cht-icn">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clipPath="url(#clip0_1275_5618)">
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M8.00033 0.666992C4.92646 0.666992 3.02091 1.34658 1.91652 2.60157C0.82447 3.84254 0.666992 5.48556 0.666992 7.00033C0.666992 8.51854 0.828599 10.1042 1.60548 11.318C2.38094 12.5297 3.68635 13.2541 5.66236 13.3275L6.93366 15.0225C7.46699 15.7337 8.53366 15.7337 9.06699 15.0225L10.3383 13.3275C12.3143 13.2541 13.6197 12.5297 14.3952 11.318C15.1721 10.1042 15.3337 8.51854 15.3337 7.00033C15.3337 5.48556 15.1762 3.84254 14.0841 2.60157C12.9797 1.34658 11.0742 0.666992 8.00033 0.666992ZM2.00033 7.00033C2.00033 5.51509 2.17618 4.32478 2.91747 3.48241C3.64641 2.65407 5.07419 2.00033 8.00033 2.00033C10.9265 2.00033 12.3542 2.65407 13.0832 3.48241C13.8245 4.32478 14.0003 5.51509 14.0003 7.00033C14.0003 8.48211 13.8286 9.72983 13.2721 10.5993C12.7577 11.4032 11.8341 12.0003 10.0003 12.0003C9.79049 12.0003 9.59289 12.0991 9.46699 12.267L8.00033 14.2225L6.53366 12.267C6.40776 12.0991 6.21016 12.0003 6.00033 12.0003C4.16659 12.0003 3.24299 11.4032 2.72851 10.5993C2.17205 9.72983 2.00033 8.48211 2.00033 7.00033Z"
                            fill="#1E1E1E"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_1275_5618">
                            <rect width="16" height="16" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                      {JOB_POST_INPUT_LABLE[selected_languageCode].CHAT}
                    </a>
                    {bid_details?.payment_term === "one_time" &&
                      (data?.payment_status !== "complete" &&
                      data?.payment_status !== "funded" ? (
                        <button
                          className="jobAssign_btn"
                          type="button"
                          onClick={() =>
                            setModalShow({
                              status: "request-fund",
                              id: data?._id,
                              type: bid_details?.payment_term,
                              milestone_name: bid_details?.milestone,
                            })
                          }
                        >
                           { `${
                                              JOB_POST_INPUT_LABLE[selected_languageCode].REQUEST_FOR_FUND}`}
                        </button>
                      
                      ) : (
                        ""
                      ))}
                     {data?.request_for_fund_count > 0 && <div>
                       <Link href="#">{ `${
                                              JOB_POST_INPUT_LABLE[
                                                selected_languageCode
                                              ].REQUESTED_FOR_FUND
                                            }`} {" "} {`${data?.request_for_fund_count > 0 ? `(${data?.request_for_fund_count})` : ""}`}</Link>
                     </div>}
                  
                  </div>
                  <ViewBidDetails
                    selected_languageCode={selected_languageCode}
                    jobdata={data}
                    data={bid_details}
                    register={register}
                    setModalShow={setModalShow}
                  />

                  {bid_details?.nda_file?.name ? (
                    <div>
                      <h4 className="jobOffcanvasHead">
                        {" "}
                        {
                          JOB_POST_INPUT_LABLE[selected_languageCode]
                            .SHOW_NDA_DOCUMENT
                        }
                        {" "}
                      </h4>
                      <JobMediaDisplay
                        data={[
                          {
                            name: bid_details?.nda_file?.name,
                            downloadLink: bid_details?.nda_file?.downloadLink,
                          },
                        ]}
                      />
                    </div>
                  ) : (
                    ""
                  )}
                  <div className="row g-4">
                    {data?.add_more_task?.length ? (
                      <div className="col-12">
                        <div className="service_proTitle">
                          <h4>
                            {ROLE_CONTENT[selected_languageCode].NEW_TASK}
                            {/* Service Provider */}
                          </h4>
                        </div>

                        <div className="row g-4">
                          {data?.add_more_task?.map((value, index) => {
                            return (
                              <>
                                <div className="col-md-12">
                                  <div className="job_submitedCard">
                                    <div className="jobEditId">
                                      <p className="mb-0">
                                        {
                                          MILESTONE_FORM[selected_languageCode]
                                            .JOB_ID
                                        }{" "}
                                        : {data?.job_id}{" "}
                                        <span className="newTag">
                                          {data?.title ?? ""}
                                        </span>
                                      </p>
                                      <div className="hourlyAED">
                                        <div className="hourlyPriceBtn">
                                          {/* {data?.job_quote + " " + "Price"} */}
                                          {data?.job_quote[
                                            selected_languageCode
                                          ] +
                                            " " +
                                            JOB_POST_INPUT_LABLE[
                                              selected_languageCode
                                            ].PRICE}
                                          {/* Hourly Price */}
                                        </div>
                                        <div className="hourlyAedDay">
                                          {
                                            COMMON_MODAL[selected_languageCode]
                                              .AED
                                          }{" "}
                                          {/* {bid_details?.price} |{" "} */}
                                          {value?.task_budget ?? ""}|
                                          <span>
                                            {" "}
                                            {value?.task_time?.days
                                              ? value?.task_time?.days +
                                                " " +
                                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].DAYS}`
                                              : ""}
                                            {value?.task_time?.hours
                                              ? value?.task_time?.hours +
                                                " " +
                                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].HOURS}`
                                              : ""}
                                            {value?.task_time?.minutes
                                              ? value?.task_time?.minutes +
                                                " " +
                                                `${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].MINUTES}`
                                              : ""}{" "}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="jobUserBox mb-2">
                                      <div className="jobDlt_userImg">
                                        <img
                                          src={
                                            bid_details?.provider_id?.profilePic
                                              ? `${BASEURL}/${bid_details?.provider_id?.profilePic}`
                                              : "/assets/img/userdummy.png"
                                          }
                                          alt=""
                                        />
                                      </div>
                                      <h4 className="jobUserNameText">
                                        {/* John Smith*/}
                                        {bid_details?.provider_id?.fullName}
                                      </h4>
                                    </div>

                                    <p className="jobDescription">
                                      {value?.description?.length > 250
                                        ? noteShow == index
                                          ? value?.description
                                          : value?.description?.slice(0, 250) +
                                            "..."
                                        : value?.description}
                                      {value?.description?.length > 250 ? (
                                        noteShow != index ? (
                                          <a
                                            style={{
                                              color:
                                                "var(--theme-primary-green-color)",
                                              cursor: "pointer",
                                            }}
                                            onClick={(e) => {
                                              setNoteShow(index);
                                            }}
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].SHOW_MORE
                                            }
                                          </a>
                                        ) : (
                                          <a
                                            style={{
                                              color:
                                                "var(--theme-primary-green-color)",
                                              cursor: "pointer",
                                            }}
                                            onClick={(e) => {
                                              setNoteShow(null);
                                            }}
                                          >
                                            {" "}
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].LESS
                                            }
                                          </a>
                                        )
                                      ) : null}
                                    </p>
                                    <div>
                                      <div className="hourly_aedBox">
                                        <span className="jobSubmittedDate">
                                          {/* Job Submitted on : 3 May, 2024 */}
                                          {`${JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].BID_SUBMITED_ON}`}
                                          {bid_details?.createdAt &&
                                            moment(
                                              bid_details?.createdAt,
                                              "YYYY-MM-DD"
                                            ).format("D MMM, YYYY")}{" "}
                                        </span>
                                      </div>

                                      <JobMediaDisplay
                                        data={value?.task_media_name?.map(
                                          (val, i) => {
                                            return {
                                              name: val,
                                              downloadLink: value
                                                ?.task_downloadLinks?.length
                                                ? value?.task_downloadLinks[i]
                                                : "",
                                            };
                                          }
                                        )}
                                      />
                                      <div
                                        className="pdfDesignBox"
                                        onClick={clickChatIcon}
                                        style={{ cursor: "pointer" }}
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
                                        {
                                          JOB_POST_INPUT_LABLE[
                                            selected_languageCode
                                          ].CHAT
                                        }
                                      </div>
                                    </div>
                                    <div className="jobViewDetails">
                                      {user &&
                                      user?.role == "customer" &&
                                      value.task_status == "pending" ? (
                                        <div className="job_acceptReject">
                                          <div className="viewJobBtn">
                                            <a
                                              href=""
                                              onClick={(e) => {
                                                e.preventDefault();
                                                setModalShow({
                                                  status: "add_more",
                                                  view_data: value,
                                                  id: data?._id,
                                                  task_id: value?._id,
                                                  action_type: "edit",
                                                });
                                              }}
                                              className="viewMoreBTn"
                                              data-bs-toggle="offcanvas"
                                              data-bs-target="#offcanvasRight"
                                              aria-controls="offcanvasRight"
                                            >
                                              {
                                                JOB_DETAILS_CONTENT[
                                                  selected_languageCode
                                                ].EDIT_BUTTON
                                              }
                                            </a>
                                          </div>
                                          <button
                                            type="button"
                                            className="job_rejectBTn"
                                            onClick={() =>
                                              setModalShow({
                                                status: "delete_add_more",
                                                id: data?._id,
                                                task_id: value?._id,
                                              })
                                            }
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].DELETE_BUTTON
                                            }
                                          </button>
                                        </div>
                                      ) : user?.role == "provider" &&
                                        user?.sub_role != "sub-provider" &&
                                        value?.task_status == "pending" ? (
                                        <div className="jobLeftButton">
                                          <button
                                            type="button"
                                            className="offcanvas_borderBtn"
                                            onClick={() =>
                                              setModalShow({
                                                status: "reject-task",
                                                id: data?._id,
                                                task_id: value?._id,
                                                language: selected_languageCode,
                                              })
                                            }
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].REJECT_BUTTON
                                            }
                                          </button>
                                          <button
                                            type="submit"
                                            className="offcanvas_solidBtn"
                                            onClick={() =>
                                              setModalShow({
                                                status: "accept-task",
                                                id: data?._id,
                                                task_id: value?._id,
                                                language: selected_languageCode,
                                              })
                                            }
                                          >
                                            {
                                              JOB_DETAILS_CONTENT[
                                                selected_languageCode
                                              ].ACCEPT_BUTTON
                                            }
                                          </button>
                                        </div>
                                      ) : value.task_status == "reject" ? (
                                        <span style={{ color: "red" }}>
                                          Rejected
                                        </span>
                                      ) : (
                                        <span style={{ color: "green" }}>
                                          Accepted
                                        </span>
                                      )}

                                      {/* {data.status == "reject" ||
                          data.status == "accept" ? (
                            ""
                          ) : (
                            <div className="jobLeftButton">
                              <button
                                type="button"
                                className="offcanvas_borderBtn"
                                onClick={() =>
                                  setModalShow({
                                    status: "reject",
                                    id: data._id,
                                    language: selected_languageCode,
                                  })
                                }
                              >
                                {
                                  JOB_DETAILS_CONTENT[selected_languageCode]
                                    .REJECT_BUTTON
                                }
                              </button>
                              <button
                                type="submit"
                                className="offcanvas_solidBtn"
                                onClick={() =>
                                  setModalShow({
                                    status: "accept",
                                    id: data._id,
                                    language: selected_languageCode,
                                  })
                                }
                              >
                                {
                                  JOB_DETAILS_CONTENT[selected_languageCode]
                                    .ACCEPT_BUTTON
                                }
                              </button>
                            </div>
                          )} */}

                                      {user?.sub_role != "sub-provider" &&
                                      value?.task_status == "accept" &&
                                      value?.payment_paid != "funded" &&
                                      value?.payment_paid != "complete" ? (
                                        <div className="jobLeftButton">
                                          <button
                                            className="jobAssign_btn"
                                            type="button"
                                            onClick={() =>
                                              setModalShow({
                                                status: "request-fund",
                                                jod_id: bid_details?._id,
                                                task_id: value?._id,
                                                type: "addtional_task",
                                              })
                                            }
                                          >
                                           { `${
                                              JOB_POST_INPUT_LABLE[
                                                selected_languageCode
                                              ].REQUEST_FOR_FUND
                                            }`}
                                          </button>

                                          {value?.request_for_fund_count > 0 && <div>
                       <Link href="#">  { `${
                                              JOB_POST_INPUT_LABLE[
                                                selected_languageCode
                                              ].REQUESTED_FOR_FUND
                                            }`} {" "} {`${value?.request_for_fund_count > 0 ? `(${value?.request_for_fund_count})` : ""}`}</Link>
                     </div>}
                                        </div>
                                      ) : value?.payment_paid == "funded" ? (
                                        <p>
                                          {
                                            COMMON_MODAL[selected_languageCode]
                                              .TASK_PAYMENT_FUND_MESSAGE
                                          }
                                        </p>
                                      ) : value?.payment_paid == "complete" ? (
                                        <p>
                                          {
                                            COMMON_MODAL[selected_languageCode]
                                              .TASK_PAYMENT_RELEASED_MESSAGE
                                          }
                                        </p>
                                      ) : (
                                        ""
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                </>
              ) : (
                ""
              )}
              {type == "accept" || type == "edit" ? (
                <div className="jobDetailsOffList">
                  <div className="submit_paymentFlex">
                    <div>
                      <h4 className="jobOffcanvasHead">
                        {JOB_POST_INPUT_LABLE[selected_languageCode].SUBMIT_BID}
                      </h4>

                      <div className="jobDetailsOff_pdf">
                        {data?.job_quote["en"] == "Hourly" ? (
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
                            <label
                              className="form-check-label"
                              for="flexRadioDefault1"
                            >
                              {
                                JOB_POST_INPUT_LABLE[selected_languageCode]
                                  .HOURLY
                              }
                            </label>
                          </div>
                        ) : (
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
                            <label
                              className="form-check-label"
                              for="flexRadioDefault2"
                            >
                              {
                                JOB_POST_INPUT_LABLE[selected_languageCode]
                                  .FIXED
                              }
                            </label>
                          </div>
                        )}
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
                              defaultChecked={
                                payment_term == "milestone" ? true : false
                              }
                            />
                            <label
                              className="form-check-label"
                              for="flexRadioPayment322"
                            >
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
                              defaultChecked={
                                payment_term == "one_time" ? true : false
                              }
                            />
                            <label
                              className="form-check-label"
                              for="flexRadioPayment32"
                            >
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
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .ENTER_PRICE
                            }
                            <span className="text-danger">*</span>
                          </label>
                          <div className="position-relative">
                            <input
                              type="number"
                              min="1"
                              step="0.01"
                              className={
                                errors.price
                                  ? "form-control is-invalid"
                                  : "form-control border-input"
                              }
                              placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].ENTER_PRICE}`}
                              {...register("price", {
                                pattern: {
                                  value: /^\d{1,9}(\.\d{0,2})?$/, // Regex to allow max 9 digits before the decimal and max 2 digits after
                                  message:
                                    JOBCREATE_FORM_CONTENT[
                                      selected_languageCode
                                    ].DECIMAL_ERROR,
                                },
                                required:
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .PRICE_IS_REQUIRED,
                                min: {
                                  value: 1,
                                  message:
                                    JOBCREATE_FORM_CONTENT[
                                      selected_languageCode
                                    ].BUDGET_MIN,
                                },
                                max: {
                                  value: 999999999,
                                  message:
                                    JOBCREATE_FORM_CONTENT[
                                      selected_languageCode
                                    ].BUDGET_Max,
                                },
                                setValueAs: (v) => v,
                              })}
                            />
                            <span className="error_message">
                              {errors?.price && `${errors?.price?.message}`}
                            </span>
                          </div>
                        </div>
                        {data?.job_quote["en"] == "Hourly" && (
                          <>
                            <div className="row">
                              <div className="col-sm-6">
                                <div className="form-group">
                                  <label className="form-label">
                                    {" "}
                                    {
                                      JOB_POST_INPUT_LABLE[
                                        selected_languageCode
                                      ].DURATION
                                    }
                                    <span className="text-danger">*</span>
                                  </label>
                                  <div className="position-relative">
                                    <input
                                      type="number"
                                      min="1"
                                      step="0.01"
                                      className={
                                        errors.duration
                                          ? "form-control is-invalid"
                                          : "form-control border-input"
                                      }
                                      placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].DURATION}`}
                                      {...register("duration", {
                                        pattern: {
                                          value: /^\d{1,9}(\.\d{0,2})?$/, // Regex to allow max 9 digits before the decimal and max 2 digits after
                                          message:
                                            JOBCREATE_FORM_CONTENT[
                                              selected_languageCode
                                            ].DECIMAL_ERROR,
                                        },
                                        required:
                                          JOB_POST_INPUT_LABLE[
                                            selected_languageCode
                                          ].DURATION_IS_REQUIRED,

                                        setValueAs: (v) => v,
                                      })}
                                    />
                                    <span className="error_message">
                                      {errors?.duration &&
                                        `${errors?.duration?.message}`}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="col-sm-6">
                                <div className="form-group">
                                  <div class="budget_bx d-block" name="fixed">
                                    {" "}
                                    <label className="form-label">
                                      {
                                        INPUT_EDIT_JOB_POST[
                                          selected_languageCode
                                        ]["Total_price"]
                                      }
                                    </label>
                                    <input
                                      type="number"
                                      min="1"
                                      step="0.01"
                                      disabled
                                      className={
                                        errors.duration
                                          ? "form-control is-invalid"
                                          : "form-control border-input"
                                      }
                                      placeholder={`${INPUT_EDIT_JOB_POST[selected_languageCode]["Total_price"]}`}
                                      value={watch("duration") * watch("price")}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="form-group">
                              <label className="form-label">
                                {" "}
                                {
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .TIME
                                }
                                <span className="text-danger">*</span>
                              </label>

                              <div
                                className={
                                  errors.days || errors.hours || errors.minutes
                                    ? "dateTimeDiv form-control is-invalid p-0"
                                    : "dateTimeDiv"
                                }
                              >
                                <input
                                  {...register("days", {
                                    validate: validateForm,
                                    onChange: (e) => {
                                      const isNumber = (value) =>
                                        !isNaN(Number(value)) &&
                                        value.trim() !== "";
                                     
                                      if (isNumber(e.target.value)) {
                                        setValue("days", e.target.value);
                                      } else {
                                        setValue("days", "");
                                      }
                                    },
                                  })}
                                  type="text"
                                  className="form-control"
                                  placeholder={
                                    JOB_POST_INPUT_SELECT_LABLE[
                                      selected_languageCode
                                    ].DAYS
                                  }
                                />
                                <input
                                  value={time.hours}
                                  {...register("hours", {
                                    validate: validateForm,
                                    onChange: (e) => {
                                      const isNumber = (value) =>
                                        !isNaN(Number(value)) &&
                                        value.trim() !== "";
                                      if (
                                        isNumber(e.target.value) &&
                                        parseInt(e.target.value) <= 23
                                      ) {
                                        setTime({
                                          ...time,
                                          hours: e.target.value,
                                        });
                                        setValue("hours", e.target.value);
                                      }
                                      if (e.target.value == "") {
                                        setTime({
                                          ...time,
                                          hours: e.target.value,
                                        });
                                        setValue("hours", e.target.value);
                                      }
                                    },
                                  })}
                                  type="text"
                                  className="form-control"
                                  placeholder={
                                    JOB_POST_INPUT_SELECT_LABLE[
                                      selected_languageCode
                                    ].HOURS
                                  }
                                />
                                <input
                                  value={time.minutes}
                                  {...register("minutes", {
                                    validate: validateForm,
                                    onChange: (e) => {
                                      const isNumber = (value) =>
                                        !isNaN(Number(value)) &&
                                        value.trim() !== "";
                                     
                                      if (
                                        isNumber(e.target.value) &&
                                        parseInt(e.target.value) <= 59
                                      ) {
                                        setTime({
                                          ...time,
                                          minutes: e.target.value,
                                        });
                                        setValue("minutes", e.target.value);
                                      }
                                      if (e.target.value == "") {
                                        setTime({
                                          ...time,
                                          minutes: e.target.value,
                                        });
                                        setValue("minutes", e.target.value);
                                      }
                                    },
                                  })}
                                  type="text"
                                  className="form-control"
                                  placeholder={
                                    JOB_POST_INPUT_SELECT_LABLE[
                                      selected_languageCode
                                    ].MINUTES
                                  }
                                />
                              </div>
                              <span className="error_message">
                                {(errors.days ||
                                  errors.hours ||
                                  errors.minutes) &&
                                  ERR_MESSAGE[selected_languageCode].ONE_FIELD}
                              </span>
                            </div>
                          </>
                        )}
                        <div className="form-group">
                          <label className="form-label">
                            {" "}
                            {
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .ADD_NOTE
                            }
                            <span className="text-danger">*</span>
                          </label>
                          <div className="position-relative">
                            <textarea
                              value={textarea_desc}
                              className={
                                errors.note
                                  ? "red_borderInput form-control border-input textArea_height"
                                  : "form-control border-input textArea_height"
                              }
                              placeholder={`${JOB_POST_INPUT_LABLE[selected_languageCode].ADD_NOTE}`}
                              {...register("note", {
                                required:
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .NOTE,
                              
                                onChange: (e) => {
                                  const words = e.target.value
                                    .trim()
                                    .split(/\s+/);
                                  if (words.length <= 250) {
                                    settextarea_desc(e.target.value);
                                    setValue("description", e.target.value);
                                  }
                                },
                              })}
                            ></textarea>
                            {
                              JOB_POST_INPUT_LABLE[selected_languageCode][
                                "max 250/"
                              ]
                            }
                            {textarea_desc.trim().split(/\s+/).length}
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
                                    files?.forEach((file) => {
                                      if (!allowedExtensions.exec(file.name)) {
                                        invalidFiles.push(file.name);
                                      } else {
                                        if (
                                          uploadFile?.find(
                                            (it) => it == file.name
                                          )
                                        ) {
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

                                      setuploadFile((pre) => [
                                        ...pre,
                                        ...validfilename,
                                      ]);
                                      const { media } = getValues();

                                      setPreviousFile((pre) => [
                                        ...pre,
                                        ...lastfiles,
                                      ]);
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
                        {data?.nda == "on_service_provider" ? (
                          <div className="col-md-12">
                            <div className="form-group contact_inputBox ">
                              <label className="form-label">
                                {
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .UPLOAD_NDA_FILE
                                }
                              </label>
                              <label
                                htmlFor="nda_file"
                                className="uploadFileBox"
                              >
                                <input
                                  {...register("nda_file", {
                                    required:
                                      type != "edit"
                                        ? JOB_POST_INPUT_LABLE[
                                            selected_languageCode
                                          ].NDA_DOCUMENT
                                        : false,
                                    onChange: (e) => {
                                      const allowedExtensions =
                                        /(\.pdf|\.doc|\.docx|\.xls|\.xlsx)$/i;

                                      let file = e.target.files[0];

                                      if (!allowedExtensions.exec(file.name)) {
                                        setinvalidNDAFileTypeError(
                                          `Unsupported file types! Please upload files with extensions .pdf, .doc, .docx, .xls, .xlsx.\nInvalid file: ${file.name}`
                                        );
                                      } else {
                                        setinvalidNDAFileTypeError("");
                                      }
                                    },
                                  })}
                                  type="file"
                                  id="nda_file"
                                  className="form-control d-none"
                                  accept=" .doc, .docx, .pdf, .xls, .xlsx"
                                />
                                <svg
                                  width="43"
                                  height="42"
                                  viewBox="0 0 43 42"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M0.666992 13.7096H7.33366C9.15702 13.7096 10.9057 12.9853 12.195 11.696C13.4843 10.4067 14.2087 8.658 14.2087 6.83464V0.167969H27.7503C29.4079 0.167969 30.9976 0.826449 32.1697 1.99855C33.3419 3.17065 34.0003 4.76037 34.0003 6.41797V15.3555C30.5952 14.3343 26.9343 14.592 23.7059 16.0802C20.4775 17.5685 17.9038 20.1847 16.4688 23.4371C15.0337 26.6896 14.8361 30.3542 15.913 33.7421C16.99 37.13 19.2673 40.0078 22.317 41.8346H6.91699C5.25939 41.8346 3.66968 41.1762 2.49758 40.0041C1.32547 38.832 0.666992 37.2422 0.666992 35.5846V13.7096Z"
                                    fill="#C7CBD3"
                                  />
                                  <path
                                    d="M12.1251 0.446289C11.9675 0.53739 11.8225 0.648755 11.6938 0.777539L1.27717 11.1942C1.14839 11.3229 1.03702 11.4679 0.945923 11.6255H7.33342C8.60425 11.6255 9.82303 11.1206 10.7216 10.222C11.6203 9.3234 12.1251 8.10462 12.1251 6.83379V0.446289Z"
                                    fill="#C7CBD3"
                                  />
                                  <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M29.834 16.8359C26.5188 16.8359 23.3394 18.1529 20.9951 20.4971C18.6509 22.8413 17.334 26.0207 17.334 29.3359C17.334 32.6511 18.6509 35.8306 20.9951 38.1748C23.3394 40.519 26.5188 41.8359 29.834 41.8359C33.1492 41.8359 36.3286 40.519 38.6728 38.1748C41.017 35.8306 42.334 32.6511 42.334 29.3359C42.334 26.0207 41.017 22.8413 38.6728 20.4971C36.3286 18.1529 33.1492 16.8359 29.834 16.8359ZM24.9965 27.0609C24.6203 27.4357 24.4015 27.9399 24.3846 28.4706C24.3678 29.0013 24.5542 29.5185 24.9058 29.9163C25.2574 30.3142 25.7476 30.5628 26.2764 30.6114C26.8051 30.6599 27.3325 30.5048 27.7507 30.1776V33.5026C27.7507 34.0551 27.9701 34.585 28.3608 34.9757C28.7515 35.3664 29.2814 35.5859 29.834 35.5859C30.3865 35.5859 30.9164 35.3664 31.3071 34.9757C31.6978 34.585 31.9173 34.0551 31.9173 33.5026V30.1776C32.3355 30.5048 32.8628 30.6599 33.3916 30.6114C33.9203 30.5628 34.4106 30.3142 34.7622 29.9163C35.1138 29.5185 35.3002 29.0013 35.2833 28.4706C35.2665 27.9399 35.0476 27.4357 34.6715 27.0609L31.3069 23.6964C30.9162 23.3058 30.3864 23.0864 29.834 23.0864C29.2816 23.0864 28.7517 23.3058 28.3611 23.6964L24.9965 27.0609Z"
                                    fill="#C7CBD3"
                                  />
                                </svg>
                              </label>
                            </div>
                            <span className="error_message">
                              {errors.nda_file && `${errors.nda_file.message}`}
                            </span>
                            <span className="error_message">
                              {invalidNDAFileTypeError &&
                                invalidNDAFileTypeError}
                            </span>
                            {watch("nda_file") ? (
                              <JobMediaDisplay
                                data={[
                                  {
                                    name: watch("nda_file")[0]?.name,
                                    downloadLink:
                                      watch("nda_file")[0]?.downloadLink ?? "",
                                  },
                                ]}
                                removeBtn={false}
                                removeFile={removeFile}
                              />
                            ) : null}
                          </div>
                        ) : (
                          ""
                        )}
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
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .SUBMIT_BID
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
                                        ? MILESTONE_FORM[selected_languageCode]
                                            .DATE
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

                                    <th scope="col">
                                      {
                                        MILESTONE_FORM[selected_languageCode]
                                          .STATUS
                                      }
                                    </th>
                                    <th scope="col">
                                      {
                                        MILESTONE_FORM[selected_languageCode]
                                          .OTHER
                                      }
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {allmilestoneData?.length
                                    ? allmilestoneData?.map((it, i) => {
                                        return (
                                          <tr key={i}>
                                            <td>{it.milestone_name}</td>
                                            <td>
                                              <div className="table_desc">
                                                {it?.description?.slice(0, 25)}
                                                ...
                                              </div>
                                            </td>
                                            <td>
                                              {it?.date
                                                ? moment(
                                                    it.date,
                                                    "YYYY-MM-DD"
                                                  ).format("D MMM YYYY")
                                                : it.duration}
                                            </td>

                                            <td>
                                              {
                                                COMMON_MODAL[
                                                  selected_languageCode
                                                ].AED
                                              }{" "}
                                              {it?.amount ?? ""}
                                            </td>

                                            {it?.duration && (
                                              <td>
                                                {
                                                  COMMON_MODAL[
                                                    selected_languageCode
                                                  ].AED
                                                }{" "}
                                                {it?.duration
                                                  ? it?.amount * it?.duration
                                                  : it?.amount}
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
                                                    setModalShow({
                                                      type: "view",
                                                      status: "view-milestone",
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
                                                <a
                                                  href=""
                                                  className="table_editIcon"
                                                  onClick={(e) => {
                                                    e.preventDefault();
                                                    setModalShow({
                                                      type: "edit",
                                                      status: "edit-milestone",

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
                              setModalShow({
                                type: "add",
                                status: "add-milestone",
                              });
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

                        {data?.nda == "on_service_provider" ? (
                          <div className="col-md-12">
                            <div className="form-group contact_inputBox ">
                              <label className="form-label">
                                {
                                  JOB_POST_INPUT_LABLE[selected_languageCode]
                                    .UPLOAD_NDA_FILE
                                }
                              </label>
                              <label
                                htmlFor="nda_file"
                                className="uploadFileBox"
                              >
                                <input
                                  {...register("nda_file", {
                                    required:
                                      type != "edit"
                                        ? JOB_POST_INPUT_LABLE[
                                            selected_languageCode
                                          ].NDA_DOCUMENT
                                        : false,
                                    onChange: (e) => {
                                      const allowedExtensions =
                                        /(\.pdf|\.doc|\.docx|\.xls|\.xlsx)$/i;

                                      let file = e.target.files?.[0];

                                      if (!allowedExtensions.exec(file.name)) {
                                        setinvalidNDAFileTypeError(
                                          `Unsupported file types! Please upload files with extensions .pdf, .doc, .docx, .xls, .xlsx.\nInvalid file: ${file.name}`
                                        );
                                      } else {
                                        setinvalidNDAFileTypeError("");
                                      }
                                    },
                                  })}
                                  type="file"
                                  id="nda_file"
                                  className="form-control d-none"
                                  accept=" .doc, .docx, .pdf, .xls, .xlsx"
                                />
                                <svg
                                  width="43"
                                  height="42"
                                  viewBox="0 0 43 42"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M0.666992 13.7096H7.33366C9.15702 13.7096 10.9057 12.9853 12.195 11.696C13.4843 10.4067 14.2087 8.658 14.2087 6.83464V0.167969H27.7503C29.4079 0.167969 30.9976 0.826449 32.1697 1.99855C33.3419 3.17065 34.0003 4.76037 34.0003 6.41797V15.3555C30.5952 14.3343 26.9343 14.592 23.7059 16.0802C20.4775 17.5685 17.9038 20.1847 16.4688 23.4371C15.0337 26.6896 14.8361 30.3542 15.913 33.7421C16.99 37.13 19.2673 40.0078 22.317 41.8346H6.91699C5.25939 41.8346 3.66968 41.1762 2.49758 40.0041C1.32547 38.832 0.666992 37.2422 0.666992 35.5846V13.7096Z"
                                    fill="#C7CBD3"
                                  />
                                  <path
                                    d="M12.1251 0.446289C11.9675 0.53739 11.8225 0.648755 11.6938 0.777539L1.27717 11.1942C1.14839 11.3229 1.03702 11.4679 0.945923 11.6255H7.33342C8.60425 11.6255 9.82303 11.1206 10.7216 10.222C11.6203 9.3234 12.1251 8.10462 12.1251 6.83379V0.446289Z"
                                    fill="#C7CBD3"
                                  />
                                  <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M29.834 16.8359C26.5188 16.8359 23.3394 18.1529 20.9951 20.4971C18.6509 22.8413 17.334 26.0207 17.334 29.3359C17.334 32.6511 18.6509 35.8306 20.9951 38.1748C23.3394 40.519 26.5188 41.8359 29.834 41.8359C33.1492 41.8359 36.3286 40.519 38.6728 38.1748C41.017 35.8306 42.334 32.6511 42.334 29.3359C42.334 26.0207 41.017 22.8413 38.6728 20.4971C36.3286 18.1529 33.1492 16.8359 29.834 16.8359ZM24.9965 27.0609C24.6203 27.4357 24.4015 27.9399 24.3846 28.4706C24.3678 29.0013 24.5542 29.5185 24.9058 29.9163C25.2574 30.3142 25.7476 30.5628 26.2764 30.6114C26.8051 30.6599 27.3325 30.5048 27.7507 30.1776V33.5026C27.7507 34.0551 27.9701 34.585 28.3608 34.9757C28.7515 35.3664 29.2814 35.5859 29.834 35.5859C30.3865 35.5859 30.9164 35.3664 31.3071 34.9757C31.6978 34.585 31.9173 34.0551 31.9173 33.5026V30.1776C32.3355 30.5048 32.8628 30.6599 33.3916 30.6114C33.9203 30.5628 34.4106 30.3142 34.7622 29.9163C35.1138 29.5185 35.3002 29.0013 35.2833 28.4706C35.2665 27.9399 35.0476 27.4357 34.6715 27.0609L31.3069 23.6964C30.9162 23.3058 30.3864 23.0864 29.834 23.0864C29.2816 23.0864 28.7517 23.3058 28.3611 23.6964L24.9965 27.0609Z"
                                    fill="#C7CBD3"
                                  />
                                </svg>
                              </label>
                            </div>
                            <span className="error_message">
                              {errors?.nda_file && `${errors?.nda_file?.message}`}
                            </span>
                            <span className="error_message">
                              {invalidNDAFileTypeError &&
                                invalidNDAFileTypeError}
                            </span>
                            {watch("nda_file") ? (
                              <JobMediaDisplay
                                data={[
                                  {
                                    name: watch("nda_file")?.[0]?.name,
                                    downloadLink:
                                      watch("nda_file")[0]?.downloadLink ?? "",
                                  },
                                ]}
                                removeBtn={false}
                                removeFile={removeFile}
                              />
                            ) : null}
                          </div>
                        ) : (
                          ""
                        )}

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
                              JOB_POST_INPUT_LABLE[selected_languageCode]
                                .SUBMIT_BID
                            )}
                          </button>
                        </div>
                      </>
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              ) : (
                ""
              )}
            </div>
          )}
        </Offcanvas.Body>
      </Offcanvas>
      {modalShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={
            modalShow?.status == "accept-task"
              ? "accept_task"
              : modalShow?.status == "reject-task"
              ? "reject_task"
              : modalShow?.status == "request-fund"
              ? "request_fund"
              : modalShow?.md_status == "request-milestone-fund"
              ? "request-milestone-fund"
              : modalShow.status == "additionalTask"
              ? "additionalTask"
              : modalShow.status == "add-milestone"
              ? "add-milestone"
              : modalShow.status == "view-milestone"
              ? "add-milestone"
              : modalShow.status == "edit-milestone"
              ? "add-milestone"
              : modalShow.asg_status == "assign-provider"
              ? "assign-provider"
              : ""
          }
          show={modalShow}
          heading={
            modalShow?.type == "view"
              ? MILESTONE_FORM[selected_languageCode].VIEW_MILESTONE
              : modalShow?.type == "edit"
              ? MILESTONE_FORM[selected_languageCode].EDIT_MILESTONE
              : modalShow?.type == "add"
              ? MILESTONE_FORM[selected_languageCode].CREATE_MILESTONE
              : ""
          }
          apiType="POST"
          api={
            modalShow?.status === "accept-task" ||
            modalShow?.status === "reject-task"
              ? apis.UPDATE_TASK_STATUS
              : modalShow?.status === "request-fund"
              ? apis.REQUEST_TO_FUND_AMOUNT
              : modalShow?.status === "request-milestone-fund"
              ? apis.REQUEST_TO_FUND_AMOUNT
              : modalShow?.status === "additionalTask"
              ? apis.REQUEST_TO_FUND_AMOUNT
              : modalShow?.asg_status === "assign-provider"
              ? apis.ASSING_JOB
              : apis.REJECT_JOB
          }
          data={{
            job_quote,
            job_id,
            selected_languageCode,
            ...modalShow,
          }}
          request={
            modalShow?.status === "accept-task" ||
            modalShow?.status === "reject-task"
              ? requestTask
              : modalShow?.status === "request-fund"
              ? requestFund
              : modalShow?.status === "request-milestone-fund"
              ? requestMilestone
              : modalShow?.status === "additionalTask"
              ? requestAdditionalTask
              : modalShow?.asg_status === "assign-provider"
              ? requestAssingJob
              : ""
          }
        
          loading={
            modalShow?.status === "accept-task" ||
            modalShow?.status === "reject-task"
              ? loadingTask
              : modalShow?.status === "request-fund"
              ? loadingFund
              : modalShow?.md_status === "request-milestone-fund"
              ? loadingMilestone
              : modalShow?.status === "additionalTask"
              ? loadingAdditionalTask
              : modalShow?.asg_status === "assign-provider"
              ? loadingAssingJob
              : ""
          }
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
          onHide={() => setModalShow(false)}
        />
      )}
      {/* </div> */}
    </>
  );
};

export default JobDrawer;
