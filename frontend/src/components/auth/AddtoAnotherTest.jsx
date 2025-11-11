import React, { useEffect, useMemo, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import Select from "react-select";
import { useDispatch, useSelector } from "react-redux";
import { LABELS, MY_PROFILE_CONTENT } from "@/utils/constant";
import { removeElement } from "@/utils/helper";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import toast from "react-hot-toast";
import Loader from "../Loader";
import { getUserProfile } from "@/lib/slice/auth";

function AddtoAnotherTest({ info }) {
  const { category } = useSelector((state) => state.category);
  const dispatch = useDispatch();

  const { request, response, loading } = useRequest();
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { user } = useSelector((state) => state.auth);

  const [subcategories, setSubcategories] = useState({});
  const [cateIndex, setCateIndex] = useState(null);
  const [first_reload, setfirst_reload] = useState(
    user?.services?.length || null
  );

  let defaultValues = useMemo(() => {
    if (info?.length) {
      let defaultdata = info.map((it) => {
        return {
          category: {
            value: it?.category?._id,
            label: it?.category?.content.find(
              (val) => val.language_Id === selected_languageCode
            )?.name,
          },
          subcategory: it?.subCategory.map((val) => ({
            value: val?._id,
            label: val?.content.find(
              (val1) => val1.language_Id === selected_languageCode
            )?.name,
          }))[0],
          price: it?.price,
        };
      });
      return { items: defaultdata };
    }
    return { items: [] }; // Ensure defaultValues.items is initialized
  }, [info, selected_languageCode]);

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues,
  });

  const resetValue = () => {
    if (info?.length) {
      let defaultdata = info.map((it) => {
        return {
          category: {
            value: it?.category?._id,
            label: it?.category?.content.find(
              (val) => val.language_Id === selected_languageCode
            )?.name,
          },
          subcategory: it?.subCategory.map((val) => ({
            value: val?._id,
            label: val?.content.find(
              (val1) => val1.language_Id === selected_languageCode
            )?.name,
          }))[0],
          price: it?.price,
        };
      });
      setValue("items", defaultdata);
    }
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });
  const [show_action_btn, setShow_action_btn] = useState(fields?.length);

  const { request: subcategoryRequest, response: subcategoryResponse } =
    useRequest();

  const onSubmit = (data) => {
    const payload = data?.items?.map((it) => ({
      category: it?.category?.value,
      subCategory: it?.subcategory.length
        ? [it?.subcategory[0]?.value]
        : [it?.subcategory?.value],
      price: it?.price,
    }));

   

    request("POST", apis.ADD_SERVICE_INFO, {
      services: payload,
    });
  };

  const fetchSubcategory = (cate_id) => {
    subcategoryRequest(
      "GET",
      `${apis.FETCH_SUBCATEGORY}?category_id=${cate_id}`
    );
  };

  useEffect(() => {
    if (info?.length) {
      let defaultdata = info.map((it) =>
        it.subCategory?.map((val) => {
          return {
            value: val._id,
            label: val.content.find(
              (val) => val.language_Id === selected_languageCode
            )?.name,
          };
        })
      );

      let newobj = {};
      defaultdata.forEach((it, i) => {
        newobj[i] = it;
      });

      setSubcategories(newobj);
    }
  }, [info, selected_languageCode]);

  useEffect(() => {
    if (subcategoryResponse) {
      let value = getValues();
      let defaultdata = subcategoryResponse?.data?.map((it) => ({
        value: it?._id,
        label: it?.content.find(
          (val) => val.language_Id === selected_languageCode
        )?.name,
      }));

      const subcategoryValues = value?.items.map((filter) => {
        return filter?.subcategory?.value;
      });
      const filteredData = defaultdata.filter(
        (item) => !subcategoryValues?.includes(item?.value)
      );

      setSubcategories((prev) => ({
        ...prev,
        [cateIndex]: filteredData,
      }));
    }
  }, [subcategoryResponse, selected_languageCode]);

  const categories = useMemo(
    () =>
      category?.map((it) => ({
        value: it?._id,
        label: it?.content.find(
          (val) => val.language_Id === selected_languageCode
        )?.name,
      })) ?? [],
    [category, selected_languageCode]
  );

  useEffect(() => {
    if (response) {
      if (response?.status === true) {
        if (!first_reload) {
          window.location.reload();
        }
        dispatch(getUserProfile());
        toast.success(response?.message);
      } else {
        toast.error(response?.message);
      }
    }
  }, [response]);

  return (
    <>
      {loading && <Loader />}

      <div className="dash-whiteBox">
        <form onSubmit={handleSubmit(onSubmit)} className="form_inputBlock">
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
                          {LABELS[selected_languageCode]?.CATEGORY}{" "}
                          <span className="text-danger">*</span>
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
                                setCateIndex(index);
                                setValue(`items[${index}].subcategory`, null); // Clear subcategory value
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
                          {LABELS[selected_languageCode]?.SUBCATEGORY}{" "}
                          <span className="text-danger">*</span>
                        </label>
                        <Controller
                          name={`items[${index}].subcategory`}
                          control={control}
                          rules={{
                            validate: (value) =>
                              !!value || "This field is required",
                          }}
                          render={({ field }) => (
                            <Select
                              {...field}
                              options={subcategories[index] ?? []}
                              value={field.value}
                              onChange={(selectedOption) =>
                                field.onChange(selectedOption)
                              }
                              isClearable={true} // Allow clearing the selection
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
                          {LABELS[selected_languageCode]?.PRICE}{" "}
                          <span className="text-danger">*</span>
                        </label>
                        <Controller
                          name={`items[${index}].price`}
                          control={control}
                          rules={{ required: "This field is required" }}
                          render={({ field }) => (
                            <input
                              {...field}
                              className="form-control border-input"
                              type="number"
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
                      setSubcategories(removeElement(subcategories, index));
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
            {fields?.length > 0 && (
              <div className="buttonBox">
                <button type="submit" className="theme_button save-btn">
                  {MY_PROFILE_CONTENT[selected_languageCode].SAVE}
                </button>
                <button
                  onClick={resetValue}
                  type="button"
                  className="theme_button"
                >
                  {MY_PROFILE_CONTENT[selected_languageCode].CANCEL}
                </button>
              </div>
            )}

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

export default AddtoAnotherTest;
