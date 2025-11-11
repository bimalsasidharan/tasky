import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import Moment from "moment";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import useRequest from "../../../hooks/useRequest";
import Pagination from "../../Pagination/Pagination";
import Breadcrumb from "../../Breadcrumb/Breadcrumb";
import Table from "../../Table/Table";
import { SearchInput, SearchSubmitButton } from "../../Form/Form";
import { addOneToDate } from "../../../util/fn";
import { useParams } from "react-router-dom";
import { API } from "../../../constant/api";
import { MdOutlineImageNotSupported } from "react-icons/md";

const apiName = "admin";
const titleSingular = "Company";
const titlePlural = "Sub-Categories";

const OBJ_TABLE = {
  image: "subcategoryimage",
  "Sub-Category name": "name",
  "created on": "createdAt",
  status: "isActive",
  "Is popular": "isPopular",
};

const searchQueryHandler = (
  page,
  per_page,
  sortBy,
  order,
  id,
  search,
  dateFrom = "1970-01-01",
  dateTo
) => {
  if (sortBy.length > 0) {
    if (sortBy == "created on") {
      sortBy = "createdAt";
    } else if (sortBy === "phonenumber") {
      sortBy = "contact";
    } else if (sortBy === "status") {
      sortBy = "isActive";
    } else if (sortBy === "Sub-Category name") {
      sortBy = "content.name";
    } else if (sortBy === "Is popular") {
      sortBy = "isPopular";
    }
  } else {
    sortBy = "createdAt";
  }
  if (search == undefined && search == null) {
    search = "";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "1970-01-01";

  dateTo = dateTo ? addOneToDate(new Date(dateTo)) : addOneToDate(new Date());

  return `${apiName}/category/get-subcategory?&page=${page}&size=${per_page}&name=${
    search ?? ""
  }&category_id=${id}&sortBy=${sortBy}&order=${order}`;
};

const exportQueryHandler = (
  sortBy,
  order,
  search,
  dateFrom = "1970-01-01",
  dateTo,
  id
) => {
  if (sortBy.length > 0) {
    if (sortBy == "registered on") {
      sortBy = "createdAt";
    } else if (sortBy === "status") {
      sortBy = "isActive";
    } else if (sortBy === "Sub-Category name") {
      sortBy = "content.name";
    } else if (sortBy === "Is popular") {
      sortBy = "isPopular";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "1970-01-01";

  dateTo = dateTo ? addOneToDate(new Date(dateTo)) : addOneToDate(new Date());

  return `${apiName}/category/subcategory/export?name=${
    search ?? ""
  }&sortBy=${sortBy}&order=${order}&dateFrom=${dateFrom}&dateTo=${dateTo}&category_id=${id}`;
};

const ViewAllSubCategaory = (props) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    resetField,
    getValues,
    clearErrors,
    setError,
  } = useForm();

  const { id } = useParams();
  const MySwal = withReactContent(Swal);

  const { records_per_page } = useSelector((state) => state.setting);
  const { roleId, permission } = useSelector((state) => state.auth);

  const [dataList, setDataList] = useState([]);
  const [page, setPage] = useState(1);
  const [totalDocuments, setTotalDocuments] = useState(10);
  const [perPage, setPerPage] = useState(0);
  const [search, setSearch] = useState("");
  const [currentSort, setCurrentSort] = useState({
    sortBy: "createdAt",
    order: "desc",
  });

  const { request, response } = useRequest();
  const { request: requestChangeStatus, response: responseChangeStatus } =
    useRequest();
  const {
    request: requestactiveChangeStatus,
    response: responseactiveChangeStatus,
  } = useRequest();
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
          currentSort.order,
          id
        )
      );
    }
    document.title = `${titlePlural} - Tasky`;
  }, []);

  useEffect(() => {
    if (response) {
      if (response?.data.data?.length) {
        const newdata = response?.data.data.map((it) => {
          return {
            _id: it?._id,
            name: it?.content[0]?.name,
            image: it?.image,
            isPopular: it.isPopular,
            isActive: it.isActive,
          };
        });
        setDataList(newdata);
        setTotalDocuments((prev) => response.data?.totalDocuments ?? prev);
      } else {
        setDataList([]);
        setTotalDocuments((prev) => response?.data?.totalDocuments ?? prev);
      }
    }
  }, [response]);

  useEffect(() => {
    if (responseSendCreds) {
      toast.success(responseSendCreds.message);
    }
  }, [responseSendCreds]);

  useEffect(() => {
    if (responseChangeStatus) {
      const { id, status, isPopular } = responseChangeStatus;
      const newDataList = [...dataList];
      const indexToChange = newDataList.findIndex((list) => list._id == id);
      newDataList[indexToChange].isPopular = isPopular;

      toast.success(responseChangeStatus.message);
      setDataList(newDataList);
    }
  }, [responseChangeStatus]);

  useEffect(() => {
    if (responseactiveChangeStatus) {
      const { id, status, isActive } = responseactiveChangeStatus;
      const newDataList = [...dataList];
      const indexToChange = newDataList.findIndex((list) => list._id == id);
      newDataList[indexToChange].isActive = isActive;
      toast.success(responseactiveChangeStatus.message);
      setDataList(newDataList);
    }
  }, [responseactiveChangeStatus]);

  useEffect(() => {
    if (responseDelete) {
      const { id } = responseDelete;
      let newDataList = [...dataList];
      newDataList = newDataList.filter((list) => list._id != id);
      setDataList(newDataList);
      toast.success(responseDelete?.message);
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
        id,
        search.name,
        isActive,
        dateFrom,
        dateTo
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
      dateFrom,
      dateTo,
      name,
    } = await getValues();

    if (name) {
      setSearch(getValues());
    }

    if (dateFrom && dateTo) {
      if (Moment(dateFrom).isAfter(dateTo)) {
        setError("dateTo", {
          type: "manual",
        });
        return;
      }
    }
  };

  const onResetHandler = async () => {
    resetField("name");
    setSearch("");

    setPage(1);
  };

  useEffect(() => {
    request(
      "GET",
      searchQueryHandler(
        1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        id,
        search.name
      )
    );
    setPage(1);
  }, [search, perPage, currentSort, id]);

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
        id,
        search?.name,
        isActive,
        dateFrom,
        dateTo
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
          id,
          search?.name,
          isActive,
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
          id,
          search?.name,
          isActive,
          dateFrom,
          dateTo
        )
      );
      setCurrentSort({ sortBy, order: "desc" });
    }
  };

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: "You want to delete this sub-category?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `${apiName}/subcategory`, { id });
      } else if (result.isDismissed) {
      }
    });
  };

  const changeStatusHandler = (id) => {
    const data = dataList?.find((list) => list._id == id);
    const status = !data.isPopular;

    MySwal.fire({
      title: "Are you sure?",
      text: `Want to make sub-category ${status ? "popular" : "non-popular"}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Make it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestChangeStatus("PUT", `${apiName}/subcategory/status`, {
          id,
          status,
        });
      } else if (result.isDismissed) {
      }
    });
  };


  const active_deactiveStatusHandler = (id) => {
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
        requestactiveChangeStatus(
          "PUT",
          `${apiName}/subcategory/active-deactive-status`,
          {
            id,
            status,
          }
        );
      } else if (result.isDismissed) {
      }
    });
  };
  const sendCredentials = (id) => {
    requestSendCreds("POST", `${apiName}/send-credentials`, { id });
  };

  const InputFields = [
    {
      label: "Name",
      name: "name",
      required: false,
    },
  
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title={titlePlural}
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/category", name: "Back To category" },
        ]}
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
                        search.name,
                        search.dateFrom,
                        search.dateTo,
                        props?.match?.params?.id
                      )}`}
                      target="_blank"
                      className="btn btn-primary mr-2"
                    >
                      Export
                    </a>
                    {((roleId === 2 && !!permission["2_2"]) || roleId == 1) && (
                      <Link
                        to={`/category/${id}/addsubcategory`}
                        className="btn btn-primary"
                      >
                        Add New Sub-Category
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
                      mainData={dataList || ""}
                      tableHeading={Object.keys(OBJ_TABLE)}
                      tableData={Object.values(OBJ_TABLE)}
                      showKebabMenu={false}
                      renderAs={{
                        subcategoryimage: (value, id, data) =>
                          data.image ? (
                            <img
                              src={`${API.PORT}/${data.image}`}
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
                          click: active_deactiveStatusHandler,
                          title: "Click To Activate",
                          key: "2_3",
                        },
                        {
                          isLink: false,
                          name: "Activate",
                          click: active_deactiveStatusHandler,
                          title: "Click To Deactivate",
                          key: "2_3",
                        },
                     
                        {
                          isLink: true,
                          to: `/category/${props?.match?.params?.id}/subcategory/edit`,
                          name: "Edit",
                          extraData: true,
                          key: "2_5",
                        },
                        {
                          isLink: false,
                          name: "DeActivatePopular",
                          click: changeStatusHandler,

                          title: "Click To Activate-Popular",
                          key: "2_4",
                        },
                        {
                          isLink: false,
                          name: "ActivatePopular",
                          click: changeStatusHandler,
                          title: "Click To Deactivate-Popular",
                          key: "2_4",
                        },
                        {
                          isLink: false,
                          name: "Delete",
                          click: deleteHandler,
                          key: "2_6",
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

export default ViewAllSubCategaory;
