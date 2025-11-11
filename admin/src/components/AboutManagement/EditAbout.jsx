import { CKEditor } from "ckeditor4-react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Input, SubmitButton } from "../Form/Form";
import { SubInput, SubTab } from "../Cms/TabNInput";
import useRequest from "../../hooks/useRequest";
import { toast } from "react-toastify";
import { fetchHomeData } from "../../store/home/action";
import { useParams } from "react-router";
import { API } from "../../constant/api";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";

const EditAbout = (props) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    reset,
    setError,
    clearErrors,
  } = useForm();

  const { data } = useSelector((state) => state.home);
  const [aboutdata, setaboutdata] = useState({});
  const [aboutAlldata, setaboutAlldata] = useState([]);
  const [imgPreview, setImgPreview] = useState("");
  const { languages } = useSelector((state) => state.setting);
  const [index, setindex] = useState(null);
  const [description, setDescription] = useState("");
  const { response, request } = useRequest();
  const { response: editresponse, request: editrequest } = useRequest();
  const dispatch = useDispatch();
  const history = useHistory();

  const InputFields = [
    {
      Component: Input,
      label: "title",
      type: "text",
      name: "title",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: false },
    },
  ];

  useEffect(() => {
    request("GET", `about/get-one/${props?.match?.params?.id}`);
  }, []);

  useEffect(() => {
    if (response) {
      setImgPreview(`${API.PORT}/${response?.data?.image}`);
      setaboutAlldata(response?.data);
      setaboutdata(response?.data?.content[0]);
    }
  }, [response]);

  useEffect(() => {
    if (aboutdata) {
      setValue("description", aboutdata.description);
      setDescription(aboutdata.description);
      setValue("title", aboutdata.title);
    }
  }, [aboutdata]);

  useEffect(() => {
    if (languages.length) {
      setValue("language_Id", languages[0]?._id);
    }
  }, [languages, setValue]);

  const displayImageHandler = (e) => {
    setImgPreview(URL.createObjectURL(e.target.files[0]));
  };

  const onSubmit = (data) => {

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("language_Id", data.language_Id);
    formData.append("id", props?.match?.params?.id);

    if (data?.image[0]) {
      formData.append("image", data.image[0]);
    }
    editrequest("POST", "about/edit-content", formData);
  };
  useEffect(() => {
    if (editresponse) {
      setImgPreview(`${API.PORT}/${editresponse?.data?.image}`);
      setaboutAlldata(editresponse?.data);
      toast.success("Updated successfully");
      history.push("/about");
    }
  }, [editresponse]);

  return (
    <>
      <div
        className="content  d-flex flex-column flex-column-fluid"
        id="kt_content"
      >
        <Breadcrumb
          title="Edit About Us Content"
          links={[
            { to: "/", name: "Dashboard" },
            {
              to: { pathname: "/about" },
              name: "Back To About Management",
            },
          ]}
        />

        <div className="d-flex flex-column-fluid">
          <div className=" container ">
            <div className="card card-custom ">
              <div class="card-header">
                <h3 class="card-title">Edit About Us Content</h3>
              </div>

              <div className="card-body">
                <div className="row">
                  <div className="col-xl-12">
                    <form>
                      <div className="card card-custom gutter-b">
                        <div className="card card-custom gutter-b">
                          <div className="card-body">
                            <div className="row">
                              <label>{"Image"} </label>
                              <input
                                type={"file"}
                                {...register("image", {
                                  required: false,
                                  onChange: displayImageHandler,
                                })}
                                name={"image"}
                                className={`form-control form-control-solid form-control-lg "
                    
                  }`}
                              />
                              <div className="d-flex">
                                {imgPreview && (
                                  <img
                                    alt=""
                                    className="imageMedia"
                                    src={`${imgPreview}`}
                                  />
                                )}
                              </div>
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
                                      setDescription("");

                                      const filtdata =
                                        aboutAlldata?.content?.filter(
                                          (it, i) => {
                                            if (it.language_Id == id) {
                                              setindex(i);
                                              return it;
                                            }
                                          }
                                        );
                                      setValue("language_Id", id);
                                    
                                      setaboutdata(filtdata[0]);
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
                                {InputFields.map((Input, index) => (
                                  <Input.Component
                                    key={index}
                                    {...Input}
                                    errors={errors}
                                    register={register}
                                  />
                                ))}

                                <div className="form-group">
                                  <label>
                                    Description{" "}
                                    <span className="text-danger">*</span>
                                  </label>

                                  <div
                                    className={`${
                                      errors.description && "is-invalid"
                                    }`}
                                  >
                                    {description && (
                                      <CKEditor
                                        initData={getValues("description")}
                                        editorUrl="https://cdn.ckeditor.com/4.22.1/standard/ckeditor.js"
                                        {...register("description", {
                                          required: "This Field Required",
                                        })}
                                        name={"description"}
                                       
                                        onChange={({ editor }) => {
                                          const data = editor.getData();
                                          setValue("description", data);
                                          trigger("description");
                                        }}
                                      />
                                    )}
                                  </div>

                                  {errors.description && (
                                    <div className="invalid-feedback">
                                      Description is required
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-xl-12"></div>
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

export default EditAbout;
