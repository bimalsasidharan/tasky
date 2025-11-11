"use client";
import React, { useEffect, useMemo, useState } from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import {
  JOB_CONTENT,
  MY_PROFILE_CONTENT,
  JOB_DETAILS_CONTENT,
  JOB_FILTER,
  COMMON_MODAL,
  JOB_POST_INPUT_LABLE,
} from "@/utils/constant";
import { useSelector } from "react-redux";
import { DecodeToken, formatTimeAgo } from "@/utils/helper";
import Cookies from "js-cookie";
import Footer from "../Footer";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import JobFilter from "../jobpost/JobFilter";
import Loader from "../Loader";
import NoRecordFound from "../NoRecordFound";
import JobDrawer from "../jobpost//JobDrawer";
import { redirect, usePathname } from "next/navigation";
import JobMediaDisplay from "../jobpost//JobMediaDisplay";
import CommanModal from "../Modals/CommanModal";
import { set } from "react-hook-form";
import toast from "react-hot-toast";
import MessageIcon from "../homepage/MessageIcon";
import { selectClasses } from "@mui/material";
import JobinProcessCards from "../jobpost//jobCards/JobinProcessCards";
import JobinProcessCardsProvider from "../jobpost//jobCards/JobinProcessCardsProvider";
import JobSearchInput from "../jobpost//JobSearchInput";
import useDebounce from "@/hooks/useDebounce";
import DashboardJobCard from "./DashboardJobCard";
const DashboardJobs = () => {
  const pathname = usePathname();
  const [modalShow, setModalShow] = useState(false);
  const [drawerShow, setdrawerShow] = useState(false);
  const {
    request: requestbid,
    response: responsebid,
    loading: loadingbid,
  } = useRequest();
  const token = Cookies.get("token");
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  let role = DecodeToken(token)?.role;
  const [show, setShow] = useState(null);
  const [type, setType] = useState("");
  const [job_id, setJob_id] = useState("");
  const [filter, setFilter] = useState({
    date: null,
    category_id: "",
    subcategory_id: "",
    expierence_type: "",
    type: "Hourly",
    sort_type: "newest",
  });
  const [data, setData] = useState([]);
  const [totalCount, setTotalcount] = useState(0);
  const [start_price, setStart_price] = useState(null);
  const [search, setsearch] = useState(null);
  const [end_price, setEnd_price] = useState(null);
  let itemPerpage = 8;
  const [currentPage, setCurrentPage] = useState(1);
  const { request, response, loading, clear } = useRequest();
  const {
    request: requestaccept,
    response: responseaccept,
    loading: loadingaccept,
  } = useRequest();
  const {
    request: requestreject,
    response: responsereject,
    loading: loadingreject,
  } = useRequest();
  const debouncedSearchTerm = useDebounce(search, 500);
  useEffect(() => {
    if (selected_languageCode) {
    
      request(
        "GET",
        `${
          apis.GET_JOB_FOR_PROVIDER
        }?limit=${itemPerpage}&page=${currentPage}&language=${selected_languageCode}&category_id=${
          filter.category_id
        }&subcategory_id=${filter.subcategory_id}&date=${
          filter.date
        }&start_price=${start_price}&end_price=${end_price}&price_type=${
          filter.type
        }&expierence_type=${filter.expierence_type}&sort_type=${
          filter.sort_type
        }&job_type=new_job&search=${debouncedSearchTerm ?? ""}`
      );
    }
  }, [
    filter.category_id,
    filter.subcategory_id,
    filter.date,
    start_price,
    filter.type,
    filter.sort_type,
    filter.expierence_type,
    debouncedSearchTerm,
  ]);

  const clearfilter = () => {
    if (
      filter.date ||
      filter.category_id ||
      filter.subcategory_id ||
      filter.expierence_type ||
      (end_price != undefined &&
        start_price != undefined &&
        end_price != null &&
        start_price != null &&
        start_price != "" &&
        end_price != "")
    ) {
      setFilter({
        date: "",
        category_id: "",
        subcategory_id: "",
        expierence_type: "",
        type: filter.type,
        sort_type: "newest",
      });
      setData([]);
      setEnd_price("");
      setStart_price("");
      setsearch("");
    }
  };

  useMemo(() => {
    if (selected_languageCode) {
      if (data.length) {

        setCurrentPage(1);
        setFilter({
          date: "",
          category_id: "",
          subcategory_id: "",
          start_price: "",
          end_price: "",
          expierence_type: "",
          type: filter.type,
          sort_type: filter.sort_type,
        });
        request(
          "GET",
          `${
            apis.GET_JOB_FOR_PROVIDER
          }?limit=${itemPerpage}&page=${1}&language=${selected_languageCode}&category_id=${
            filter.category_id
          }&subcategory_id=${filter.subcategory_id}&date=${
            filter.date
          }&start_price=${start_price}&end_price=${end_price}&price_type=${
            filter.type
          }&expierence_type=${filter.expierence_type}&sort_type=${
            filter.sort_type
          }&job_type=new_job&search=${search}`
        );
      } else {
        setData([]);
      }
    }
  }, [selected_languageCode]);

  useMemo(() => {
    if (response) {
      if (response.status == true) {
        clear();
        setTotalcount(response?.totalCount);
        setData((pre) => [...pre, ...response.data]);
      } else {
        clear();
      }
    }
  }, [response]);
  useEffect(() => {
    if (debouncedSearchTerm || debouncedSearchTerm == "") {
      setData([]);
    }
  }, [debouncedSearchTerm]);

  const filterHandleChange = (name, value) => {
    setFilter({ ...filter, [name]: value });
    if (name == "category_id") {
      setFilter({
        ...filter,
        [name]: value,
        subcategory_id: "",
      });
    }
    if (name != "type") {
      setData([]);
    }
    if (name == "type") {
      setCurrentPage(1);
    }
  };

  const anotherFilterValueclear = (name, value) => {
    setFilter({ ...filter, [name]: value });
  };

  const filterPriceHandleChange = (start_price, end_price) => {
    setStart_price(start_price);
    setEnd_price(end_price);

    setData([]);
  };

  const handleSearch = (e) => {
    setsearch(e.target.value);

  };

  const debounce = (e, delay) => {
    let timeout = null;
    if (timeout) clearTimeout(timeout);

    timeout = setTimeout(() => {
      setData([]);
      request(
        "GET",
        `${apis.GET_JOB_FOR_PROVIDER}?limit=${itemPerpage}&page=${currentPage}&language=${selected_languageCode}&category_id=${filter.category_id}&subcategory_id=${filter.subcategory_id}&date=${filter.date}&start_price=${start_price}&end_price=${end_price}&price_type=${filter.type}&sort_type=${filter.sort_type}&job_type=new_job&search=${e.target.value}`
      );
    }, delay);
  };

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    request(
      "GET",
      `${apis.GET_JOB_FOR_PROVIDER}?limit=${itemPerpage}&page=${nextPage}&language=${selected_languageCode}&category_id=${filter.category_id}&subcategory_id=${filter.subcategory_id}&date=${filter.date}&start_price=${start_price}&end_price=${end_price}&price_type=${filter.type}&sort_type=${filter.sort_type}&job_type=new_job&search=${search}`
    );
  };

  useEffect(() => {
    if (responsereject) {
      if (responsereject.status) {
        setModalShow(false);
        let filtedata = data.filter((it) => {
          if (it._id?.toString() != responsereject?.id.toString()) {
            return it;
          }
        });
        setData(filtedata);
        setTotalcount(totalCount - 1);
      }
    }
  }, [responsereject]);

  useEffect(() => {
    if (responsebid) {
      if (responsebid.status == true) {
        toast.success(responsebid.message);

        setdrawerShow(false);
        if (responsebid.type != "edit") {
          let filtedata = data.filter((it) => {
            if (it._id != responsebid.id) {
              return it;
            }
          });
          setData(filtedata);
          setTotalcount(totalCount - 1);
        }
      } else {
        toast.error(responsebid.message);
      }
    }
  }, [responsebid]);

  return (
    <>
      <MessageIcon />
      {loading && <Loader />}

      <div className="">
        <div className="searchJoFilterBox">
         
        </div>
        <div className="jobs_filter_details">
          <div className="row g-3">
            <JobFilter
              filterPriceHandleChange={filterPriceHandleChange}
              request={request}
              filterHandleChange={filterHandleChange}
              selected_languageCode={selected_languageCode}
              clearfilter={clearfilter}
              filterValue={filter}
              anotherFilterValueclear={anotherFilterValueclear}
            />
            <div className="col-xl-8">
              <div className="newJob_card newJob_card_block ">
                {data.length ? (
                  <DashboardJobCard
                    data={data}
                    selected_languageCode={selected_languageCode}
                  />
                ) : (
                  <NoRecordFound />
                )}
              </div>
            </div>
          </div>
       
          <div className="jobs_whiteBox"></div>
        </div>
      </div>

      {modalShow && (
        <CommanModal
          type={"reject-job"}
          show={modalShow}
          request={requestreject}
          apiType="POST"
          api={apis.REJECT_JOB}
          data={modalShow}
          loading={loadingreject}
       
          onHide={() => setModalShow(false)}
        />
      )}
      {drawerShow && (
        <JobDrawer
          selected_languageCode={selected_languageCode}
          job_id={job_id}
          blankJob_id={() => {
            setJob_id("");
          }}
          type={type}
          requestbid={requestbid}
          loading={loadingbid}
          drawerShow={drawerShow}
          handleClose={() => {
            setdrawerShow(false);
          }}
        />
      )}
    </>
  );
};

export default DashboardJobs;
