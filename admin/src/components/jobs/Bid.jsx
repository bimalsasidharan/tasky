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

let pricefilter = [
  {
    lable: "Select Price",
    start_price: "",
    end_price: "",
  },
  {
    lable: "0-5k",
    start_price: 0,
    end_price: 5000,
  },
  ,
  {
    lable: "5-10k",
    start_price: 5000,
    end_price: 10000,
  },
  ,
  {
    lable: "10k-15k",
    start_price: 10000,
    end_price: 15000,
  },
  {
    lable: "15k above",
    start_price: 15000,
    end_price: 10000000,
  },
];

const OBJ_TABLE = {
  "Service Provider": "service_provider",

  Price: "price",
  "Posted On": "posted_on",
  Note: "note",

  Status: "status",
};

const Bids = ({ jobId, type = null }) => {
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

    return `${apiName}/job-bid/get-bids?job_id=${jobId}&limit=${per_page}&page=${page}&language=en&category_id=${category}&subcategory_id=${subcategory}&date=${date}&dateFrom=${dateFrom}&dateTo=${dateTo}&start_price=${startprice}&end_price=${end_price}&sort_type=newest&customer=${customer}&service_provider=${service_provider}&price_type=${job_quote}&job_no=${job_no}`;
  };
console.log(type,"typetypetypetypetype")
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
      const newdata = response?.data.map((it) => {
        let post_date = it?.createdAt;

        return {
          _id: it?._id,

          service_provider: it?.provider_id?.fullName,

          price: it?.price,
          note: it?.note,
          status: it?.status ?? "pending",
          job_quote: it?.job_quote ? it?.job_quote["en"] : "",

          posted_on: moment(post_date).format("MM/DD/YYYY"),
        };
      });
      setDataList(newdata);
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

  const onSearchHandler = async (data) => {
    let {
      isActive,
      firstName,
      lastName,
      contact,
      email,
      job_no,
      dateFrom,
      dateTo,
      date,
      customer,
      price,
      service_provider,
      subcategory,
      job_quote,
      category,
    } = await getValues();
    const updatedSearch = {};
    if (customer) updatedSearch.customer = customer;
    if (service_provider) updatedSearch.service_provider = service_provider;
    if (dateFrom) updatedSearch.dateFrom = dateFrom;
    if (dateTo) updatedSearch.dateTo = dateTo;
    if (job_no) updatedSearch.job_no = job_no;
    if (date) updatedSearch.date = date;
    if (price) updatedSearch.price = price;
    if (subcategory) updatedSearch.subcategory = subcategory;
    if (job_quote) updatedSearch.job_quote = job_quote;
    if (category) updatedSearch.category = category;

    setSearch(updatedSearch);

    if (dateFrom && dateTo) {
      if (Moment(dateFrom).isAfter(dateTo)) {
        setError("dateTo", {
          type: "manual",
        });
        return;
      }
    }
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("job_no");
    resetField("dateFrom");
    resetField("dateTo");
    resetField("date");
    resetField("customer");
    resetField("price");
    resetField("service_provider");
    resetField("subcategory");
    resetField("job_quote");
    resetField("category");
   
    resetField("name");
    setSearch("");
    setPage(1);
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

  const sortingHandler = (sortBy) => {
    const {
      isActive,
      customer,
      service_provider,
      firstName,
      lastName,
      contact,
      email,
      dateFrom,
      dateTo,
    } = getValues();

    if (currentSort.sortBy == sortBy) {
      const newOrder = currentSort.order === "asc" ? "desc" : "asc";
      request(
        "GET",
        searchQueryHandler(
          page,
          perPage,
          sortBy,
          newOrder,
          search,
          isActive,
          firstName,
          lastName,
          contact,
          email,
          dateFrom,
          dateTo,
          jobId
        )
      );
      setCurrentSort({ sortBy, order: newOrder });
    } else {
      request(
        "GET",
        searchQueryHandler(
          page,
          perPage,
          sortBy,
          "desc",
          search,
          isActive,
          firstName,
          lastName,
          contact,
          email,
          dateFrom,
          dateTo,
          jobId
        )
      );
      setCurrentSort({ sortBy, order: "desc" });
    }
  };

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: "You want to delete this category?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `${apiName}/category`, { id });
      } else if (result.isDismissed) {
      }
    });
  };

  const changeStatusHandler = (id) => {
    const data = dataList?.find((list) => list._id == id);
    const status = !data.isActive;

    MySwal.fire({
      title: "Are you sure?",
      text: "Want to change this status?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, change it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestChangeStatus("PUT", `${apiName}/category/status`, {
          id,
          status,
        });
      } else if (result.isDismissed) {
      }
    });
  };
  const sendCredentials = (id) => {
    requestSendCreds("POST", `${apiName}/send-credentials`, { id });
  };

  const InputFields = [
    {
      label: "Customer",
      name: "customer",
      required: false,
    },

    {
      label: "Service Provider",
      name: "service_provider",
      required: false,
    },
    {
      label: "Category",
      name: "category",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>Select Category</option>,
        ...category?.map((it) => {
          return <option value={it?._id}>{it?.contents[0]?.name}</option>;
        }),
      ],
    },
    {
      label: "Sub-Category",
      name: "subcategory",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>Select SubCategory</option>,
        ...subcategory?.map((it) => {
          return <option value={it?._id}>{it?.contents[0]?.name}</option>;
        }),
      ],
    },
    {
      label: "Job Quote",
      name: "job_quote",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>Select Job Quote</option>,
        <option value={"Hourly"}>Hourly</option>,
        <option value={"Fixed"}>Fixed</option>,
      ],
    },
    {
      label: "Price",
      name: "price",
      required: false,
      isSelectInput: true,
      children: pricefilter.map((it) => {
        return (
          <option
            value={JSON.stringify({
              start_price: it?.start_price,
              end_price: it.end_price,
            })}
          >
            {it?.lable}
          </option>
        );
      }),
    },
    {
      label: "Date of posting",
      name: "date",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>Select Date of posting</option>,
        <option value={"last24hours"}>Last 24 hours</option>,
        <option value={"last3days"}>Last 3 days</option>,
        <option value={"last7days"}>Last 7 days </option>,
      ],
    },
    {
      label: "Job Number",
      name: "job_no",
      required: false,
    },
    {
      label: "Date From",
      name: "dateFrom",
      isDate: true,
      clearErrors,
    },
    {
      label: "Date To",
      name: "dateTo",
      isDate: true,
      clearErrors,
      otherRegisterFields: {
        manual: true,
        feedback: "'To Date' cannot be smaller than 'From Date'",
      },
    },
   
  ];

  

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

export default Bids;
