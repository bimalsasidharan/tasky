import { CKEditor } from "ckeditor4-react";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Input, SubmitButton } from "../Form/Form";
import { SubInput, SubTab } from "../Cms/TabNInput";
import useRequest from "../../hooks/useRequest";
import { toast } from "react-toastify";
import { fetchHomeData } from "../../store/home/action";

const ReferEarnSection = () => {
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
  const [referearn, setreferearn] = useState(data[0]?.referEarn?.content[0]);
  const [imgPreview, setImgPreview] = useState(data[0]?.referEarn.imageUrl);
  const { languages } = useSelector((state) => state.setting);

  const [description, setDescription] = useState("");
  const { response, request } = useRequest();
  const dispatch = useDispatch();
  useEffect(() => {
    if (response) {
      dispatch(fetchHomeData(response?.data));
      toast.success(response.message);
    }
  }, [response]);

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("language_Id", data.language_Id);

    if (data.image[0]) {
      formData.append("image", data.image[0]);
    }

    request("POST", "admin/home/refer-earn", formData);
  };

  const InputFields = [
    {
      Component: Input,
      label: "title",
      type: "text",
      name: "title",
      registerFields: {
        required: true,
        // disabled: true,
      },
      inputData: { readOnly: false },
    },
  ];

  useEffect(() => {
    if (referearn) {
      setDescription(referearn.description);
      setValue("description", referearn.description);

      setValue("title", referearn.title);
    }
  }, [referearn]);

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
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="card card-custom gutter-b">
          <div class="card-header">
            <h3 class="card-title">Refer Earn Section</h3>
          </div>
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
                      // data-fancybox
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
                        const filtdata = data[0]?.referEarn?.content.filter(
                          (it) => {
                          
                            if (it.language_Id == id) {
                              return it;
                            }
                          }
                        );
                        setValue("language_Id", id);
                        setreferearn(filtdata.length ? filtdata[0] : {});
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
                      Description <span className="text-danger">*</span>
                    </label>

                    <div className={`${errors.description && "is-invalid"}`}>
                      {description && (
                        <CKEditor
                          initData={getValues("description")}
                          {...register("description")}
                          name={"description"}
                         
                          onChange={({ editor }) => {
                            const data = editor.getData();
                            setValue("description", data);
                            trigger("description");
                          }}
                        />
                      )}
                    </div>

                    {errors.description?.type === "required" && (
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
    </>
  );
};

export default ReferEarnSection;
