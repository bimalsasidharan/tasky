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
import moment from "moment";

const OBJ_TABLE = {
  name: "name",
  email: "email",
  "phone number": "phone",
  "current status": "current_status",
  "active on": "active_on",
  "renew On": "renew_on",
};
const apiName = "admin";

const searchQueryHandler = (
  plan_id,
  page,
  per_page,
  sortBy,
  order,
  name = " ",
  email = " ",
  phone = " ",
  current_status = " ",
  active_on = "",
  renew_on = " ",
  createdAt
) => {
  sortBy =
    sortBy.length > 0
      ? sortBy === "createdAt"
        ? "createdAt"
        : sortBy
      : "createdAt";
  name = name ? name : "";
  order = order.length > 0 ? order : "asc";
  return `${apiName}/planinfo/allSubscriberTakePlan?plan_id=${plan_id}&page=${page}&type=${"subscription"}
  &per_page=${per_page}&sortBy=${sortBy}&order=${order}&name=${name}
  &email=${email}&phone=${phone}&current_status=${current_status}
  &active_on=${active_on}&renew_on=${renew_on}`;
};

const ViewOneSubscription = (props) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    resetField,
    getValues,
  } = useForm();
  const { id } = props.match.params;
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

  const { request, response } = useRequest();
  const { request: requestDelete, response: responseDelete } = useRequest();

  useEffect(() => {
    if (records_per_page) {
      setPerPage(records_per_page);
      request(
        "GET",
        searchQueryHandler(
          id,
          page,
          records_per_page,
          currentSort.sortBy,
          currentSort.order,
          "",
          ""
        )
      );
    }
    document.title = "View Subscription Plan - Tasky";
  }, [records_per_page]);

  useEffect(() => {
    if (response) {
      const filtdata = response.data.map((it) => {
        return {
          _id: it._id,
          name: it?.user?.fullName,
          email: it?.user?.email,
          phone: it?.user?.contact,
          current_status: it?.status,
          active_on: moment(it?.purchase_date).format("MM/DD/YYYY"),
          renew_on: moment(it?.expiry_date).format("MM/DD/YYYY"),
          createdAt: it.createdAt,
        };
      });
      setCms(filtdata);
      setTotalDocuments((prev) => response.totalDocuments ?? prev);
    }
  }, [response]);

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
    const {
      name,
      email,
      phone,
      current_status,
      active_on,
      renew_on,
      createdAt,
    } = getValues();

    setPage(selected + 1);
    request(
      "GET",
      searchQueryHandler(
        id,
        selected + 1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        name,
        email,
        phone,
        current_status,
        active_on,
        renew_on,
        createdAt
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
        requestDelete("DELETE", `${apiName}/delete/subscription-plan/${id}`);
      } else if (result.isDismissed) {
      }
    });
  };

  const onSearchHandler = (data) => {
    const {
      name,
      email,
      phone,
      current_status,
      active_on,
      renew_on,
      createdAt,
    } = data;
    request(
      "GET",
      searchQueryHandler(
        id,
        1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        name,
        email,
        phone,
        current_status,
        active_on,
        renew_on,
        createdAt
      )
    );
    setPage(1);
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("name");
    resetField("email");
    resetField("phone");

    request(
      "GET",
      searchQueryHandler(
        id,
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
    const {
      name,
      email,
      phone,
      current_status,
      active_on,
      renew_on,
      createdAt,
    } = getValues();
    request(
      "GET",
      searchQueryHandler(
        id,
        1,
        event.target.value,
        currentSort.sortBy,
        currentSort.order,
        name,
        email,
        phone,
        current_status,
        active_on,
        renew_on,
        createdAt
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
      request("GET", searchQueryHandler(id, page, perPage, sortBy, newOrder));
      setCurrentSort({ sortBy, order: newOrder });
    } else {
      request("GET", searchQueryHandler(id, page, perPage, sortBy, "desc"));
      setCurrentSort({ sortBy, order: "desc" });
    }
  };

  const InputFields = [
    {
      label: "Name",
      name: "name",
    },
    {
      label: "Email",
      name: "email",
    },
    {
      label: "Phone Number",
      name: "phone",
    },
  ];

  return (
    <div
      className="content d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="View Subscriber History"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/view-subscription-plan", name: "Back To Subscription Plans" },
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
                      onlyDate={{
                        createdAt: "date",
                        startDate: "dateTime",
                        endDate: "dateTime",
                      }}
                      dontShowSort={["description"]}
                    />

                    {perPage !== 0 && (
                      <Pagination
                        page={page}
                        totalDocuments={totalDocuments}
                        getNewData={fetchMoreData}
                        perPage={perPage}
                        defaultPerPage={records_per_page}
                        perPageChangeHandler={perPageChangeHandler}
                        currentDocLength={cms.length}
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

export default ViewOneSubscription;
