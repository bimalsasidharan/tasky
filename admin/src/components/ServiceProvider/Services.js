import React, { useEffect, useMemo, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import Select from "react-select";
import { MultiSelect } from "react-multi-select-component";
import { useSelector } from "react-redux";
import { LABELS, MY_PROFILE_CONTENT, ERR_MESSAGE } from "@/utils/constant";
import { removeElement } from "@/utils/helper";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import toast from "react-hot-toast";
import Loader from "../Loader";



function Services({ info }) {
  const { category } = useSelector((state) => state.category);
  const [subcategories, setsubcategories] = useState({});
  const { request, response, loading } = useRequest();
  const [cateindex, setcateIndex] = useState(null);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const defaultValues = useMemo(() => {
    if (info?.length) {
      let defaultdata = info.map((it) => {
        return {
          category: {
            value: it?.category?._id,
            label: it?.category?.content.find(
              (val) => val.language_Id === selected_languageCode
            )?.name,
          },
          subcategory: it?.subCategory.map((val) => {
            return {
              value: val?._id,
              label: val?.content.find(
                (val1) => val1.language_Id === selected_languageCode
              )?.name,
            };
          }),
          price: it?.price,
        };
      });
   

      return { items: defaultdata };
    }
  }, [info, selected_languageCode]);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues,
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });
  const { request: subcategoryRequest, response: subcategoryResponse } =
    useRequest();

  const onSubmit = (data) => {
    const payload = data?.items?.map((it) => {
      return {
        category: it?.category?.value,
        subCategory: it?.subcategory?.map((val) => val?.value),
        price: it?.price,
      };
    });
    request("POST", apis.ADD_SERVICE_INFO, {
      services: payload,
    });
  };

  const categoryOptions = [
    { value: "option1", label: "Option 1" },
    { value: "option2", label: "Option 2" },
  ];

  const multiSelectOptions = [
    { value: "option1", label: "Option 1" },
    { value: "option2", label: "Option 2" },
    { value: "option3", label: "Option 3" },
  ];

  const fetchSubcategory = (cate_id) => {
    subcategoryRequest(
      "GET",
      `${apis.FETCH_SUBCATEGORY}?category_id=${cate_id}`
    );
  };

  
  useEffect(() => {
    if (subcategoryResponse) {
      let defaultdata = subcategoryResponse?.data?.map((it) => {
        return {
          value: it?._id,
          label: it?.content.find(
            (val) => val.language_Id === selected_languageCode
          )?.name,
        };
      });
      setsubcategories((pre) => ({ ...pre, [cateindex]: defaultdata }));
    }
  }, [subcategoryResponse, selected_languageCode]);

  const categories = useMemo(() => {
    if (category) {
      return category?.map((it) => {
        return {
          value: it?._id,
          label: it?.content.find(
            (val) => val.language_Id === selected_languageCode
          )?.name,
        };
      });
    } else {
      return [];
    }
  }, [category, selected_languageCode]);

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        toast.success(response?.message);
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);

  return (
    <>
      {loading && <Loader />}

      <div className="dash-whiteBox ">
        <form onSubmit={handleSubmit(onSubmit)} className="form_inputBlock ">
          <div className="container">
            {fields.map((field, index) => (
              <div
                key={field.id}
                style={{ marginBottom: "1rem" }}
                className="row"
              >
                <div className="form_categoryBox">
                  <div className="row row-class">
                    <div className="col-sm-12 col-xl-4">
                      <div className="form-group">
                        <label className="form-label">
                          {LABELS[selected_languageCode]?.CATEGORY}
                        </label>

                        <Controller
                          name={`items[${index}].category`}
                          control={control}
                          rules={{ required: "This field is required" }}
                          render={({ field }) => (
                            <Select
                              {...field}
                              options={categories}
                              onChange={(selectedOption) => {
                                setcateIndex(index);
                                setValue(`items[${index}].subcategory`, []);
                                fetchSubcategory(selectedOption?.value);
                                field.onChange(selectedOption);
                              }}
                            />
                          )}
                        />
                      </div>
                      {errors?.items && errors?.items[index]?.category && (
                        <p style={{ color: "red" }}>
                          {errors?.items[index]?.category.message}
                        </p>
                      )}
                    </div>

                    <div className="col-sm-12 col-xl-4">
                      <div className="form-group">
                        <label className="form-label">
                          {LABELS[selected_languageCode]?.SUBCATEGORY}
                        </label>
                        <Controller
                          name={`items[${index}].subcategory`}
                          control={control}
                          rules={{
                            validate: (value) =>
                              value.length > 0 || "This field is required",
                          }}
                          render={({ field }) => (
                            <MultiSelect
                              {...field}
                              options={subcategories[index] ?? []}
                              value={field.value}
                              onChange={(selectedOptions) =>
                                field.onChange(selectedOptions)
                              }
                            />
                          )}
                        />
                      </div>
                      {errors?.items && errors?.items[index]?.subcategory && (
                        <p style={{ color: "red" }}>
                          {errors?.items[index]?.subcategory.message}
                        </p>
                      )}
                    </div>

                    <div className="col-sm-12 col-xl-4">
                      <div className="form-group">
                        <label className="form-label">
                          {LABELS[selected_languageCode]?.PRICE}
                        </label>
                        <Controller
                          name={`items[${index}].price`}
                          control={control}
                          rules={{ required: "This field is required" }}
                          render={({ field }) => (
                            <input
                              className="form-control border-input"
                              {...field}
                              type="text"
                              placeholder="Enter price"
                            />
                          )}
                        />
                      </div>
                      {errors?.items && errors?.items[index]?.price && (
                        <p style={{ color: "red" }}>
                          {errors?.items[index]?.price.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <a
                    href="#!"
                    onClick={() => {
                      remove(index);
                      setsubcategories(removeElement(subcategories, index));
                    }}
                    className="delete_icons"
                  >
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M21 5.98001C17.67 5.65001 14.32 5.48001 10.98 5.48001C9 5.48001 7.02 5.58001 5.04 5.78001L3 5.98001"
                        stroke="currentcolor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97"
                        stroke="currentcolor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M18.8504 9.14001L18.2004 19.21C18.0904 20.78 18.0004 22 15.2104 22H8.79039C6.00039 22 5.91039 20.78 5.80039 19.21L5.15039 9.14001"
                        stroke="currentcolor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M10.3301 16.5H13.6601"
                        stroke="currentcolor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9.5 12.5H14.5"
                        stroke="currentcolor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
          <div className="form_buttonBox theme_buttonBox">
            <div className="buttonBox">
              <button type="submit" className="theme_button save-btn">
                {MY_PROFILE_CONTENT[selected_languageCode].SAVE}
              </button>
              <button type="button" className="theme_button">
                {MY_PROFILE_CONTENT[selected_languageCode].CANCEL}
              </button>
            </div>
            <a
              href="#!"
              onClick={() =>
                append({ category: null, subcategory: [], price: "" })
              }
              className="add-btn"
            >
              <span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4.5 9H13.5"
                    stroke="currentcolor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 13.5V4.5"
                    stroke="currentcolor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>{" "}
              {MY_PROFILE_CONTENT[selected_languageCode].ADD}
            </a>
          </div>
        </form>
      </div>
    </>
  );
}

export default Services;
