import useRequest from "@/hooks/useRequest";
import { getCategory, getSubCategory } from "@/lib/slice/category";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { MultiSelect } from "react-multi-select-component";
import Select from "react-select";
import { apis } from "@/apiEndpoints/apis";
import toast from "react-hot-toast";
import { removeElement } from "@/utils/helper";

const ServiceForm = ({ info }) => {

  const {
    register,
    getValues,
    setError,
    formState: { errors },
    handleSubmit,
    setValue,
    watch,
  } = useForm();
  const { request, response } = useRequest();
  const [categoryOption, setcategoryOption] = useState([]);
  const [subCategoryOption, setsubCategoryOption] = useState({});
  const [price, setPrice] = useState({});
  const { request: subcategoryRequest, response: subcategoryResponse } =
    useRequest();
  const [errorShow, setErrorShow] = useState({});
  const [selectedCategory, setselectedCategory] = useState({});
  const [selectedCategoryValue, setselectedCategoryValue] = useState({});
  const [selectedSubcategory, setSelectedSubCategory] = useState([]);
  const [selectedSubcategoryValue, setSelectedSubCategoryValue] = useState([]);
  const { category } = useSelector((state) => state.category);
  const dispatch = useDispatch();
  const [categoryIndex, setcategoryIndex] = useState();
  const fetchSubcategory = (cate_id) => {
    subcategoryRequest(
      "GET",
      `${apis.FETCH_SUBCATEGORY}?category_id=${cate_id}`
    );
  };

  useEffect(() => {
    if (category) {
      if (!categoryOption.length) {
        let option = category?.map((it) => {
          return { value: it._id, label: it.name };
        });
      
        setcategoryOption(option);
      }
    }
  }, [category]);

  useEffect(() => {
    if (info?.length) {
      let newarr = addElements(info.length);
      setServiceRow(newarr);
      info.map((it, i) => {
        setselectedCategory((pre) => ({
          ...pre,
          [i]: { value: it.category?._id, label: it.category?.name },
        }));

        setselectedCategoryValue((pre) => ({
          ...pre,
          [i]: it.category?._id,
        }));

        let subcate = it.subCategory.map((sub) => ({
          value: sub._id,
          label: sub?.name,
        }));

        let option = it?.category?.subcategories?.map((it) => {
          return { value: it._id, label: it.name };
        });
        setsubCategoryOption((prevOptions) => ({
          ...prevOptions,
          [i]: option,
        }));

        let ids = it?.subCategory?.map((it) => {
          return it._id;
        });
        setSelectedSubCategory((pre) => ({
          ...pre,
          [i]: subcate,
        }));

        setSelectedSubCategoryValue((pre) => ({
          ...pre,
          [i]: ids,
        }));

        setPrice((pre) => ({
          ...pre,
          [i]: it.price,
        }));
      });
    }
  }, [info]);

  useEffect(() => {
    if (subcategoryResponse) {
      let option = subcategoryResponse?.data?.map((it) => {
        return { value: it._id, label: it.name };
      });
      setsubCategoryOption((prevOptions) => ({
        ...prevOptions,
        [categoryIndex]: option,
      }));
      setSelectedSubCategory((prevOptions) => ({
        ...prevOptions,
        [categoryIndex]: [],
      }));
    }
  }, [subcategoryResponse]);

  const [serviceRow, setServiceRow] = useState([1]);

  function addElements(length) {
    var arr = [];
    for (var i = 0; i < length; i++) {
      var element = i + 1;
      arr.push(element);
    }
    return arr;
  }

  const onsubmit = () => {
    if (
      Object.keys(selectedCategoryValue).length ===
      Object.keys(selectedSubcategoryValue).length &&
      Object.keys(selectedSubcategoryValue).length === Object.keys(price).length
    ) {
  

      request("POST", apis.ADD_SERVICE_INFO, {
        categories: selectedCategoryValue,
        subCategories: selectedSubcategoryValue,
        prices: price,
      });
    }
  };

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
      <div className="dash-whiteBox ">
        <form className="form_inputBlock ">
          <div className="container">
            {serviceRow.map((it, i) => {
              return (
                <div className="row">
                  <div className="form_categoryBox">
                    <div className="row row-className">
                      <div className="col-sm-12 col-xl-4">
                        <div className="form-group">
                          <label className="form-label">Category</label>

                          <Select
                            defaultValue={selectedCategory[i] ?? null}
                            value={selectedCategory[i] ?? null}
                            onChange={(val) => {
                              let duplicate = false;
                              Object.values(selectedCategoryValue).map((it) => {
                                if (it === val.value) {
                                  duplicate = true;
                                  return toast.error(
                                    "You are already selected this category"
                                  );
                                }
                              });
                              if (!duplicate) {
                                setselectedCategory((pre) => ({
                                  ...pre,
                                  [i]: val,
                                }));
                                setselectedCategoryValue((pre) => ({
                                  ...pre,
                                  [i]: val.value,
                                }));
                                setcategoryIndex(i);
                                fetchSubcategory(val.value);
                              }
                            }}
                            options={categoryOption}
                          />
                        </div>
                        {errorShow[i] && <p>{errorShow[i]?.category}</p>}
                      </div>
                      <div className="col-sm-12 col-xl-4">
                        <div className="form-group">
                          <label className="form-label">Sub Category</label>
                          <MultiSelect
                            options={subCategoryOption[i] ?? []}
                            value={selectedSubcategory[i] ?? []}
                            onChange={(val) => {
                              setSelectedSubCategory((pre) => ({
                                ...pre,
                                [i]: val,
                              }));
                              let ids = val.map((it) => it.value);
                              setSelectedSubCategoryValue((pre) => ({
                                ...pre,
                                [i]: ids,
                              }));
                            }}
                            labelledBy="Select"
                          />
                          {errorShow[i]?.subcategory && (
                            <p>{errorShow[i]?.subcategory}</p>
                          )}
                        </div>
                      </div>
                      <div className="col-sm-12 col-xl-4">
                        <div className="form-group">
                          <label className="form-label">Houraly Price</label>
                          <input
                            type="number"
                            onChange={(e) => {
                           
                              setPrice((pre) => ({
                                ...pre,
                                [i]: e.target.value,
                              }));
                            }}
                            className="form-control border-input"
                            value={price[i] ?? ""}
                          />
                          {errorShow[i] && <p>{errorShow[i]?.price}</p>}
                        </div>
                      </div>
                    </div>
                    <a
                      href="#!"
                      id={i}
                      onClick={(e) => {
                        let newarr = serviceRow.filter(
                          (it, index) => index !== i
                        );
                        setPrice(removeElement(price, i));

                        setselectedCategory(removeElement(selectedCategory, i));
                        setselectedCategoryValue(
                          removeElement(selectedCategoryValue, i)
                        );

                        setSelectedSubCategoryValue(
                          removeElement(selectedSubcategoryValue, i)
                        );
                        setSelectedSubCategory(
                          removeElement(selectedSubcategory, i)
                        );

                        setServiceRow(newarr);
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
              );
            })}

        
          </div>
          <div className="form_buttonBox theme_buttonBox">
            <div className="buttonBox">
              <button
                type="button"
                onClick={() => {
                  onsubmit();
                }}
                className="theme_button save-btn"
              >
                Save
              </button>
              <button type="button" className="theme_button">
                Cancel
              </button>
            </div>
            <a
              href="#!"
              onClick={() => {
                setServiceRow((pre) => [...pre, pre.length + 1]);

                setSelectedSubCategoryValue((pre) => ({
                  ...pre,
                  [serviceRow.length + 1]: [],
                }));

                setSelectedSubCategory((pre) => ({
                  ...pre,
                  [serviceRow.length + 1]: [],
                }));

                setselectedCategory((pre) => ({
                  ...pre,
                  [serviceRow.length + 1]: {},
                }));
                setselectedCategoryValue((pre) => ({
                  ...pre,
                  [serviceRow.length + 1]: "",
                }));

                setPrice((pre) => ({
                  ...pre,
                  [serviceRow.length + 1]: "",
                }));
              }}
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
              {/* Add */}
            </a>
          </div>
        </form>
      </div>
    </>
  );
};

export default ServiceForm;
