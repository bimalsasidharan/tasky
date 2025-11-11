import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import moment from "moment";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import useRequest from "../../hooks/useRequest.js";
// import Pagination from "../../components/Pagination/Pagination.jsx";
import Pagination from "../Pagination/Pagination.js"
import Breadcrumb from "../Breadcrumb/Breadcrumb.js";
import Table from "../Table/Table.js";
import {
  SearchInput,
  SearchSubmitButton,
} from "../Form/Form.js";
import { API } from "../../constant/api.js";
// import { exportToExcel } from "../../util/helper.js";

const OBJ_TABLE = {
  name: "name",
  email: "email",
  subject: "subject",

  "Created on": "createdAt",
  //   status: "isActive",
};

const searchQueryHandler = (
  page,
  per_page,
  sortBy,
  order,
  isActive = "",
  name = "",
  email = "",
  dateFrom = "1970-01-01",
  dateTo,
  role = ""
) => {
  if (sortBy.length > 0) {
    if (sortBy == "Created on") {
      sortBy = "createdAt";
    } else if (sortBy === "phone number") {
      sortBy = "contact";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom.length > 0 ? dateFrom : "1970-01-01";

  dateTo = dateTo ? dateTo : "";

  return `admin/enquiry/all?page=${page}&per_page=${per_page}&sort_by=${sortBy}&order=${order}&is_active=${isActive}&name=${name}&&email=${email}&dateFrom=${dateFrom}&dateTo=${dateTo}`;
};
const ViewAll = ({ location }) => {
  const [seekers, setSeekers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalDocuments, setTotalDocuments] = useState(10);
  const [perPage, setPerPage] = useState(0);
  const [currentSort, setCurrentSort] = useState({
    sortBy: "Created on",
    order: "desc",
  });
  const [showSearch, setShowSearch] = useState(false);
  const MySwal = withReactContent(Swal);

  const { records_per_page } = useSelector((state) => state.setting);

  const {
    register,
    handleSubmit,
    formState: { errors },
    resetField,
    getValues,
    clearErrors,
    setError,
    setValue,
  } = useForm();

  const { request, response } = useRequest();
  const { request: exportRequest, response: exportResponse } = useRequest();
  const { request: requestChangeStatus, response: responseChangeStatus } =
    useRequest();
  const { request: requestVerify, response: responseVerify } = useRequest();
  const { request: requestDelete, response: responseDelete } = useRequest();
  const { request: requestSendCreds, response: responseSendCreds } =
    useRequest();
  const { request: loginRequest, response: loginResponce } = useRequest();

  useEffect(() => {
    if (responseVerify) {
      const { id, newStatus } = responseVerify;

      const oldSeekers = [...seekers];
      const indexToChange = oldSeekers.findIndex((seeker) => seeker.id == id);
      oldSeekers[indexToChange].admin_verifying = newStatus ? true : false;
      oldSeekers[indexToChange].admin_verifying = +newStatus;

      setSeekers(oldSeekers);
    }
  }, [responseVerify]);

  useEffect(() => {
    if (records_per_page) {
      let isActive = location?.state?.isActive ?? "";
      setPerPage(records_per_page);
      request(
        "GET",
        searchQueryHandler(
          1,
          records_per_page,
          currentSort.sortBy,
          currentSort.order,
          isActive
        )
      );
    }
    document.title = "Enquiry - Tasky";
  }, [records_per_page]);
  useEffect(() => {
    if (response) {
      setSeekers(response.users);
      setTotalDocuments((prev) =>
        response.totalDocuments ? response.totalDocuments : prev
      );
    }
  }, [response]);

  useEffect(() => {
    if (responseChangeStatus) {
      const { id, newStatus } = responseChangeStatus;

      const oldSeekers = [...seekers];
      const indexToChange = oldSeekers.findIndex((seeker) => seeker.id == id);
      oldSeekers[indexToChange].isActive = newStatus ? true : false;
      oldSeekers[indexToChange].is_active = +newStatus;

      setSeekers(oldSeekers);
      toast.success("Users's status has been changed successfully.");
    }
  }, [responseChangeStatus]);

  useEffect(() => {
    if (responseDelete) {
      const { id } = responseDelete;
      let newSeeker = [...seekers];
      newSeeker = newSeeker.filter((seeker) => seeker.id != id);
      setSeekers(newSeeker);
      toast.success("User has been deleted successfully.");
      setTotalDocuments((prev) => prev - 1);
    }
  }, [responseDelete]);

  useEffect(() => {
    if (responseSendCreds) {
      toast.success("Login credentials sent successfully");
    }
  }, [responseSendCreds]);

  useEffect(() => {
    if (loginResponce) {
      window.open(
        `http://192.168.235.200:3002?token=${loginResponce?.token}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  }, [loginResponce]);

  const fetchMoreData = ({ selected }) => {
    setSeekers([]);
    const { isActive, name, email, dateFrom, dateTo } =
      getValues();

    setPage(selected + 1);
    request(
      "GET",
      searchQueryHandler(
        selected + 1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        isActive,
        name,
        email,
        dateFrom,
        dateTo
      )
    );
  };

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: "You want to delete this user?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", "api/admin/user", { id });
      } else if (result.isDismissed) {
      }
    });
  };

  const downloadCvHandler = () => {
    alert("hiiii");
  };

  const onSearchHandler = (data) => {
    const { isActive, name, email, dateFrom, dateTo } =
      getValues();

    if (dateFrom && dateTo) {
      if (moment(dateFrom).isAfter(dateTo)) {
        setError("dateTo", {
          type: "manual",
        });
        return;
      }
    }

    request(
      "GET",
      searchQueryHandler(
        1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        isActive,
        name,
        email,
        dateFrom,
        dateTo
      )
    );
    setPage(1);
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("isActive");
    resetField("name");
    resetField("mobile_number");
    resetField("email");
    resetField("dateFrom");
    resetField("dateTo");

    request(
      "GET",
      searchQueryHandler(1, perPage, currentSort.sortBy, currentSort.order)
    );
    setPage(1);
  };

  const perPageChangeHandler = (event) => {
    const {
      isActive,
      name,
      email,
      dateFrom,
      dateTo,
    } = getValues();

    request(
      "GET",
      searchQueryHandler(
        1,
        event.target.value,
        currentSort.sortBy,
        currentSort.order,
        isActive,
        name,
        email,
        dateFrom,
        dateTo
      )
    );
    setPage(1);
    setPerPage(event.target.value);
  };

  const sortingHandler = (sortBy) => {
    if (sortBy === "profile picture") {
      return;
    }

    const { isActive, name, email, dateFrom, dateTo } =
      getValues();

    if (currentSort.sortBy == sortBy) {
      const newOrder = currentSort.order === "asc" ? "desc" : "asc";
      request(
        "GET",
        searchQueryHandler(
          page,
          perPage,
          sortBy,
          newOrder,
          isActive,
          name,
          email,
          dateFrom,
          dateTo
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
          isActive,
          name,
          email,
          dateFrom,
          dateTo
        )
      );
      setCurrentSort({ sortBy, order: "desc" });
    }
  };

  const changeStatusHandler = (id, user) => {
    const status = user.isActive == 1 ? 0 : 1;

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
        requestChangeStatus("PUT", "api/admin/user/status", {
          id,
          status,
        });
      } else if (result.isDismissed) {
      }
    });
  };

  const sendCredentials = (id) => {
    requestSendCreds("POST", "api/admin/user/send-credentials", { id });
  };

  const loginUser = (id) => {
    loginRequest("POST", "admin/login-user", { id });
  };

  const statusSelectedHandler = (data) => {
    setValue("isActive", data);
  };

  function exportSearchQueryHandler(
    page,
    per_page,
    sortBy,
    order,
    name = "",
    email = "",
    mobile_number = "",
    description = "",
    dateFrom = "1970-01-01",
    dateTo = ""
  ) {
    if (sortBy?.length > 0) {
      if (sortBy === "Created on") {
        sortBy = "created_at";
      } else if (sortBy === "phone number") {
        sortBy = "mobile_number";
      }
    } else {
      sortBy = "created_at";
    }

    order = order?.length > 0 ? order : "desc";
    dateFrom = dateFrom?.length > 0 ? dateFrom : "1970-01-01";
    dateTo = dateTo || "";

    return `api/admin/enquiry/all?page=${page}&per_page=${per_page}&sort_by=${sortBy}&order=${order}&name=${name}&email=${email}&mobile_number=${mobile_number}&description=${description}&dateFrom=${dateFrom}&dateTo=${dateTo}`;
  }

  const handleExport = () => {
    const { name, email, mobile_number, description, dateFrom, dateTo } =
      getValues();
    const { sortBy, order } = currentSort;

    if (dateFrom && dateTo && moment(dateFrom).isAfter(dateTo)) {
      setError("dateTo", {
        type: "manual",
        message: "Date To must be after Date From",
      });
      return;
    }

    exportRequest(
      "GET",
      exportSearchQueryHandler(
        page,
        perPage,
        sortBy,
        order,
        name,
        email,
        mobile_number,
        description,
        dateFrom,
        dateTo
      )
    );
  };

  useEffect(() => {
    if (exportResponse) {
      const data = exportResponse?.data || exportResponse?.users || []; // adjust based on actual structure

      if (Array.isArray(data) && data.length > 0) {
        const exportData = data.map((item) => ({
          Name: item?.name ?? "",
          Email: item?.email ?? "",
          "Mobile Number": item?.mobile_number ?? "",
          Description: item?.description ?? "",
          "Created At": item?.created_at
            ? moment(item.created_at).format("YYYY-MM-DD")
            : "",
        }));

        // exportToExcel(
        //   exportData,
        //   `Enquiry_Export_${moment().format("DD-MM-YYYY")}`
        // );
      }
    }
  }, [exportResponse]);

  const InputFields = [
    {
      label: "Name",
      name: "name",
      required: false,
    },
    {
      label: "Email",
      name: "email",
      required: false,
    },
    // {
    //   label: "Mobile No.",
    //   name: "mobile_number",
    //   required: false,
    // },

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
      <Breadcrumb title="Enquiry" links={[{ to: "/", name: "Dashboard" }]} />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="innerPage">
            <div className="row">
              <div className="col-12">
                <div className="card card-custom card-stretch card-shadowless">
                  <div className="card-header">
                    <div className="card-title"></div>
                    <div className="card-toolbar">
                      <button
                        type="button"
                        className="btn btn-primary dropdown-toggle mr-2"
                        onClick={() => setShowSearch(!showSearch)}
                      >
                        Search
                      </button>

                      <button
                        onClick={handleExport}
                        type="button"
                        className="btn btn-primary"
                      >
                        Export
                      </button>
                    </div>
                  </div>
                  <div className="card-body">
                    <div
                      className="accordion accordion-solid accordion-toggle-plus"
                      id="accordionExample6"
                    >
                      <div
                        id="collapseOne6"
                        className={`collapse ${showSearch ? "show" : ""}`}
                      >
                        <div>
                          <form
                            onSubmit={handleSubmit(onSearchHandler)}
                            className="kt-form kt-form--fit mb-0"
                          >
                            <div className="row mb-6">
                              {InputFields?.map((inputMain, index) => (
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
                        mainData={seekers}
                        tableHeading={Object.keys(OBJ_TABLE)}
                        tableData={Object.values(OBJ_TABLE)}
                        renderAs={{
                          is_active: (val) => (val ? "True" : false),
                          profile_picture: (val) => {
                            return (
                              <div className="d-flex" style={{ gap: "20px" }}>
                                <img
                                  data-fancybox
                                  src={
                                    val ? `${API.PORT}/${val}` : ""
                                    // defaultImage
                                  }
                                  width="50px"
                                  height="50px"
                                  alt="Profile"
                                  style={{ borderRadius: "50%" }}
                                  onError={(e) => {
                                    e.target.onerror = null; // prevents looping
                                    e.target.src = "";
                                    // defaultImage
                                  }}
                                />
                              </div>
                            );
                          },
                          are_you_a_recruitment_agency: (val) =>
                            val
                              ? val.charAt(0).toUpperCase() + val.slice(1)
                              : "Not Available",
                        }}
                        links={[
                          {
                            isLink: true,
                            to: "/enquiry/view",
                            name: "View",
                            extraData: true,
                            key: ["10_2"],
                          },
                          // {
                          //   isLink: true,
                          //   to: "/enquiry/reply",
                          //   name: "SendCreds",
                          //   extraData: true,
                          //   key: ["10_2"],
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
                          currentDocLength={seekers.length}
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
    </div>
  );
};

export default ViewAll;
