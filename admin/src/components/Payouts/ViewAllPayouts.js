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
const titlePlural = "Payouts";

const OBJ_TABLE = {
  "Host name": "host_name",
  "Invoice number": "in_voice_id",
  "Number of total orders": "total_orders",
  "Amount of total orders": "total_amount",
  "Payout date": "payout_date",
  "payout form date": "payout_from",
  "payout end date": "payout_to",
  status: "account_status",
};

const searchQueryHandler = (
  page,
  per_page,
  sortBy,
  order,

  in_voice_id = "",

  total_orders = "",
  total_amount = "",
  payout_to = "",
  payout_from = "",
  status = "",
  host_name = "",
  dateFrom = "",
  dateTo,
  payout_date
) => {
  if (sortBy.length > 0) {
    if (sortBy == "Payout date") {
      sortBy = "createdAt";
    } else if (sortBy === "Host name") {
      sortBy = "host_name";
    } else if (sortBy === "Invoice number") {
      sortBy = "in_voice_id";
    } else if (sortBy === "Number of total orders") {
      sortBy = "total_orders";
    } else if (sortBy === "Amount of total orders") {
      sortBy = "total_amount";
    } else if (sortBy === "payout form date") {
      sortBy = "payout_from";
    } else if (sortBy === "payout end date") {
      sortBy = "payout_to";
    } else if (sortBy === "status") {
      sortBy = "status";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "";

  dateTo = dateTo ? dateTo : "";

  return `${apiName}/all-payouts?limit=${per_page}&page=${page}&language=en&total_amount=${total_amount}&payout_to=${payout_to}&payout_from=${payout_from}&status=${status}&host_name=${host_name}&total_orders=${total_orders}&in_voice_id=${in_voice_id}&sortBy=${sortBy}&order=${order}&payout_date=${
    payout_date ?? ""
  }`;
};

const exportQueryHandler = (
  page,
  per_page,
  sortBy,
  order,

  in_voice_id = "",

  total_orders = "",
  total_amount = "",
  payout_to = "",
  payout_from = "",
  status = "",
  host_name = "",
  dateFrom = "",
  dateTo,
  payout_date
) => {
  if (sortBy.length > 0) {
    if (sortBy == "Payout date") {
      sortBy = "createdAt";
    } else if (sortBy === "Host name") {
      sortBy = "host_name";
    } else if (sortBy === "Invoice number") {
      sortBy = "in_voice_id";
    } else if (sortBy === "Number of total orders") {
      sortBy = "total_orders";
    } else if (sortBy === "Amount of total orders") {
      sortBy = "total_amount";
    } else if (sortBy === "payout form date") {
      sortBy = "payout_from";
    } else if (sortBy === "payout end date") {
      sortBy = "payout_to";
    } else if (sortBy === "status") {
      sortBy = "status";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "";

  dateTo = dateTo ? dateTo : "";

  return `${apiName}/export/all-payout?limit=${per_page}&page=${page}&language=en&total_amount=${total_amount}&payout_to=${payout_to}&payout_from=${payout_from}&status=${status}&host_name=${host_name}&total_orders=${total_orders}&in_voice_id=${in_voice_id}&sortBy=${sortBy}&order=${order}&payout_date=${
    payout_date ?? ""
  }`;
};

const ViewAllPayouts = () => {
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
  const { request: requestGenrate_payout, response: responseGenrate_payout } =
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
          host_name: it?.host_name,
          in_voice_id: it?.in_voice_id,
          total_orders: it?.total_orders,
          total_amount: it?.total_amount,
          payout_date: moment(post_date).format("MM/DD/YYYY"),
          payout_to: moment(it.payout_to).format("MM/DD/YYYY"),
          payout_from: moment(it?.payout_from).format("MM/DD/YYYY"),
          account_status: it?.status,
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

      newDataList[indexToChange].account_status = status;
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

  useEffect(() => {
    if (responseGenrate_payout) {
      request(
        "GET",
        searchQueryHandler(
          1,
          perPage,
          currentSort.sortBy,
          currentSort.order,
          search.in_voice_id,
          search.total_orders,
          search.total_amount,
          search.payout_to,
          search.payout_from,
          search.status,
          search.host_name,
          search.dateFrom,
          search.dateTo,
          search.payout_date
        )
      );
    }
  }, [responseGenrate_payout]);

  const fetchMoreData = ({ selected }) => {
    setDataList([]);
    const {
      in_voice_id,

      total_orders,
      total_amount,
      payout_to,
      payout_from,
      status,
      host_name,
      dateFrom,
      dateTo,
    } = getValues();

    setPage(selected + 1);
    request(
      "GET",
      searchQueryHandler(
        selected + 1,
        perPage,
        currentSort.sortBy,
        currentSort.order,

        search.in_voice_id,
        search.total_orders,
        search.total_amount,
        search.payout_to,
        search.payout_from,
        search.status,
        search.host_name,

        search.dateFrom,
        search.dateTo,
        search.payout_date
      )
    );
  };

  const onSearchHandler = async (data) => {
    let {
      host_name,
      in_voice_id,
      payout_date,
      payout_from,
      payout_to,
      status,
    } = await getValues();
    const updatedSearch = {};
    if (host_name) updatedSearch.host_name = host_name;
    if (in_voice_id) updatedSearch.in_voice_id = in_voice_id;
    if (payout_date) updatedSearch.payout_date = payout_date;
    if (payout_from) updatedSearch.payout_from = payout_from;
    if (payout_to) updatedSearch.payout_to = payout_to;

    if (status) updatedSearch.status = status;

    setSearch(updatedSearch);
  
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("host_name");
    resetField("in_voice_id");
    resetField("payout_date");
    resetField("payout_from");
    resetField("payout_to");
    resetField("status");
   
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
            search.in_voice_id,
            search.total_orders,
            search.total_amount,
            search.payout_to,
            search.payout_from,
            search.status,
            search.host_name,
            search.dateFrom,
            search.dateTo,
            search.payout_date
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
        search.in_voice_id,
        search.total_orders,
        search.total_amount,
        search.payout_to,
        search.payout_from,
        search.status,
        search.host_name,
        search.dateFrom,
        search.dateTo,
        search.payout_date
      )
    );
    setPage(1);

    setPerPage(event.target.value);
  };

  const sortingHandler = (sortBy) => {
    const {
      in_voice_id,
      total_orders,
      total_amount,
      payout_to,
      payout_from,
      status,
      host_name,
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
          in_voice_id,
          total_orders,
          total_amount,
          payout_to,
          payout_from,
          status,
          host_name,
          dateFrom,
          dateTo,
          search.payout_date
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
          in_voice_id,
          total_orders,
          total_amount,
          payout_to,
          payout_from,
          status,
          host_name,
          dateFrom,
          dateTo,
          search.payout_date
        )
      );
      setCurrentSort({ sortBy, order: "desc" });
    }
  };

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: "You want to delete this payout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `${apiName}/payout/delete/`, { id });
      } else if (result.isDismissed) {
      }
    });
  };

  const approveHandler = (id) => {
    const data = dataList?.find((list) => list._id == id);
    const status = "approved";

    MySwal.fire({
      title: "Are you sure?",
      text: "Want to approve this payout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, change it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestChangeStatus("PUT", `${apiName}/payouts/status-change`, {
          id,
          status,
        });
      } else if (result.isDismissed) {
      }
    });
  };

  const rejectHandler = (id) => {
    const data = dataList?.find((list) => list._id == id);
    const status = "reject";

    MySwal.fire({
      title: "Are you sure?",
      text: "Want to reject this payout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, change it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestChangeStatus("PUT", `${apiName}/payouts/status-change`, {
          id,
          status,
        });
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

  const genratePayout = () => {
    requestGenrate_payout("GET", `${apiName}/payouts/genrate`);
  };

  const sendCredentials = (id) => {
    requestSendCreds("POST", `${apiName}/send-credentials`, { id });
  };

  const InputFields = [
    {
      label: "Host Name",
      name: "host_name",
      required: false,
    },
    {
      label: "Invoice Number",
      name: "in_voice_id",
      required: false,
    },

    {
      label: "Account Number",
      name: "account_number",
      required: false,
    },

    {
      label: "Payout Date",
      name: "payout_date",
      isDate: true,
      clearErrors,
    },

    {
      label: "Status",
      name: "status",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>All</option>,
        <option value={"Hourly"}>Waiting For Approvel</option>,
        <option value={"Fixed"}>Approved</option>,
        <option value={""}>Rejected</option>,
      ],
    },

    {
      label: "Payout From Date",
      name: "payout_from",
      isDate: true,
      clearErrors,
    },
    {
      label: "Payout to Date",
      name: "payout_to",
      isDate: true,
      clearErrors,
      otherRegisterFields: {
        manual: true,
        feedback: "'To Date' cannot be smaller than 'From Date'",
      },
    },
  ];

  const staticDataInvoices = [
    {
      host_name: "Host A",
      invoice_number: "INV-001",
      total_orders_number: 150,
      total_order_amount: 3000.0,
      payout_date: "2024-01-10",
      payout_form_date: "2024-01-01",
      payout_end_date: "2024-01-05",
      status: "Completed",
    },
    {
      host_name: "Host B",
      invoice_number: "INV-002",
      total_orders_number: 200,
      total_order_amount: 5000.0,
      payout_date: "2024-02-15",
      payout_form_date: "2024-02-01",
      payout_end_date: "2024-02-10",
      status: "Pending",
    },
    {
      host_name: "Host C",
      invoice_number: "INV-003",
      total_orders_number: 75,
      total_order_amount: 1500.0,
      payout_date: "2024-03-20",
      payout_form_date: "2024-03-01",
      payout_end_date: "2024-03-15",
      status: "Completed",
    },
    {
      host_name: "Host D",
      invoice_number: "INV-004",
      total_orders_number: 120,
      total_order_amount: 2400.0,
      payout_date: "2024-04-25",
      payout_form_date: "2024-04-01",
      payout_end_date: "2024-04-10",
      status: "Failed",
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
                      href={
                        API.PORT +
                        "/" +
                        exportQueryHandler(
                          1,
                          perPage,
                          currentSort.sortBy,
                          currentSort.order,
                          search.in_voice_id,
                          search.total_orders,
                          search.total_amount,
                          search.payout_to,
                          search.payout_from,
                          search.status,
                          search.host_name,
                          search.dateFrom,
                          search.dateTo,
                          search.payout_date
                        )
                      }
                      className="btn btn-primary mr-2"
                     
                    >
                      Export Payout
                    </a>
                    <a
                      className="btn btn-primary dropdown-toggle mr-2"
                      data-toggle="collapse"
                      data-target="#collapseOne6"
                    >
                      Search
                    </a>

                    <a
                      href=""
                      onClick={(e) => {
                        e.preventDefault();
                        genratePayout();
                      }}
                      className="btn btn-primary"
                    >
                      Generate Payouts
                    </a>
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
                          isLink: false,
                          name: "reject",
                          click: rejectHandler,
                          title: "Click To Reject",
                          key: "2_3",
                        },
                        {
                          isLink: false,
                          name: "Unapproved",
                          click: rejectHandler,
                          title: "Click To Reject",
                          key: "2_3",
                        },
                        {
                          isLink: false,
                          name: "approved",
                          click: approveHandler,
                          title: "Click To Approved",
                          key: "2_3",
                        },
                        {
                          isLink: true,
                          to: "/view-payouts",
                          name: "View",
                          key: "12_3",
                        },
                        // {
                        //   isLink: false,
                        //   name: "Delete",
                        //   click: deleteHandler,
                        //   key: "2_6",
                        // },
                      ]}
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewAllPayouts;
