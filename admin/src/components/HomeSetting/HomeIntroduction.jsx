import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Input, SubmitButton } from "../Form/Form";
import { SubInput, SubTab } from "../Cms/TabNInput";
import useRequest from "../../hooks/useRequest";
import { toast } from "react-toastify";
import { fetchHomeData } from "../../store/home/action";
import { Link, useHistory } from "react-router-dom";
import { BASEURL } from "../../constant/api";
const HomeIntroduction = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
    control,
    setError,
  } = useForm();
  const dispatch = useDispatch();
  const { data } = useSelector((state) => state.home);
  const [homeIntro, setHomeIntro] = useState(
    data && data[0]?.home_introduction?.content[0]
  );

  const [selectedLanguage, setSelectedLanguage] = useState("");
  const { languages } = useSelector((state) => state.setting);
  const [imgPreview1, setImgPreview1] = useState(
    data && BASEURL.PORT + "/" + data[0]?.home_introduction?.image1
  );
  const [imgPreview2, setImgPreview2] = useState(
    data && BASEURL.PORT + "/" + data[0]?.home_introduction?.image2
  );
  const [imgPreview3, setImgPreview3] = useState(
    data && BASEURL.PORT + "/" + data[0]?.home_introduction?.image3
  );
  const { response, request } = useRequest();

  useEffect(() => {
    if (response) {
      dispatch(fetchHomeData(response?.data));
      toast.success(response.message);
    }
  }, [response]);

  const onSubmit = (data) => {
    if (!imgPreview1 || !imgPreview2 || !imgPreview3) {
      if (!imgPreview1) {
        setError("image1", {
          type: "required",
          message: "Image one is required",
        });
      }
      if (!imgPreview2) {
        setError("image2", {
          type: "required",
          message: "Image two is required",
        });
      }
      if (!imgPreview3) {
        setError("image3", {
          type: "required",
          message: "Image three is required",
        });
      }
      return;
    }


    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("language_Id", data.language_Id);
    if (data?.image1[0]) {
      Object.values(data?.image1).map((file) => {
        formData.append("image1", file);
      });
    }
    if (data?.image2[0]) {
      Object.values(data?.image2).map((file) => {
        formData.append("image2", file);
      });
    }
    if (data?.image3[0]) {
      Object.values(data?.image3).map((file) => {
        formData.append("image3", file);
      });
    }

    request("POST", "admin/home/home-introduction", formData);
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const selectedImages = [];
    const selectedPreviewImages = [];

    if (selectedFiles.length > 3) {
      alert("You can only upload up to 3 images.");
      return;
    }

    let previewarr = selectedFiles.map((file) => {
      return URL.createObjectURL(file);
    });
    setImgPreview1(previewarr);
  };

  const displayImageHandler = (e) => {
    if (e.target.name === "image1") {
      setImgPreview1(URL.createObjectURL(e.target.files[0]));
    }
    if (e.target.name === "image2") {
      setImgPreview2(URL.createObjectURL(e.target.files[0]));
    }
    if (e.target.name === "image3") {
      setImgPreview3(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleRemoveMedia = (e) => {
    if (e.target.name === "image1") {
      setImgPreview1("");
      setValue("image1", "");
    }
    if (e.target.name === "image2") {
      setImgPreview2("");
      setValue("image2", "");
    }
    if (e.target.name === "image3") {
      setValue("image3", "");
      setImgPreview3("");
    }
  };

  const InputFields = [
    {
      Component: Input,
      label: "Title",
      type: "text",
      name: "title",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: false },
    },

    {
      Component: Input,
      label: "Sub Title",
      type: "text",
      name: "description",
      registerFields: {
        required: true,
      },
      inputData: { readOnly: false },
    },
  ];

  const ImageInputFields = [
    {
      Component: Input,
      label: "Image one",
      type: "file",
      name: "image1",
      registerFields: {
        required: false,
        setValueAs: (v) => v.trim(),
      },
      registerFieldsFeedback: {
        // pattern: "The zip code field must be a valid zip code.",
      },
      handleMedia: displayImageHandler,
      isMedia: true,
      accept: ".png, .jpg, .jpeg",
      control,
      children: imgPreview1 && (
        <>
          <img
            src={imgPreview1}
            width={150}
            height={100}
            alt=""
            style={{ cursor: "pointer", marginBottom: "10px" }}
            data-fancybox
          />
          <Link
            to="#"
            name="image1"
            onClick={handleRemoveMedia}
            className="mx-3"
          >
            Remove
          </Link>
        </>
      ),
    },
    {
      Component: Input,
      label: "Image Two",
      type: "file",
      name: "image2",
      registerFields: {
        required: false,
        setValueAs: (v) => v.trim(),
      },
      registerFieldsFeedback: {
        // pattern: "The zip code field must be a valid zip code.",
      },
      handleMedia: displayImageHandler,
      isMedia: true,
      accept: ".png, .jpg, .jpeg",
      control,
      children: imgPreview2 && (
        <>
          <img
            src={imgPreview2}
            width={150}
            height={100}
            alt=""
            style={{ cursor: "pointer", marginBottom: "10px" }}
            data-fancybox
          />
          <Link
            name="image2"
            to="#"
            onClick={handleRemoveMedia}
            className="mx-3"
          >
            Remove
          </Link>
        </>
      ),
    },
    {
      Component: Input,
      label: "Image Three",
      type: "file",
      name: "image3",
      registerFields: {
        required: false,
        setValueAs: (v) => v.trim(),
      },
      registerFieldsFeedback: {
        // pattern: "The zip code field must be a valid zip code.",
      },
      handleMedia: displayImageHandler,
      isMedia: true,
      accept: ".png, .jpg, .jpeg",
      control,
      children: imgPreview3 && (
        <>
          <img
            src={imgPreview3}
            width={150}
            height={100}
            alt=""
            style={{ cursor: "pointer", marginBottom: "10px" }}
            data-fancybox
          />
          <Link
            to="#"
            name="image3"
            onClick={handleRemoveMedia}
            className="mx-3"
          >
            Remove
          </Link>
        </>
      ),
    },
  ];

  useEffect(() => {
    if (homeIntro) {
      setValue("description", homeIntro.description);
      setValue("title", homeIntro.title);
    }
  }, [homeIntro, setValue]);

  useEffect(() => {
    if (languages.length) {
      setValue("language_Id", languages[0]?._id);
    }
  }, [languages, setValue]);

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="card card-custom gutter-b">
          <div className="card-header">
            <h3 className="card-title">Home Introduction</h3>
          </div>
          <div className="card-body">
            <div className="row">
              {/* <label>Image</label>
              <input
                type="file"
                {...register("image", {
                  required: false,
                  onChange: handleImageChange,
                })}
                accept="image/*"
                multiple
                name="image"
                className="form-control form-control-solid form-control-lg"
              />

              <div className="d-flex">
                {imgPreview &&
                  imgPreview?.map((it) => {
                    return <img alt="" className="imageMedia" src={it} />;
                  })}
              </div> */}

              {ImageInputFields.map((input, index) => (
                <input.Component
                  key={index}
                  {...input}
                  errors={errors}
                  register={register}
                />
              ))}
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
                          data[0]?.home_introduction?.content.filter((it) => {
                           
                            if (it.language_Id == id) {
                              return it;
                            }
                          });
                        setValue("language_Id", id);
                        setHomeIntro(filtdata.length ? filtdata[0] : {});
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
    </>
  );
};

export default HomeIntroduction;
