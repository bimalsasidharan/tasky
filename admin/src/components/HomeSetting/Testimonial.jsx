"use client";
import React, { useEffect, useState } from "react";
import useRequest from "../../hooks/useRequest";
import Table from "../Table/Table";
import { API } from "../../constant/api";
import { MdOutlineImageNotSupported } from "react-icons/md";
import { SearchInput, SearchSubmitButton } from "../Form/Form";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Pagination from "../Pagination/Pagination";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom/cjs/react-router-dom.min";

const OBJ_TABLE = {
  "Profile Image": "image",
  Name: "name",
  Description: "description",
  Rating: "rating",
  status: "isActive",
};

const Testimonial = () => {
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
  const { request, response } = useRequest();
  const { request: requestDelete, response: responseDelete } = useRequest();
  const [totalDocuments, setTotalDocuments] = useState(10);
  const [dataList, setDataList] = useState([]);
  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(0);
  const [page, setPage] = useState(1);
  const [currentSort, setCurrentSort] = useState({
    sortBy: "registered on",
    order: "desc",
  });

  const { roleId, permission } = useSelector((state) => state.auth);
  const { records_per_page } = useSelector((state) => state.setting);

  useEffect(() => {
    if (records_per_page) {
      setPerPage(records_per_page);
      request("GET", `admin/testimonial/all?page=${page}&limit=${perPage}`);
    }
  }, []);

  useEffect(() => {
    if (response) {
      const newdata = response.data.data.map((it) => {
        return {
          _id: it?._id,
          name: it?.content[0]?.name,
          rating: it?.content[0]?.rating,
          image: it?.image,
          isActive: it?.is_active,
          description: it?.content[0]?.description,
        };
      });
      setDataList(newdata);
      setTotalDocuments((prev) => response.data?.totalDocuments ?? prev);
    }
  }, [response]);

  useEffect(() => {
    if (responseDelete) {
      request("GET", `admin/testimonial/all?page=${page}&limit=${perPage}`);
    }
  }, [responseDelete]);

  const fetchMoreData = ({ selected }) => {
    setPage(selected + 1);
    request(
      "GET",
      `admin/testimonial/all?page=${selected + 1}&limit=${perPage}`
    );
  };

  const perPageChangeHandler = (event) => {
    setPage(1);

    setPerPage(event.target.value);

    request("GET", `admin/testimonial/all?page=1&limit=${event.target.value}`);
  };

  const onSearchHandler = (data) => {
    let { name } = getValues();

    if (name) setSearch(name);

    setPage(1);
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("name");
    setSearch("");
    request("GET", `admin/testimonial/all?page=${page}&limit=${perPage}`);
    setPage(1);
  };

  useEffect(() => {
    request(
      "GET",
      `admin/testimonial/all?name=${search}&page=${page}&limit=${perPage}`
    );
  }, [search]);

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: "You want to delete this company?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `admin/testimonial/delete/${id}`);
      } else if (result.isDismissed) {
      }
    });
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
        title={"Testimonial"}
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
                      <Link to="/testimonial/add" className="btn btn-primary">
                        Add New Testimonial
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
                      mainData={dataList}
                      tableHeading={Object.keys(OBJ_TABLE)}
                      tableData={Object.values(OBJ_TABLE)}
                      renderAs={{
                        image: (value, id, data) =>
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
                          isLink: true,
                          to: `/testimonial/edit`,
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

export default Testimonial;
