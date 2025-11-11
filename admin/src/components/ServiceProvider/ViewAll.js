import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import Moment from "moment";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import useRequest from "../../hooks/useRequest";
import Pagination from "../Pagination/Pagination";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import Table from "../Table/Table";
import { SearchInput, SearchSubmitButton } from "../Form/Form";
import { addOneToDate } from "../../util/fn";
import { MdOutlineImageNotSupported } from "react-icons/md";
import { API } from "../../constant/api";

const apiName = "user";
const titlePlural = "Service Providers";

const OBJ_TABLE = {
  "Business Name": "businessName",
  "Profile Image": "profilePic",
  "first name": "firstName",
  "last name": "lastName",
  "phone number": "contact",
  email: "email",
  "registered on": "createdAt",
  status: "isActive",
  "verified": "isContactVerified"
};

const searchQueryHandler = (
  page,
  per_page = 10,
  sortBy,
  order,
  isActive = "",
  firstName = "",
  contact = "",
  email = "",
  dateFrom = "1970-01-01",
  dateTo = "",
  lastName = ""
) => {
  if (sortBy.length > 0) {
    if (sortBy == "registered on") {
      sortBy = "createdAt";
    } else if (sortBy === "phone number") {
      sortBy = "contact";
    } else if (sortBy === "status") {
      sortBy = "isActive";
    } else if (sortBy === "first name") {
      sortBy = "firstName";
    } else if (sortBy === "last name") {
      sortBy = "lastName";
    } else if (sortBy === "Business Name") {
      sortBy = "businessName";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "1970-01-01";
  dateTo = dateTo ? dateTo : addOneToDate(new Date());

  return `${apiName}/all?page=${page}&per_page=${per_page}&sortBy=${sortBy}&order=${order}&isActive=${isActive}&firstName=${firstName}&lastName=${lastName}&contact=${contact.replace(
    "+",
    ""
  )}&email=${email}&dateFrom=${dateFrom}&dateTo=${dateTo}&role=provider`;
};

const exportQueryHandler = (
  sortBy,
  order,
  isActive = "",
  phonenumber = "",
  email = "",
  firstName = "",
  lastName = "",
  dateFrom = "1970-01-01",
  dateTo
) => {
  if (sortBy.length > 0) {
    if (sortBy == "registered on") {
      sortBy = "createdAt";
    } else if (sortBy === "phone number") {
      sortBy = "contact";
    } else if (sortBy === "status") {
      sortBy = "isActive";
    } else if (sortBy === "first name") {
      sortBy = "firstName";
    } else if (sortBy === "last name") {
      sortBy = "lastName";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "1970-01-01";

  dateTo = dateTo ? addOneToDate(new Date(dateTo)) : addOneToDate(new Date());

  return `admin/all/user/exports?sortBy=${sortBy}&order=${order}&contact=${phonenumber.replace(
    "+",
    ""
  )}&isActive=${isActive}&firstName=${firstName}&lastName=${lastName}&email=${email}&dateFrom=${dateFrom}&dateTo=${dateTo}&role=provider`;
};

const ViewAll = () => {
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
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState({
    name: "",
    email: "",
    phonenumber: "",
    isActive: "",
    dateFrom: "",
    dateTo: "",
  });
  const [currentSort, setCurrentSort] = useState({
    sortBy: "registered on",
    order: "desc",
  });

  const { request, response } = useRequest();
  const { request: requestChangeStatus, response: responseChangeStatus } =
    useRequest();
  const { request: requestSendCreds, response: responseSendCreds } =
    useRequest();
  const { request: requestDelete, response: responseDelete } = useRequest();

  useEffect(() => {
    if (records_per_page) {
      setPerPage(records_per_page);
      request(
        "GET",
        searchQueryHandler(
          1,
          records_per_page,
          currentSort.sortBy,
          currentSort.order
        )
      );
    }
    document.title = `${titlePlural} - Tasky`;
  }, []);

  useEffect(() => {
    if (response) {
      setDataList(response.users);
      setTotalDocuments((prev) => response.totalDocuments ?? prev);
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
        isActive,
        firstName,
        contact,
        email,
        dateFrom,
        dateTo,
        lastName
      )
    );
  };

  const onSearchHandler = (data) => {
    let {
      isActive,
      firstName,
      lastName,
      contact,
      email,
      dateFrom,
      dateTo,
      name,
      phonenumber,
    } = getValues();

    const updatedSearch = {};
    if (dateFrom && dateTo) {
      if (Moment(dateFrom).isAfter(dateTo)) {
        setError("dateTo", {
          type: "manual",
        });
        return;
      }
    }

    if (name) updatedSearch.name = name;
    if (phonenumber) updatedSearch.phonenumber = phonenumber;
    if (email) updatedSearch.email = email;
    if (isActive) updatedSearch.isActive = isActive;
    if (dateFrom) updatedSearch.dateFrom = dateFrom;
    if (dateTo) updatedSearch.dateTo = dateTo;

    setSearch(getValues());

    setPage(1);
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("isActive");
    resetField("name");
    resetField("firstName");
    resetField("name");
    resetField("lastName");
    resetField("phonenumber");
    resetField("email");
    resetField("dateFrom");
    resetField("dateTo");

    setSearch({
      isActive: "",
      name: "",
      phonenumber: "",
      email: "",
      dateTo: "",
      dateFrom: "",
    });
    request(
      "GET",
      searchQueryHandler(1, perPage, currentSort.sortBy, currentSort.order)
    );
    setPage(1);
  };

  useEffect(() => {
    let {
      isActive,
      firstName,
      lastName,
      contact,
      email,
      dateFrom,
      dateTo,
      name,
      phonenumber,
    } = getValues();

    if (search) {
      request(
        "GET",
        searchQueryHandler(
          1,
          perPage,
          currentSort.sortBy,
          currentSort.order,
          search.isActive,
          search.name,
          search.phonenumber,
          search.email,
          search.dateFrom,
          search.dateTo,
          lastName
        )
      );
    }
  }, [search]);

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
        isActive,
        firstName,
        contact,
        email,
        dateFrom,
        dateTo,
        lastName
      )
    );
    setPage(1);

    setPerPage(event.target.value);
  };

  const sortingHandler = (sortBy) => {
    const { isActive, firstName, lastName, contact, email, dateFrom, dateTo } =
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
          firstName,
          contact,
          email,
          dateFrom,
          dateTo,
          lastName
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
          firstName,
          contact,
          email,
          dateFrom,
          dateTo,
          lastName
        )
      );
      setCurrentSort({ sortBy, order: "desc" });
    }
  };

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: "You want to delete this service provider?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `${apiName}`, { id });
      } else if (result.isDismissed) {
      }
    });
  };

  const changeStatusHandler = (id) => {
    const data = dataList.find((list) => list._id == id);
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
        requestChangeStatus("PUT", `${apiName}/status`, {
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
      label: "First Name",
      name: "name",
      required: false,
    },
    {
      label: "Last Name",
      name: "lastName",
      required: false,
    },
    {
      label: "Phone Number",
      name: "phonenumber",
      required: false,
    },
    {
      label: "Email",
      name: "email",
      required: false,
    },
    {
      isSelectInput: true,
      label: "Status",
      name: "isActive",
      required: false,
      children: (
        <>
          <option value="">{"Select an option"}</option>
          <option value={true}> {"Activated"}</option>
          <option value={false}>{"Deactivated"}</option>
        </>
      ),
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
        links={[{ to: "/serviceprovider", name: "Dashboard" }]}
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
                        search.isActive,
                        search.phonenumber,
                        search.email,
                        search.firstName,
                        search.lastName,
                        search.dateFrom,
                        search.dateTo
                      )}`}
                      target="_blank"
                      className="btn btn-primary mr-2"
                    >
                      Export
                    </a>

                    {((roleId === 2 && !!permission["2_2"]) || roleId == 1) && (
                      <Link
                        to="/serviceprovider/add"
                        className="btn btn-primary"
                      >
                        Add New Service Provider
                      </Link>
                    )}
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
                            {InputFields.map((inputMain, index) => (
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
                      mainData={dataList}
                      tableHeading={Object.keys(OBJ_TABLE)}
                      tableData={Object.values(OBJ_TABLE)}
                      renderAs={{
                        profilePic: (value, id, data) =>
                          data.profilePic ? (
                            <img
                              src={`${API.PORT}/${data.profilePic}`}
                              alt=""
                              data-fancybox
                              height={50}
                              width={80}
                              style={{ cursor: "pointer" }}
                            />
                          ) : (
                            <MdOutlineImageNotSupported />
                          ),
                      }}
                      links={[
                        {
                          isLink: false,
                          name: "Deactivate",
                          click: changeStatusHandler,
                          title: "Click To Activate",
                          key: "2_3",
                        },
                        {
                          isLink: false,
                          name: "Activate",
                          click: changeStatusHandler,
                          title: "Click To Deactivate",
                          key: "2_3",
                        },
                        {
                          isLink: true,
                          to: "/serviceprovider/view",
                          name: "View",
                          extraData: true,
                          key: "2_4",
                        },
                        {
                          isLink: true,
                          to: "/serviceprovider/edit",
                          name: "Edit",
                          extraData: true,
                          key: "2_5",
                        },
                        {
                          isLink: false,
                          name: "Delete",
                          click: deleteHandler,
                          key: "2_6",
                        },
                        {
                          isLink: true,
                          to: "/serviceprovider/change-password",
                          name: "ChangePassword",
                          extraData: true,
                          title: "Change Password",
                          key: "2_7",
                        },

                        {
                          isLink: false,
                          name: "SendCreds",
                          click: sendCredentials,
                          title: "Send Credentials",
                          key: "2_8",
                        },
                        {
                          isLink: true,
                          to: "/serviceprovider/sub-provider",
                          name: "SubProvider",
                          click: sendCredentials,
                          title: "View Sub Provider",
                          key: "2_8",
                        },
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
                        currentDocLength={dataList.length}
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

export default ViewAll;
