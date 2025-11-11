import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Pagination from "../Pagination/Pagination";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import Table from "../Table/Table";
import { SearchInput, SearchSubmitButton } from "../Form/Form";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import { API } from "../../constant/api";

const OBJ_TABLE = {
  name: "name",
  description: "description",
  category: "categories",
  "sub category": "subcategory",
  "promotion days": "promotion_days",
  "total Subscribers": "total_suscriber",
  "total current subscribers": "total_current_subscribers",
  amount: "amount",
  status: "isActive",
  createdAt: "createdAt",
};
const apiName = "admin";

const searchQueryHandler = (page, per_page, sortBy, order, name) => {
  if (sortBy.length > 0) {
    if (sortBy == "name") {
      sortBy = "name";
    } else if (sortBy === "description") {
      sortBy = "description";
    } else if (sortBy === "category") {
      sortBy = "category.name";
    } else if (sortBy === "sub category") {
      sortBy = "subcategory.name";
    } else if (sortBy === "promotion days") {
      sortBy = "promotion_days";
    } else if (sortBy === "total Subscribers") {
      sortBy = "totalSubscribers";
    } else if (sortBy === "total current subscribers") {
      sortBy = "totalCurrentSubscribers";
    } else if (sortBy === "amount") {
      sortBy = "amount";
    } else if (sortBy === "status") {
      sortBy = "is_active";
    } else {
      sortBy = "createdAt";
    }
  } else {
    sortBy = "createdAt";
  }
  name = name ? name : "";
  order = order.length > 0 ? order : "asc";
  return `${apiName}/get/all/promotion-plan?page=${page}&per_page=${per_page}&sortBy=${sortBy}&order=${order}&name=${name}`;
};

const exportQueryHandler = (sortBy, order, name) => {
  if (sortBy?.length > 0) {
    if (sortBy == "name") {
      sortBy = "name";
    } else if (sortBy === "description") {
      sortBy = "description";
    } else if (sortBy === "category") {
      sortBy = "category.name";
    } else if (sortBy === "sub category") {
      sortBy = "subcategory.name";
    } else if (sortBy === "promotion days") {
      sortBy = "promotion_days";
    } else if (sortBy === "total Subscribers") {
      sortBy = "totalSubscribers";
    } else if (sortBy === "total current subscribers") {
      sortBy = "totalCurrentSubscribers";
    } else if (sortBy === "amount") {
      sortBy = "amount";
    } else if (sortBy === "status") {
      sortBy = "is_active";
    } else {
      sortBy = "createdAt";
    }
  } else {
    sortBy = "createdAt";
  }
  name = name ? name : "";
  order = order?.length > 0 ? order : "asc";

  return `${apiName}/get/all/promotion-plan/export?sortBy=${sortBy}&order=${order}&name=${name}`;
};

const ViewAllPromotion_Plan = (props) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    resetField,
    getValues,
  } = useForm();

  const MySwal = withReactContent(Swal);

  const { records_per_page } = useSelector((state) => state.setting);

  const [cms, setCms] = useState([]);
  const [page, setPage] = useState(1);
  const [totalDocuments, setTotalDocuments] = useState(1);
  const [perPage, setPerPage] = useState(0);
  const [currentSort, setCurrentSort] = useState({
    sortBy: "createdAt",
    order: "desc",
  });
  const { request: requestChangeStatus, response: responseChangeStatus } =
    useRequest();

  const { request, response } = useRequest();
  const { request: requestDelete, response: responseDelete } = useRequest();

  useEffect(() => {
    if (records_per_page) {
      setPerPage(records_per_page);
      request(
        "GET",
        searchQueryHandler(
          page,
          records_per_page,
          currentSort.sortBy,
          currentSort.order,
          "",
          ""
        )
      );
    }
    document.title = "View Promotion Plan - Tasky";
  }, [records_per_page]);

  useEffect(() => {
    if (response) {
      const filtdata = response.data.map((it) => {
        return {
          _id: it._id,
          createdAt: it.createdAt,
          description: it.description,
          name: it.name,
          amount: it.amount,
          isActive: it?.is_active,
          promotion_days: it.promotion_days,
          categories: it?.category?.name,
          total_current_subscribers: it?.totalCurrentSubscribers,
          total_suscriber: it?.totalSubscribers,
          subcategory: it?.subcategory?.name,
        };
      });
      setCms(filtdata);
      setTotalDocuments((prev) => response.totalDocuments ?? prev);
    }
  }, [response]);

  useEffect(() => {
    if (responseChangeStatus) {
      const { id, status } = responseChangeStatus;
      const newDataList = [...cms];

      const indexToChange = newDataList.findIndex((list) => list._id == id);
      newDataList[indexToChange].isActive = status;

      toast.success("Customer's status has been changed successfully.");
      setCms(newDataList);
    }
  }, [responseChangeStatus]);

  useEffect(() => {
    if (responseDelete) {
      const { id } = responseDelete;
      let oldCms = [...cms];
      oldCms = oldCms.filter((cms) => cms._id != id);
      setCms(oldCms);
      toast.success("Plan has been deleted successfully.");
    }
  }, [responseDelete]);

  const fetchMoreData = ({ selected }) => {
    setCms([]);
    const { name, amount, isActive, promotion_days, category, subcategory } =
      getValues();

    setPage(selected + 1);
    request(
      "GET",
      searchQueryHandler(
        selected + 1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        name,
        amount,
        isActive,
        category,
        subcategory,
        promotion_days
      )
    );
  };

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: "You want to delete this cms?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `${apiName}/delete/promotion-plan/${id}`);
      } else if (result.isDismissed) {
      }
    });
  };

  const onSearchHandler = (data) => {
    const { name } = data;
    request(
      "GET",
      searchQueryHandler(
        1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        name
      )
    );
    setPage(1);
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("name");

    request(
      "GET",
      searchQueryHandler(
        1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        "",
        ""
      )
    );
    setPage(1);
  };

  const perPageChangeHandler = (event) => {
    const { name, amount, isActive, promotion_days, category, subcategory } =
      getValues();
    request(
      "GET",
      searchQueryHandler(
        1,
        event.target.value,
        currentSort.sortBy,
        currentSort.order,
        name,
        amount,
        isActive,
        category,
        subcategory,
        promotion_days
      )
    );
    setPage(1);
    setPerPage(event.target.value);
  };

  const sortingHandler = (sortBy) => {
    if (sortBy === "description") {
      return;
    }

    const {} = getValues();

    if (currentSort.sortBy == sortBy) {
     
      const newOrder = currentSort.order === "asc" ? "desc" : "asc";
      request("GET", searchQueryHandler(page, perPage, sortBy, newOrder));
      setCurrentSort({ sortBy, order: newOrder });
    } else {
     
      const newOrder = currentSort.order === "asc" ? "desc" : "asc";
      request("GET", searchQueryHandler(page, perPage, sortBy, newOrder));
      setCurrentSort({ sortBy, order: newOrder });
    }
  };

  const changeStatusHandler = (id) => {
    const data = cms.find((list) => list._id == id);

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
        requestChangeStatus(
          "PUT",
          `${apiName}/promotion/planchange_status/${id}`,
          {
            status,
          }
        );
      } else if (result.isDismissed) {
      }
    });
  };

  const InputFields = [
    {
      label: "Name",
      name: "name",
    },
  ];

  return (
    <div
      className="content d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Promotion Plans"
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
                        getValues()?.name
                      )}`}
                      target="_blank"
                      className="btn btn-primary mr-2"
                    >
                      Export
                    </a>

                    {/* {((roleId === 2 && !!permission["3_2"]) || roleId == 1) && ( */}
                    <Link to="/add-promotion-plan" className="btn btn-primary">
                      Add New Plan
                    </Link>
                    {/* )} */}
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
                      mainData={cms}
                      tableHeading={Object.keys(OBJ_TABLE)}
                      tableData={Object.values(OBJ_TABLE)}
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
                          to: "/promotionPlan/info",
                          name: "View",
                          title: "View Subscriber History",
                          key: "12_3",
                        },
                        {
                          isLink: true,
                          to: "/edit-promotion-plan",
                          name: "Edit",
                          key: "12_3",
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
                      dontShowSort={["description"]}
                    />

                  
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

export default ViewAllPromotion_Plan;
