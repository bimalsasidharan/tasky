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
const titlePlural = "Jobs";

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
  Customer: "customer",
  "Service Provider": "service_provider",
  Category: "cate",
  "Sub Category": "sub_category",
  "Job Number": "job_no",
  "Job Name": "job_name",
  Price: "price",
  "Posted On": "posted_on",
  "Total Bids": "total_bid",
  Status: "job_status",
};

const searchQueryHandler = (
  page,
  per_page,
  sortBy,
  order,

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
    if (sortBy == "Customer") {
      sortBy = "customer";
    } else if (sortBy === "Service Provider") {
      sortBy = "service_provider";
    } else if (sortBy === "Category") {
      sortBy = "category_name";
    } else if (sortBy === "Sub Category") {
      sortBy = "sub_category";
    } else if (sortBy === "Job Number") {
      sortBy = "job_id";
    } else if (sortBy === "Job Name") {
      sortBy = "title";
    } else if (sortBy === "Price") {
      sortBy = "budget";
    } else if (sortBy === "Total Bids") {
      sortBy = "total_bid_receive";
    } else if (sortBy === "Posted On") {
      sortBy = "createdAt";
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

  return `${apiName}/jobs/get-jobs?sortBy=${sortBy}&order=${order}&limit=${per_page}&page=${page}&language=en&category_id=${category}&subcategory_id=${subcategory}&date=${date}&dateFrom=${dateFrom}&dateTo=${dateTo}&start_price=${startprice}&end_price=${end_price}&sort_type=newest&customer=${customer}&service_provider=${service_provider}&price_type=${job_quote}&job_no=${encodeURIComponent(
    job_no
  )}`;
};

const exportQueryHandler = (
  sortBy,
  order,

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
    if (sortBy == "Customer") {
      sortBy = "customer";
    } else if (sortBy === "Service Provider") {
      sortBy = "service_provider";
    } else if (sortBy === "Category") {
      sortBy = "category_name";
    } else if (sortBy === "Sub Category") {
      sortBy = "sub_category";
    } else if (sortBy === "Job Number") {
      sortBy = "job_id";
    } else if (sortBy === "Job Name") {
      sortBy = "title";
    } else if (sortBy === "Price") {
      sortBy = "budget";
    } else if (sortBy === "Total Bids") {
      sortBy = "total_bid_receive";
    } else if (sortBy === "Posted On") {
      sortBy = "createdAt";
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

  let startprice = price?.start_price ?? "";
  let end_price = price?.end_price ?? "";
  return `${apiName}/all/jobs/export?&sortBy=${sortBy}&order=${order}&language=en&category_id=${category}&subcategory_id=${subcategory}&date=${date}&dateFrom=${dateFrom}&dateTo=${dateTo}&start_price=${startprice}&end_price=${end_price}&sort_type=newest&customer=${customer}&service_provider=${service_provider}&price_type=${job_quote}&job_no=${encodeURIComponent(
    job_no
  )}`;
};

const Jobs = () => {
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
  }, []);

  const fetch_subcategory = (category_id) => {
    requestsubcategory(
      "GET",
      `jobs/sub-category?language=en&category_id=${category_id}`
    );
  };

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
          name: it?.content?.length ? it?.content[0]?.name : "Other",
          image: it?.image,
          job_status: it?.job_status,
          total_bid: it?.total_bid_receive,
          customer: it?.user[0].fullName,
          service_provider: it?.provider[0]?.fullName,
          sub_category: it?.content?.length && it?.content[0].name,
          job_no: it?.job_id,
          price: it?.budget,
          job_quote: it?.job_quote ? it?.job_quote["en"] : "",
          cate: it?.categoryContent?.length && it?.categoryContent[0].name,
          job_name: it?.title,
          posted_on:
            moment(post_date).format("MM/DD/YYYY") +
            "/" +
            formatTimeAgo(it?.createdAt, "en"),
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

        search.job_no,
        search.date,
        search.customer,
        search.price,
        search.service_provider,
        search.subcategory,
        search.job_quote,
        search.category,
        search.dateFrom,
        search.dateTo
      )
    );
  };

  const onSearchHandler = async (data) => {
    let {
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
      if (perPage > 0) {
        request(
          "GET",
          searchQueryHandler(
            1,
            perPage,
            currentSort.sortBy,
            currentSort.order,

            search.job_no,
            search.date,
            search.customer,
            search.price,
            search.service_provider,
            search.subcategory,
            search.job_quote,
            search.category,
            search.dateFrom,
            search.dateTo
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

        search.job_no,
        search.date,
        search.customer,
        search.price,
        search.service_provider,
        search.subcategory,
        search.job_quote,
        search.category,
        search.dateFrom,
        search.dateTo
      )
    );
    setPage(1);

    setPerPage(event.target.value);
  };

  const sortingHandler = (sortBy) => {
    const {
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
          search.job_no,
          search.date,
          search.customer,
          search.price,
          search.service_provider,
          search.subcategory,
          search.job_quote,
          search.category,
          search.dateFrom,
          search.dateTo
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
          search.job_no,
          search.date,
          search.customer,
          search.price,
          search.service_provider,
          search.subcategory,
          search.job_quote,
          search.category,
          search.dateFrom,
          search.dateTo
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
      extras: {
        onChange: (e) => {
          fetch_subcategory(e.target.value);
        },
      },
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
        <option value={""}>Select Date Of Posting</option>,
        <option value={"last24hours"}>Last 24 Hours</option>,
        <option value={"last3days"}>Last 3 Days</option>,
        <option value={"last7days"}>Last 7 Days </option>,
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
      <Breadcrumb
        title={titlePlural}
        links={[{ to: "/", name: "Dashboard" }]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="row">
            <div className="col-12">
              <div className="card card-custom card-stretch card-shadowless">
                <div className="card-header">
                  <div className="card-title"></div>
                  <div className="card-toolbar">
                    <a
                      /*href="#!"*/
                      className="btn btn-primary dropdown-toggle mr-2"
                      data-toggle="collapse"
                      data-target="#collapseOne6"
                    >
                      Search
                    </a>

                    <a
                      href={`${API.PORT}/${exportQueryHandler(
                        currentSort.sortBy,
                        currentSort.order,
                        search.job_no,
                        search.date,
                        search.customer,
                        search.price,
                        search.service_provider,
                        search.subcategory,
                        search.job_quote,
                        search.category,
                        search.dateFrom,
                        search.dateTo
                      )}`}
                      target="_blank"
                      className="btn btn-primary mr-2"
                    >
                      Export
                    </a>

                    {/* {((roleId === 2 && !!permission["2_2"]) || roleId == 1) && (
                      <a href="#" className="btn btn-primary">
                        Export
                      </a>
                    )} */}
                  </div>
                </div>
                <div className="card-body">
                  <div
                    className="accordion accordion-solid accordion-toggle-plus"
                    id="accordionExample6"
                  >
                    <div
                      id="collapseOne6"
                      className="collapse"
                      data-parent="#accordionExample6"
                    >
                      <div>
                        <form
                          onSubmit={handleSubmit(onSearchHandler)}
                          className="kt-form kt-form--fit mb-0"
                        >
                          <div className="row mb-6">
                            {category.length &&
                              InputFields.map((inputMain, index) => (
                                <SearchInput
                                  key={index}
                                  {...inputMain}
                                  errors={errors}
                                  register={register}
                                />
                              ))}
                          </div>

                          <SearchSubmitButton
                            handleSubmit={handleSubmit}
                            onSearchHandler={onSearchHandler}
                            onResetHandler={onResetHandler}
                          />
                        </form>
                        <hr />
                      </div>
                    </div>
                  </div>
                  <div className="dataTables_wrapper ">
                    <Table
                      currentSort={currentSort}
                      sortingHandler={sortingHandler}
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
                      links={[
                        {
                          isLink: true,
                          to: "/job/info",
                          name: "View",
                          key: "12_3",
                        },
                      ]}
                      onlyDate={{
                        createdAt: "date",
                        startDate: "dateTime",
                        endDate: "dateTime",
                      }}
                      datamessage={"Jobs not available"}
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Jobs;
