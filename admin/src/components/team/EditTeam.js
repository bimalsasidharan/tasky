import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Input, SubmitButton } from "../Form/Form";
import { SubInput, SubTab } from "../Cms/TabNInput";
import useRequest from "../../hooks/useRequest";
import { toast } from "react-toastify";
import { fetchHomeData } from "../../store/home/action";
import { API } from "../../constant/api";
import Breadcrumb from "../Breadcrumb/Breadcrumb";

const EditTeam = (props) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm();
  const dispatch = useDispatch();
  const [categoryData, setcategoryData] = useState({});
  const [categoryAllData, setcategoryAllData] = useState({});

  const { response: getresponse, request: getrequest } = useRequest();
  const { response, request } = useRequest();
  const { data } = useSelector((state) => state.home);
  const [homeIntro, setHomeIntro] = useState(
    data[0]?.home_introduction?.content[0]
  );
  const [index, setindex] = useState(0);

  const [selectedLanguage, setSelectedLanguage] = useState("");
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview, setImgPreview] = useState(
    data[0]?.home_introduction.imageUrl
  );

  useEffect(() => {
    if (response) {
     
    }
  }, [response]);

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("language_Id", data.language_Id);
    formData.append("role", data.role);
    formData.append("id", props?.match?.params?.id);
    if (data.image[0]) {
      formData.append("image", data.image[0]);
    }

    request("PUT", `admin/team/edit-team`, formData);
  };
  useEffect(() => {
    getrequest("GET", `admin/team/get-oneteam/${props?.match?.params?.id}`);
  }, []);

  useEffect(() => {
    if (response?.status == true) {
      toast.success(response?.message);
      setImgPreview(`${API.PORT}/${response?.data?.image}`);
      setcategoryAllData(response?.data);
      setcategoryData(response?.data?.content[index]);
    } else {
      toast.error(response?.message);
    }
  }, [response]);

  useEffect(() => {
    if (getresponse) {
      setImgPreview(`${API.PORT}/${getresponse.data.image}`);
      setcategoryAllData(getresponse.data);
      setcategoryData(getresponse.data.content[0]);
    }
  }, [getresponse]);

  useEffect(() => {
    if (categoryData) {
      setValue("name", categoryData.name);
      setValue("role", categoryData.role);
    }
  }, [categoryData]);

  const InputFields = [
    {
      Component: Input,
      label: "name",
      type: "text",
      name: "name",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: false },
    },
    {
      Component: Input,
      label: "Role",
      type: "text",
      name: "role",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: false },
    },
  ];

  useEffect(() => {
    if (languages.length) {
      setValue("language_Id", languages[0]?._id);
    }
  }, [languages, setValue]);

  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
  };

  return (
    <>
      <div
        className="content  d-flex flex-column flex-column-fluid"
        id="kt_content"
      >
        <Breadcrumb
          title="Edit Our-Team"
          links={[
            { to: "/", name: "Dashboard" },
            {
              to: { pathname: "/our-team" },
              name: "Back To Our-Team",
            },
          ]}
        />

        <div className="d-flex flex-column-fluid">
          <div className=" container ">
            <div className="card card-custom ">
              <div class="card-header">
                <h3 class="card-title">Edit Our-Team</h3>
              </div>

              <div className="card-body">
                <div className="row">
                  <div className="col-xl-12">
                    <form onSubmit={handleSubmit(onSubmit)}>
                      <div className="card card-custom gutter-b">
                        <div className="card-body">
                          <div className="row">
                            <label>Image</label>
                            <input
                              type="file"
                              {...register("image", {
                                required: false,
                                onChange: displayImageHandler,
                              })}
                              name="image"
                              className="form-control form-control-solid form-control-lg"
                            />

                            <div className="d-flex">
                              {imgPreview && (
                                <img
                                  alt=""
                                  className="imageMedia"
                                  src={imgPreview}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="card-header card-header-tabs-line">
                          <div className="card-toolbar">
                            <ul
                              className="nav nav-tabs nav-tabs-space-lg nav-tabs-line nav-bold nav-tabs-line-3x"
                              role="tablist"
                            >
                              {languages.length > 0 &&
                                languages.map((lang, index) => (
                                  <SubTab
                                    onClick={function (id) {
                                      const filtdata =
                                        categoryAllData?.content?.filter(
                                          (it, i) => {
                                         
                                            if (it.language_Id == id) {
                                              setindex(i);
                                              return it;
                                            }
                                          }
                                        );
                                      setValue("language_Id", id);
                                      setcategoryData(filtdata[0]);
                                    }}
                                    key={index}
                                    name={lang.name}
                                    index={index}
                                    image={lang?.image}
                                    id={lang._id}
                                  />
                                ))}
                            </ul>
                          </div>
                        </div>

                        <div className="card-body px-0">
                          <div className="tab-content px-10">
                            <div className="card-body">
                              <div className="row">
                                {InputFields.map((input, index) => (
                                  <input.Component
                                    key={index}
                                    {...input}
                                    errors={errors}
                                    register={register}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>

                          <SubmitButton
                            handleSubmit={handleSubmit}
                            onSubmit={onSubmit}
                            name="Update"
                            pxClass="px-10"
                          />
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditTeam;
