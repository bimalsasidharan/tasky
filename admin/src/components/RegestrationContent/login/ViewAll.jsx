"use client";
import React, { useEffect, useState } from "react";
import useRequest from "../../../hooks/useRequest";
import Table from "../../Table/Table";
import { API } from "../../../constant/api";
import { MdOutlineImageNotSupported } from "react-icons/md";
import { SearchInput, SearchSubmitButton } from "../../Form/Form";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Pagination from "../../Pagination/Pagination";
import Breadcrumb from "../../Breadcrumb/Breadcrumb";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import { toast } from "react-toastify";

const OBJ_TABLE = {
  title: "title",
  Description: "description",
};

const LoginContentViewall = (props) => {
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
    setDataList([]);
    request(
      "GET",
      `regestration-text/get-section-admin?key=${props.match.params.key}&language_Id=en`
    );


    if(props?.match?.params?.key == "login"){
      document.title = "Login Content - Tasky";
    }else if(props?.match?.params?.key == "signup"){
      document.title = "Signup Content - Tasky";
    }else if(props?.match?.params?.key == "otp"){
      document.title = "OTP Content - Tasky";
    }else if(props?.match?.params?.key == "role"){
      document.title = "Role Content - Tasky";
    }else if(props?.match?.params?.key == "resetpassword"){
      document.title = "Reset Password Content - Tasky";
    }else if(props?.match?.params?.key == "forgotpassword"){
      document.title = "Forgot Password Content - Tasky";
    }else{
      document.title = "All Images - Tasky";
    }
  }, [props.match.params.key]);

  useEffect(() => {
    if (response) {
     
      if (!dataList.length) {
     
        setDataList(response?.data?.data);
      }
  
    }
  }, [response]);

  useEffect(() => {
    if (responseDelete) {
      toast.success("delete successfully");
      setDataList([]);
      request(
        "GET",
        `regestration-text/get-section-admin?key=${props.match.params.key}&language_Id=en`
      );
    }
  }, [responseDelete]);

  const onSearchHandler = (data) => {
    let { name } = getValues();

    if (name) setSearch(name);

    setPage(1);
  };

  const onResetHandler = (e) => {
    e.preventDefault();
    resetField("name");
    setSearch("");
    setPage(1);
  };

  useEffect(() => {
  }, [search]);

  const deleteHandler = (id) => {
    MySwal.fire({
      title: "Are you sure?",
      text: `You want to delete this ${title}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        requestDelete("DELETE", `regestration-text//delete-section`, {
          id,
          key: props.match.params.key,
        });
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
  let title =
    props.match.params.key == "login"
      ? "Login Content"
      : props.match.params.key == "signup"
      ? "Signup Content"
      : props.match.params.key == "otp"
      ? "OTP Content"
      : props.match.params.key == "role"
      ? "Role Content"
      : props.match.params.key == "resetpassword"
      ? "Reset Password Content"
      : props.match.params.key == "forgotpassword"
      ? "Forgot Password Content"
      : "";
  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb title={title} links={[{ to: "/", name: "Dashboard" }]} />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="row">
            <div className="col-12">
              <div className="card card-custom card-stretch card-shadowless">
                <div className="card-header">
                  <div className="card-title"></div>
                  <div className="card-toolbar">
                   

                    {((roleId === 2 && !!permission["2_2"]) || roleId == 1) && (
                      <Link
                        to={`/auth-content-add/${props.match.params.key}`}
                        className="btn btn-primary"
                      >
                        Add New {title}
                      </Link>
                    )}
                  </div>
                </div>
                <div className="card-body">
                  <div
                    className="accordion accordion-solid accordion-toggle-plus"
                    id="accordionExample6"
                  >
                    
                  </div>
                  <div className="dataTables_wrapper ">
                    <Table
                      currentSort={currentSort}
                      mainData={dataList ?? []}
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
                          to: `/auth-content-edit/${props.match.params.key}`,
                          name: "Edit",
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

export default LoginContentViewall;
