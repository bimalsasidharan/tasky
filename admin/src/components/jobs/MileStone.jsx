import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import Moment from "moment";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import moment from "moment";
import useRequest from "../../hooks/useRequest";
import Pagination from "../Pagination/Pagination";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import Table from "../Table/Table";
import { SearchInput, SearchSubmitButton } from "../Form/Form";
import { addOneToDate, formatTimeAgo } from "../../util/fn";
import { API } from "../../constant/api";
import { MdOutlineImageNotSupported } from "react-icons/md";

const apiName = "admin";
const titleSingular = "Company";
const titlePlural = "Categories";

// const OBJ_TABLE = {
//   "Task": "milestone_name",

//   Price: "amount",
//   // "Posted On": "posted_on",
//   Note: "description",

//   Status: "status",
// };
const OBJ_TABLE = {
  "Title": "name",       // milestone_name or task_title
  "Price": "amount",     // amount or task_budget
  "Note": "description", 
  "Status": "status",
  "Type": "type",        // distinguish milestone vs task
};

const MileStone = ({ jobId, type = null }) => {
  const searchQueryHandler = (
    page,
    per_page,
    sortBy,
    order,
    search,
  
    job_no = "",
    date = "",
    customer = "",
    price = "",
    service_provider = "",
    subcategory = "",
    job_quote = "",
    category = "",
    dateFrom = "",
    dateTo
  ) => {
    if (sortBy.length > 0) {
      if (sortBy == "created on") {
        sortBy = "createdAt";
      } else if (sortBy === "phonenumber") {
        sortBy = "contact";
      } else if (sortBy === "status") {
        sortBy = "isActive";
      } else if (sortBy === "category name") {
        sortBy = "content.name";
      }
    } else {
      sortBy = "createdAt";
    }
    order = order.length > 0 ? order : "desc";

    dateFrom = dateFrom ? dateFrom : "";

    dateTo = dateTo ? dateTo : "";


    if (price) {
      price = JSON.parse(price);
    }

    let startprice = price.start_price ?? "";
    let end_price = price.end_price ?? "";

    return `${apiName}/job-bid/get-milestone-task/${type}?job_id=${jobId}&limit=${per_page}&page=${page}&language=en&category_id=${category}&subcategory_id=${subcategory}&date=${date}&dateFrom=${dateFrom}&dateTo=${dateTo}&start_price=${startprice}&end_price=${end_price}&sort_type=newest&customer=${customer}&service_provider=${service_provider}&bid_type=${type}&price_type=${job_quote}&job_no=${job_no}`;
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    resetField,
    getValues,
    clearErrors,
    setError,
  } = useForm();

  const MySwal = withReactContent(Swal);

  const { records_per_page } = useSelector((state) => state.setting);
  const { roleId, permission } = useSelector((state) => state.auth);

  const [dataList, setDataList] = useState([]);
  const [page, setPage] = useState(1);
  const [totalDocuments, setTotalDocuments] = useState(10);
  const [perPage, setPerPage] = useState(records_per_page ?? 10);
  const [search, setSearch] = useState("");
  const [currentSort, setCurrentSort] = useState({
    sortBy: "createdAt",
    order: "desc",
  });

  const { request, response } = useRequest();
  const { request: requestChangeStatus, response: responseChangeStatus } =
    useRequest();
  const { request: requestSendCreds, response: responseSendCreds } =
    useRequest();
  const { request: requestDelete, response: responseDelete } = useRequest();
  const {
    request: requestcategory,
    response: responsecategory,
    clear: clearCategory,
  } = useRequest();
  const {
    request: requestsubcategory,
    response: responsesubcategory,
    clear: clearsubCategory,
  } = useRequest();
  const [category, setCategory] = useState([]);
  const [subcategory, setSubCategory] = useState([]);
  useEffect(() => {
    requestcategory("GET", `jobs/category?language=${"en"}`);
    requestsubcategory("GET", `admin/subcategory-for-admin?language=${"en"}`);
  }, []);

  useEffect(() => {
    if (records_per_page > 0) {
      
    }
    document.title = `${titlePlural} - Tasky`;
  }, []);

  useEffect(() => {
    if (responsecategory) {
      if (responsecategory.status == true) {
        setCategory(responsecategory.data);
      }
      clearCategory();
    }
    if (responsesubcategory) {
      if (responsesubcategory.status == true) {
        setSubCategory(responsesubcategory.data);
      }
      clearsubCategory();
    }
  }, [responsecategory, responsesubcategory]);

  useEffect(() => {
    if (response) {

      const newData = response.data.map((m) => {
        if (m.milestone_name) {
          // normalize milestone
          return {
            _id: m._id,
            name: m.milestone_name,
            amount: m.amount,
            duration: m.time,
            description: m.description,
            status: m.status,
            type: "milestone",
          };
        } else if (m.task_title) {
          // normalize add_more_task
          return {
            _id: m._id,
            name: m.task_title,
            amount: m.task_budget,
            duration: m.task_time,
            description: m.description,
            status: m?.payment_paid !== undefined && m?.payment_paid !== null
          ? m.payment_paid
          : m?.request_for_fund
          ? "requested"
          : "pending",
            type: "task",
          };
        }else if(m.one_title){
          return {
            _id: m._id,
            name: m.one_title,
            amount: m.task_budget,
            duration: m.task_time,
            description: m.description,
            // status: m.payment_release_status,
            status: m.payment_release_status ?? "pending",
            type: "one time",
          };
        }
        return null;
      }).filter(Boolean);

      
      setDataList(newData);
      setTotalDocuments((prev) => response.totalCount ?? prev);
    }
  }, [response]);

  useEffect(() => {
    if (responseSendCreds) {
      toast.success(responseSendCreds.message);
    }
  }, [responseSendCreds]);

  useEffect(() => {
    if (responseChangeStatus) {
      const { id, status } = responseChangeStatus;
      const newDataList = [...dataList];
      const indexToChange = newDataList.findIndex((list) => list._id == id);

      newDataList[indexToChange].isActive = status;
      toast.success(responseChangeStatus.message);
      setDataList(newDataList);
    }
  }, [responseChangeStatus]);

  useEffect(() => {
    if (responseDelete) {
      const { id } = responseDelete;
      let newDataList = [...dataList];
      newDataList = newDataList.filter((list) => list._id != id);
      setDataList(newDataList);
      toast.success(responseDelete.message);
      setTotalDocuments(newDataList?.length);
    }
  }, [responseDelete]);

  const fetchMoreData = ({ selected }) => {

    setDataList([]);
    const { isActive, firstName, lastName, contact, email, dateFrom, dateTo } =
      getValues();

    setPage(selected + 1);
    request(
      "GET",
      searchQueryHandler(
        selected + 1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        search,
        search.job_no,
        search.date,
        search.customer,
        search.price,
        search.service_provider,
        search.subcategory,
        search.job_quote,
        search.category,
        search.dateFrom,
        search.dateTo,
        jobId
      )
    );
  };



  useEffect(() => {
    if (records_per_page > 0) {
      if (perPage > 0 && jobId != "undefined") {
        request(
          "GET",
          searchQueryHandler(
            1,
            perPage,
            currentSort.sortBy,
            currentSort.order,
            search,
            search.job_no,
            search.date,
            search.customer,
            search.price,
            search.service_provider,
            search.subcategory,
            search.job_quote,
            search.category,
            search.dateFrom,
            search.dateTo,
            jobId
          )
        );
      }
      setPage(1);
    }
  }, [search, currentSort]);

  const perPageChangeHandler = (event) => {
    const { isActive, firstName, lastName, contact, email, dateFrom, dateTo } =
      getValues();

    request(
      "GET",
      searchQueryHandler(
        1,
        event.target.value,
        currentSort.sortBy,
        currentSort.order,
        search,
        search.job_no,
        search.date,
        search.customer,
        search.price,
        search.service_provider,
        search.subcategory,
        search.job_quote,
        search.category,
        search.dateFrom,
        search.dateTo,
        jobId
      )
    );
    setPage(1);

    setPerPage(event.target.value);
  };


  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="row">
            <div className="col-12">
              <div className="card card-custom card-stretch card-shadowless">
                
                <div className="dataTables_wrapper ">
                  <Table
                    currentSort={currentSort}
                    mainData={dataList || []}
                    tableHeading={Object.keys(OBJ_TABLE)}
                    tableData={Object.values(OBJ_TABLE)}
                    renderAs={{
                      categoryimage: (value, id, data) => {
                        return data.image ? (
                          <img
                            src={`${API.PORT}/${data.image}`}
                            alt=""
                            data-fancybox
                            style={{ cursor: "pointer" }}
                          />
                        ) : (
                          <MdOutlineImageNotSupported />
                        );
                      },
                    }}
                    showKebabMenu={false}
                    onlyDate={{
                      createdAt: "date",
                      startDate: "dateTime",
                      endDate: "dateTime",
                    }}
                  />

                  {perPage !== 0 && (
                    <Pagination
                      page={page}
                      totalDocuments={totalDocuments}
                      getNewData={fetchMoreData}
                      perPage={perPage}
                      defaultPerPage={records_per_page}
                      perPageChangeHandler={perPageChangeHandler}
                      currentDocLength={dataList?.length}
                    />
                  )}
                </div>
                {/* </div> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MileStone;

