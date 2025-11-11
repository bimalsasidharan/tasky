import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { API } from "../../constant/api";

import useRequest from "../../hooks/useRequest";
import Pagination from "../Pagination/Pagination";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import Table from "../Table/Table";
import { SearchInput, SearchSubmitButton } from "../Form/Form";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import { addOneToDate } from "../../util/fn";

const OBJ_TABLE = {
  "Job Id": "job_id",
  Customer: "sender",
  provider: "receiver",
  amount: "amount",
  "Transaction Id": "transaction_id",
  "Refunded Amount": "refund_amount",
  "trasaction type": "key",
  status: "transaction_status",
  createdAt: "transaction_date",
};
const apiName = "admin";

const searchQueryHandler = (
  page,
  per_page,
  sortBy,
  order,
  customer,
  provider,
  job_id,
  transaction_id,
  status,
  dateFrom,
  dateTo
) => {
  sortBy =
    sortBy.length > 0
      ? sortBy === "createdAt"
        ? "createdAt"
        : sortBy
      : "createdAt";
  dateFrom = dateFrom ? dateFrom : "1970-01-01";

  dateTo = dateTo ? addOneToDate(new Date(dateTo)) : addOneToDate(new Date());


  order = order.length > 0 ? order : "asc";
  return `${apiName}/transaction/get-all?page=${page}&per_page=${per_page}&sortBy=${sortBy}&order=${order}
  &customer=${customer ?? ""}&provider=${
    provider ?? ""
  }&job_id=${encodeURIComponent(
    job_id ?? ""
  )}&transaction_id=${encodeURIComponent(transaction_id ?? "")}&status=${
    status ?? ""
  }&dateFrom=${dateFrom}&dateTo=${dateTo}`;
};

const ViewAllTransaction = (props) => {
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
  const [search, setSearch] = useState({});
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
          page,
          records_per_page,
          currentSort.sortBy,
          currentSort.order,
          "",
          ""
        )
      );
    }
    document.title = "View Transactions - Tasky";
  }, [records_per_page]);

  useEffect(() => {
    if (response) {
      const filtdata = response.data.map((it) => {
        return {
          _id: it._id,
          transaction_date: it.createdAt,
          receiver: it.provider ?? "-",
          sender: it.customerName ?? "-",
          amount: it.amount ,
          transaction_id: it.transaction_id ?? "-",
          job_id: it?.job_id ?? "-",
          key: it?.key == "other_transaction" ? "job payment" : (it?.key || "job payment"),
          transaction_status: it.status ?? "-",
          refund_amount: it?.refund_amount ,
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
      customer,
      provider,
      job_id,
      transaction_id,
      status,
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
        customer,
        provider,
        job_id,
        transaction_id,
        status,
        dateFrom,
        dateTo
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
    // name: "dateTo",
    const {
      customer,
      provider,
      job_id,
      transaction_id,
      status,
      dateFrom,
      dateTo,
    } = data;
    request(
      "GET",
      searchQueryHandler(
        1,
        perPage,
        currentSort.sortBy,
        currentSort.order,
        customer,
        provider,
        job_id,
        transaction_id,
        status,
        dateFrom,
        dateTo
      )
    );
    setSearch({
      sortBy: currentSort.sortBy,
      order: currentSort.order,
      customer,
      provider,
      job_id,
      transaction_id,
      status,
      dateFrom,
      dateTo,
    });
    setPage(1);
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("customer");
    resetField("provider");
    resetField("job_id");
    resetField("transaction_id");
    resetField("status");
    resetField("dateFrom");
    resetField("dateTo");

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
    const {
      customer,
      provider,
      job_id,
      transaction_id,
      status,
      dateFrom,
      transaction_status,
      dateTo,
    } = getValues();
    request(
      "GET",
      searchQueryHandler(
        1,
        event.target.value,
        currentSort.sortBy,
        currentSort.order,
        customer,
        provider,
        job_id,
        transaction_id,
        status,
        dateFrom,
        dateTo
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
      sortBy =
        sortBy == "Job Id"
          ? "job_id"
          : sortBy == "Transaction Id"
          ? "transaction_id"
          : sortBy == "Refunded Amount"
          ? "refund_amount"
          : sortBy;
      request(
        "GET",
        searchQueryHandler(
          page,
          perPage,
          sortBy == "Job Id"
            ? "job_id"
            : sortBy == "Transaction Id"
            ? "transaction_id"
            : sortBy == "Refunded Amount"
            ? "refund_amount"
            : sortBy,
          newOrder
        )
      );
      setCurrentSort({ sortBy, order: newOrder });
    } else {
      sortBy =
        sortBy == "Job Id"
          ? "job_id"
          : sortBy == "Transaction Id"
          ? "transaction_id"
          : sortBy == "Refunded Amount"
          ? "refund_amount"
          : sortBy;
      request("GET", searchQueryHandler(page, perPage, sortBy, "desc"));
      setCurrentSort({ sortBy, order: "desc" });
    }
  };

  const InputFields = [
    {
      label: "Customer",
      name: "customer",
    },
    {
      label: "Provider",
      name: "provider",
    },
    {
      label: "Job ID",
      name: "job_id",
    },
    {
      label: "Transaction ID",
      name: "transaction_id",
    },
    {
      label: "Status",
      name: "status",
      required: false,
      isSelectInput: true,
      children: [
        <option value={""}>Select Status</option>,
        <option value={"completed"}>Success</option>,
        <option value={"refunded"}>Refunded</option>,
        ,
      ],
    },
    {
      label: "Date From",
      name: "dateFrom",
      isDate: true,
    },
    {
      label: "Date To",
      name: "dateTo",
      isDate: true,
      otherRegisterFields: {
        manual: true,
        feedback: "'To Date' cannot be smaller than 'From Date'",
      },
    },
  ];

  return (
    <div
      className="content d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Transactions"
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

                    {/* {((roleId === 2 && !!permission["3_2"]) || roleId == 1) && ( */}

                    {/* )} */}

                    <a
                      href={`${API.PORT}/admin/transaction/export?sortBy=${
                        search.sortBy == "Job Id"
                          ? "job_id"
                          : search.sortBy == "Transaction Id"
                          ? "transaction_id"
                          : search.sortBy == "Refunded Amount"
                          ? "refund_amount"
                          : search.sortBy
                      }&order=${search?.order}
                      &customer=${search?.customer ?? ""}&provider=${
                        search?.provider ?? ""
                      }&job_id=${encodeURIComponent(
                        search?.job_id ?? ""
                      )}&transaction_id=${encodeURIComponent(
                        search?.transaction_id ?? ""
                      )}&status=${search?.status ?? ""}
                       &dateFrom=${
                         search?.dateFrom ? search?.dateFrom : "1970-01-01"
                       }&dateTo=${
                        search?.dateTo
                          ? addOneToDate(new Date(search?.dateTo))
                          : addOneToDate(new Date())
                      }`}
                      target="_blank"
                      className="btn btn-primary"
                    >
                      Export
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
                      links={[
                        {
                          isLink: true,
                          to: "/transaction/refund",
                          title: "Refund",
                          name: "Refund",
                          key: "12_3",
                        },
                      ]}
                      onlyDate={{
                        createdAt: "date",
                        startDate: "dateTime",
                        endDate: "dateTime",
                      }}
                      dontShowSort={["description" , "key"]}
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

export default ViewAllTransaction;
