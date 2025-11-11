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
const titlePlural = "Bank Accounts";

const OBJ_TABLE = {
  "account holder name": "holder_name",
  type: "account_type",
  name: "name",
  "routing number": "routing_number",
  "account Number": "account_no",
  "account type": "bank_account_type",
  "added On": "createdAt",
  primary: "primary",
  status: "account_status",
};

const searchQueryHandler = (
  page,
  per_page,
  sortBy,
  order,

  account_type = "",
  receipt_name = "",
  date = "",
  account_number = "",
  routing_number = "",
  bank_account_type = "",
  account_holder = "",
  status = "",

  dateFrom = "",
  dateTo,
  type = ""
) => {
  if (sortBy.length > 0) {
    if (sortBy == "added On") {
      sortBy = "createdAt";
    } else if (sortBy === "account holder name") {
      sortBy = "account_number";
    } else if (sortBy === "type") {
      sortBy = "account_type";
    } else if (sortBy === "name") {
      sortBy = "bank_name";
    } else if (sortBy === "routing number") {
      sortBy = "routing_number";
    } else if (sortBy === "account type") {
      sortBy = "bank_account_type";
    } else if (sortBy === "primary") {
      sortBy = "is_primary";
    } else if (sortBy === "status") {
      sortBy = "status";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "";

  dateTo = dateTo ? dateTo : "";



  return `${apiName}/fetch/bank-accounts?limit=${per_page}&page=${page}&language=en&account_holder_name=${account_holder}&date=${date}&dateFrom=${dateFrom}&dateTo=${dateTo}&receipt_name=${receipt_name}&routing_number=${routing_number}&account_number=${account_number}&bank_account_type=${bank_account_type}&status=${status}&account_type=${account_type}&order=${order}&sortBy=${sortBy}&type=${type}`;
};

const exportQueryHandler = (
  page,
  per_page,
  sortBy,
  order,

  account_type = "",
  receipt_name = "",
  date = "",
  account_number = "",
  routing_number = "",
  bank_account_type = "",
  account_holder = "",
  status = "",

  dateFrom = "",
  dateTo,
  type = ""
) => {
  if (sortBy.length > 0) {
    if (sortBy == "added On") {
      sortBy = "createdAt";
    } else if (sortBy === "account holder name") {
      sortBy = "account_number";
    } else if (sortBy === "type") {
      sortBy = "account_type";
    } else if (sortBy === "name") {
      sortBy = "bank_name";
    } else if (sortBy === "routing number") {
      sortBy = "routing_number";
    } else if (sortBy === "account type") {
      sortBy = "bank_account_type";
    } else if (sortBy === "primary") {
      sortBy = "is_primary";
    } else if (sortBy === "status") {
      sortBy = "status";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "";

  dateTo = dateTo ? dateTo : "";



  return `${apiName}/export/bank-details?limit=${per_page}&page=${page}&language=en&account_holder_name=${account_holder}&date=${date}&dateFrom=${dateFrom}&dateTo=${dateTo}&receipt_name=${receipt_name}&routing_number=${routing_number}&account_number=${account_number}&bank_account_type=${bank_account_type}&status=${status}&account_type=${account_type}&order=${order}&sortBy=${sortBy}&type=${type}`;
};
const ViewAllBankAccounts = () => {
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

  const { request: requestPrimary, response: responsePrimary } = useRequest();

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
          account_no: it?.account_number,
          routing_number: it?.routing_number,
          holder_name: it.holder_name,
          account_type: it.account_type,
          bank_country: it.bank_country,
          bank_account_type: it.bank_account_type,
          name: it.name || it.bank_name,
          createdAt: it.createdAt,
          primary: it.is_primary,
          account_status: it.status,

        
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
      newDataList[indexToChange].account_status = status;

      toast.success(responseChangeStatus.message);
      setDataList(newDataList);
    }
  }, [responseChangeStatus]);

  useEffect(() => {
    if (responsePrimary) {
      const { id, is_primary } = responsePrimary;
      const newDataList = [...dataList];
      const indexToChange = newDataList.findIndex((list) => list._id == id);
      newDataList[indexToChange].primary = is_primary;

      toast.success(responsePrimary.message);
      request(
        "GET",
        searchQueryHandler(
          page,
          perPage,
          currentSort.sortBy,
          currentSort.order,
          search.account_type,
          search.date,
          search.receipt_name,
          search.account_number,
          search.routing_number,
          search.bank_account_type,
          search.account_holder,
          search.status,
          search.dateFrom,
          search.dateTo,
          search.type
        )
      );
    }
  }, [responsePrimary]);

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
        search.account_type,
        search.date,
        search.receipt_name,
        search.account_number,
        search.routing_number,
        search.bank_account_type,
        search.account_holder,
        search.status,
        search.dateFrom,
        search.dateTo,
        search.type
      )
    );
  };

  const onSearchHandler = async (data) => {
    let {
      account_type,
      receipt_name,
      routing_number,
      account_number,
      bank_account_type,
      account_holder,
      status,
      dateFrom,
      dateTo,
      date,
    } = await getValues();
    const updatedSearch = {};
    if (account_type) updatedSearch.account_type = account_type;
    if (receipt_name) updatedSearch.receipt_name = receipt_name;
    if (dateFrom) updatedSearch.dateFrom = dateFrom;
    if (dateTo) updatedSearch.dateTo = dateTo;
    if (routing_number) updatedSearch.routing_number = routing_number;
    if (date) updatedSearch.date = date;
    if (account_number) updatedSearch.account_number = account_number;
    if (bank_account_type) updatedSearch.bank_account_type = bank_account_type;
    if (status) updatedSearch.status = status;
    if (account_holder) updatedSearch.account_holder = account_holder;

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
    resetField("account_type");
    resetField("dateFrom");
    resetField("dateTo");
    resetField("type");
    resetField("account_holder");
    resetField("routing_number");
    resetField("account_number");
    resetField("status");
    resetField("receipt_name");
    resetField("bank_account_type");
   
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

            search.account_type,
            search.date,
            search.receipt_name,
            search.account_number,
            search.routing_number,
            search.bank_account_type,
            search.account_holder,
            search.status,
            search.dateFrom,
            search.dateTo,
            search.type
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

        search.type,
        search.date,
        search.receipt_name,
        search.account_number,
        search.routing_number,
        search.bank_account_type,
        search.account_holder,
        search.status,
        search.dateFrom,
        search.dateTo,
        search.type
      )
    );
    setPage(1);

    setPerPage(event.target.value);
  };

  function getSortByKey(sortBy) {
    switch (sortBy) {
      case "account holder name":
        return "holder_name";
      case "account type":
        return "account_type";
      case "type":
        return "bank_account_type";
      case "name":
        return "name";
      case "routing number":
        return "routing_number";
      case "account Number":
        return "account_no";

      case "added On":
        return "createdAt";
      default:
        return sortBy;
    }
  }

  const sortingHandler = (sortBy) => {
    const {
      account_number,
      routing_number,
      bank_account_type,
      account_holder,
      status,
      dateFrom,
      dateTo,
      receipt_name,
      account_type,
      type,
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
          account_type,
          receipt_name,
          account_number,
          routing_number,
          bank_account_type,
          account_holder,
          status,
          dateFrom,
          dateTo,
          type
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
          account_type,
          receipt_name,
          account_number,
          routing_number,
          bank_account_type,
          account_holder,
          status,
          dateFrom,
          dateTo,
          type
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
        requestDelete("DELETE", `${apiName}/delete/bank-account`, { id });
      } else if (result.isDismissed) {
      }
    });
  };

  const approveHandler = (id) => {
    const data = dataList?.find((list) => list._id == id);
    const status = "approved";

    MySwal.fire({
      title: "Are you sure?",
      text: "Want to approve this account?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, change it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestChangeStatus("PUT", `${apiName}/change-status/bank-account`, {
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
      text: "Want to reject this account?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, change it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestChangeStatus("PUT", `${apiName}/change-status/bank-account`, {
          id,
          status,
        });
      } else if (result.isDismissed) {
      }
    });
  };

  const primaryHandler = (id) => {
    const data = dataList?.find((list) => list._id == id);
    const is_primary = data.primary ? false : true;

    
    requestPrimary("PATCH", `${apiName}/primary/bank-account`, {
      id,
      is_primary,
    });
  
  };

  const sendCredentials = (id) => {
    requestSendCreds("POST", `${apiName}/send-credentials`, { id });
  };

  const InputFields = [
    {
      label: "Type",
      name: "account_type",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>All</option>,
        <option value={"bank"}>Bank Account</option>,
        <option value={"paypal"}>Paypal</option>,
        <option value={"bitcoin"}>Bitcoin</option>,
      ],
    },

    {
      label: "Account Holder Name",
      name: "account_holder",
      required: false,
    },
    {
      label: "Rounting Number",
      name: "routing_number",
      required: false,
    },
    {
      label: "Account Number",
      name: "account_number",
      required: false,
    },

    {
      label: "Bank Account Type",
      name: "bank_account_type",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>All</option>,
        <option value={"saving"}>Saving</option>,
        <option value={"checking"}>Checking</option>,
        <option value={"business"}>Business</option>,
      ],
    },
    {
      label: "Status",
      name: "status",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>All</option>,
        <option value={"pending"}>Waiting For Approvel</option>,
        <option value={"approved"}>Approved</option>,
        <option value={"reject"}>Rejected</option>,
      ],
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
                      target="_blank"
                      href={
                        API.PORT +
                        "/" +
                        exportQueryHandler(
                          1,
                          perPage,
                          currentSort.sortBy,
                          currentSort.order,
                          search.account_type,
                          search.date,
                          search.receipt_name,
                          search.account_number,
                          search.routing_number,
                          search.bank_account_type,
                          search.account_holder,
                          search.status,
                          search.dateFrom,
                          search.dateTo
                        )
                      }
                      className="btn btn-primary"
                    >
                      Export Bank Accounts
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
                          to: "/view-bank-accounts",
                          name: "View",
                          key: "12_3",
                        },
                        {
                          isLink: false,
                          name: "Delete",
                          click: deleteHandler,
                          key: "2_6",
                        },
                      ]}
                      primaryHandler={primaryHandler}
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

export default ViewAllBankAccounts;
