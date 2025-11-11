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
import { API } from "../../constant/api";
import { MdOutlineImageNotSupported } from "react-icons/md";

const apiName = "admin";
const titleSingular = "Company";
const titlePlural = "Rating & Reviews";

const OBJ_TABLE = {
  Customer: "customer",
  "Service Provider": "service_provider",
  "Job Number": "job_no",
  Rating: "rating",
  Reviews: "reviews",
  "Created On": "createdAt",
};

const searchQueryHandler = (
  page,
  per_page,
  sortBy,
  order,
  isActive,
  search,
  service_provider,
  customer,
  job_no,
  rating,
  reviews,
  dateFrom,
  dateTo
) => {
  if (sortBy.length > 0) {
    if (sortBy == "Created On") {
      sortBy = "createdAt";
    } else if (sortBy === "Job Number") {
      sortBy = "job_no";
    } else if (sortBy === "status") {
      sortBy = "isActive";
    } else if (sortBy === "Service Provider") {
      sortBy = "provider_id.fullName";
    } else if (sortBy === "Rating") {
      sortBy = "rating";
    } else if (sortBy === "Customer") {
      sortBy = "customer_id.fullName";
    }
  } else {
    sortBy = "createdAt";
  }
  order = order.length > 0 ? order : "desc";

  dateFrom = dateFrom ? dateFrom : "";

  dateTo = dateTo ? addOneToDate(new Date(dateTo)) : "";
  customer = customer ? customer : "";
  service_provider = service_provider ? service_provider : "";
  job_no = job_no ? job_no : "";

  rating = rating ? rating : "";
  reviews = reviews ? reviews : "";

  // return `${apiName}/get/reviews?customer=${customer}&service_provider=${service_provider}&job_no=${job_no}&dateFrom=${dateFrom}&dateTo=${dateTo}`;

  return `${apiName}/get/reviews?limit=${per_page}&page=${page}&language=en&customer=${customer}&service_provider=${service_provider}&job_no=${encodeURIComponent(
    job_no
  )}&rating=${rating}&review=${reviews}&dateFrom=${dateFrom}&dateTo=${dateTo}&order=${order}&sortBy=${sortBy}`;
};

const Rating_Reviews = () => {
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
  const [perPage, setPerPage] = useState(0);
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

  const [expandedReviews, setExpandedReviews] = useState({});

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
          search
        )
      );
    }
    document.title = `${titlePlural} - Tasky`;
  }, []);

  useEffect(() => {
    if (response) {
      const newdata = response.data.map((it) => {
        const reviewsLength = it?.reviews?.length || 0;
        const showMore = reviewsLength > 150;

        return {
          _id: it?._id,
          service_provider: it?.provider_id.fullName,
          customer: it?.customer_id.fullName,
          job_no: it?.job_id?.job_id,
          rating: it?.rating,
          reviews: it.reviews, // Keep the full review text
          showMore,
          isActive: it.isActive,
          createdAt: it?.createdAt,
        };
      });
      setDataList(newdata);
      setTotalDocuments((prev) => response.totalDocuments ?? prev);
    }
  }, [response]);

  // for review

  const handleToggleReview = (id) => {
    setExpandedReviews((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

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
    const { isActive, service_provider, customer, job_no, dateFrom, dateTo } =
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
        search.service_provider,
        search.customer,
        search.job_no,
        search.rating,
        search.reviews,
        search.dateFrom,
        search.dateTo
      )
    );
  };

  const onSearchHandler = async (data) => {
    let {
      isActive,
      
      job_no,
      dateFrom,
      dateTo,
      customer,
      rating,
      reviews,
      service_provider,
    } = await getValues();
    setPage(1);
    

    const updatedSearch = {};

    if (customer) updatedSearch.customer = customer;
    if (service_provider) updatedSearch.service_provider = service_provider;
    if (dateFrom) updatedSearch.dateFrom = dateFrom;
    if (dateTo) updatedSearch.dateTo = dateTo;
    if (job_no) updatedSearch.job_no = job_no;
    if (rating) updatedSearch.rating = rating;
    if (reviews) updatedSearch.reviews = reviews;

    // if (name) {
    setSearch(updatedSearch);
    // }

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
   
    resetField("job_no");
    resetField("reviews");
    resetField("rating");
    resetField("dateFrom");
    resetField("dateTo");
    resetField("service_provider");
    resetField("customer");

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
            "",
            search,
            search.service_provider ?? "",
            search.customer ?? "",
            search.job_no ?? "",
            search.rating ?? "",
            search.reviews ?? "",
            // search.reviews ?? "",
            search.dateFrom,
            search.dateTo
          )
        );
      }
    }
    setPage(1);
  }, [search, perPage, currentSort]);

  const perPageChangeHandler = (event) => {
    const { isActive, job_no, customer, service_provider, dateFrom, dateTo } =
      getValues();

    request(
      "GET",
      searchQueryHandler(
        1,
        event.target.value,
        currentSort.sortBy,
        currentSort.order,
        search,
        search.service_provider ?? "",
        search.customer ?? "",
        search.job_no ?? "",
        search.rating ?? "",
        search.reviews ?? "",
        search.dateFrom,
        search.dateTo
      )
    );
    setPage(1);

    setPerPage(event.target.value);
  };

  const sortingHandler = (sortBy) => {
    const { isActive, service_provider, job_no, customer, dateFrom, dateTo } =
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
          search,
          isActive,
          service_provider,
          job_no,
          customer,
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
          search,
          isActive,
          service_provider,
          job_no,
          customer,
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
      text: "You want to delete this reivew?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `${apiName}/job/review/delete`, { id });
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
      label: "Job Number",
      name: "job_no",
      required: false,
    },
 
    {
      label: "Rating",
      name: "rating",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>Select Rating</option>,
        <option value={"1"}>1</option>,
        <option value={"2"}>2</option>,
        <option value={"3"}>3</option>,
        <option value={"4"}>4</option>,
        <option value={"5"}>5</option>,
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

  // Define the render logic for reviews
  const renderReviewCell = (value, id, data) => {
    const isExpanded = expandedReviews[id];
    const truncatedReview =
      data.reviews.length > 150
        ? `${data.reviews.substring(0, 150)}`
        : data.reviews;
    const displayText = isExpanded ? data.reviews : truncatedReview;
    const buttonText = isExpanded ? "Less" : " ...More";

    return (
      <div>
        {displayText}
        {data.showMore && (
          <p
            onClick={() => handleToggleReview(id)}
            style={{ color: "green", cursor: "pointer" }}
          >
            {buttonText}
          </p>
        )}
      </div>
    );
  };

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

                    {((roleId === 2 && !!permission["2_2"]) || roleId == 1) && (
                      <a
                        href={`${API.PORT}/admin/export/reviews?customer=${
                          search.customer ?? ""
                        }&service_provider=${
                          search.service_provider ?? ""
                        }&job_no=${search.job_no ?? ""}&rating=${
                          search.rating ?? ""
                        }&reviews=${search.reviews}&dateFrom=${
                          search.dateFrom ?? ""
                        }&dateTo=${search.dateTo ?? ""}&sortBy=${
                          currentSort.sortBy.length > 0
                            ? currentSort?.sortBy === "Created On"
                              ? "createdAt"
                              : currentSort?.sortBy === "Job Number"
                              ? "job_no"
                              : currentSort?.sortBy === "status"
                              ? "isActive"
                              : currentSort?.sortBy === "Service Provider"
                              ? "provider_id.fullName"
                              : currentSort?.sortBy === "Rating"
                              ? "rating"
                              : currentSort?.sortBy
                            : currentSort?.sortBy === "Customer"
                            ? "customer_id.fullName"
                            : "createdAt"
                        }&order=${currentSort.order}`}
                        target="_blank"
                        className="btn btn-primary"
                      >
                        Export
                      </a>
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
                        reviews: renderReviewCell,
                      }}
                      // showKebabMenu={true}
                      links={[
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

export default Rating_Reviews;
