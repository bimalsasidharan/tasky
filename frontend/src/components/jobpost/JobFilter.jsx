"use client";
import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import { job_Price_filter } from "@/utils/data";
import { JOB_FILTER } from "@/utils/constant";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { usePathname, useRouter } from "next/navigation";

const JobFilter = ({
  request_job_filter,
  filterPriceHandleChange,
  clearfilter,
  filterHandleChange,
  selected_languageCode,
  filterValue,
  anotherFilterValueclear,
}) => {
  const { request, response } = useRequest();
  const hourlyref = useRef();
  const fixedref = useRef();
  const { request: requestSubcategory, response: responseSubcategory } =
    useRequest();
  const router = useRouter();
  const pathname = usePathname();
  const queryserarch = new URLSearchParams(window.location.search);



  useEffect(() => {
    if (selected_languageCode) {
      request(
        "GET",
        `${apis.GET_JOB_CATEGORY_FOR_FILTER}?language=${selected_languageCode}`
      );
    }
  }, [selected_languageCode]);

  const fetch_subcategory = (id) => {
    requestSubcategory(
      "GET",
      `${apis.GET_JOB_SUB_CATEGORY_FOR_FILTER}?language=${selected_languageCode}&category_id=${id}`
    );
  };

  const category = useMemo(() => {
    if (response) {
      if (response.status == true) {
        return response.data;
      }
    }
  }, [response]);
  let subcategory = useMemo(() => {
    if (responseSubcategory) {
      if (responseSubcategory.status == true) {
        return responseSubcategory.data;
      }
    }
  }, [responseSubcategory]);

  useEffect(() => {
    if (queryserarch.get("job_quote") == "Hourly") {
      if (hourlyref?.current) {
        hourlyref.current.classList.add("active");
        fixedref.current.classList.remove("active");
        let ele = document.getElementsByName("filterRadio");
        ele.forEach((it) => {
          it.checked = false;
        });
      }
    }
    if (queryserarch.get("job_quote") == "Fixed") {
      if (fixedref?.current) {
        fixedref.current.classList.add("active");
        hourlyref.current.classList.remove("active");

        let ele = document.getElementsByName("filterRadio");
        ele.forEach((it) => {
          it.checked = false;
        });
      }
    }
  }, [queryserarch.get("job_quote"), fixedref?.current, hourlyref?.current]);

  return (
    <div className="col-xl-4">
      <div className="jobFilter_box jobFilter_main_box">
        <div className="filter_clear">
          <h2 className="filter_title mb-0">
            {JOB_FILTER[selected_languageCode].FILTERS}
          </h2>
          <button
            type="button"
            onClick={() => {
              router.replace(pathname, {});
              let fixele = document.getElementsByName("filterRadiofix");
              fixele.forEach((it, i) => {
                if (i == 0) {
                  it.checked = true;
                } else {
                  it.checked = false;
                }
              });

              let hourlyele = document.getElementsByName("filterRadiohourly");
              hourlyele.forEach((it, i) => {
                if (i == 0) {
                  it.checked = true;
                } else {
                  it.checked = false;
                }
              });

              let expriencele = document.getElementsByName("postingexp0");
              expriencele.forEach((it, i) => {
                it.checked = false;
              });

              let cateele = document.getElementsByName("category_id");
              cateele.forEach((it) => {
                it.checked = false;
              });

              let subcateele = document.getElementsByName("subcategory_id");
              subcateele.forEach((it) => {
                it.checked = false;
              });

              let dateele = document.getElementsByName("posting66");
              dateele.forEach((it, i) => {
                if (i == 0) {
                  it.checked = true;
                } else {
                  it.checked = false;
                }
              });

              clearfilter();
            }}
          >
            <svg
              fill="currentcolor"
              width="18"
              height="18"
              viewBox="0 0 512 512"
              data-name="Layer 1"
              id="Layer_1"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M64,256H34A222,222,0,0,1,430,118.15V85h30V190H355V160h67.27A192.21,192.21,0,0,0,256,64C150.13,64,64,150.13,64,256Zm384,0c0,105.87-86.13,192-192,192A192.21,192.21,0,0,1,89.73,352H157V322H52V427H82V393.85A222,222,0,0,0,478,256Z" />
            </svg>
            {JOB_FILTER[selected_languageCode].CLEAR_FILTER}
          </button>
        </div>
        <div className="filter_categoryList">
          <h3 className="filterCategoryTitle">
            {JOB_FILTER[selected_languageCode].JOB_TYPE}
          </h3>
          <div className="filter_tabs_select">
            <ul className="nav nav-tabs" id="myTab" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link active activate"
                  id="home-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#homePrice1"
                  type="button"
                  role="tab"
                  ref={hourlyref}
                  aria-controls="homePrice1"
                  aria-selected="true"
                  onClick={() => {
                    if (
                      hourlyref?.current?.classList.length &&
                      !hourlyref?.current?.classList?.contains("activate")
                    ) {
                      hourlyref.current.classList.add("activate");
                      fixedref.current.classList.remove("activate");
                      let ele = document.getElementsByName("filterRadio");

                      ele.forEach((it) => {
                        it.checked = false;
                      });
                      filterHandleChange("type", "Hourly");
                      filterPriceHandleChange("", "");
                    }
                  }}
                >
                  {JOB_FILTER[selected_languageCode].HOURLY_PRICE}
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link"
                  id="profile-tab"
                  data-bs-toggle="tab"
                  ref={fixedref}
                  data-bs-target="#profileFixrate1"
                  type="button"
                  role="tab"
                  aria-controls="profileFixrate1"
                  aria-selected="false"
                  onClick={() => {
                    if (
                      fixedref?.current?.classList.length &&
                      !fixedref?.current?.classList?.contains("activate")
                    ) {
                      fixedref.current.classList.add("activate");
                      hourlyref.current.classList.remove("activate");
                      let ele = document.getElementsByName("filterRadio");
                      ele.forEach((it) => {
                        it.checked = false;
                      });
                      filterHandleChange("type", "Fixed");
                      filterPriceHandleChange("", "");
                    }
                  }}
                >
                  {JOB_FILTER[selected_languageCode].FIXED_RATE}
                </button>
              </li>
            </ul>
            <div className="tab-content" id="myTabContent">
              <div
                className="tab-pane fade show active"
                id="homePrice1"
                role="tabpanel"
                aria-labelledby="home-tab"
              >
                <div className="filterRadioBox">
                  {job_Price_filter["hourly"][selected_languageCode].map(
                    (it, i) => {
                      return (
                        <div className="form-check" key={i}>
                          <input
                            className="form-check-input"
                            type="radio"
                            name="filterRadiohourly"
                            id={`filterRadio${i}`}
                            onChange={() => {
                              filterPriceHandleChange(
                                it.start_price,
                                it.end_price
                              );
                            }}
                            defaultChecked={it.lable == "Any" ? true : false}
                          />
                          <label
                            className="form-check-label"
                            for={`filterRadio${i}`}
                          >
                            {it.lable}
                          </label>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
              <div
                className="tab-pane fade "
                id="profileFixrate1"
                role="tabpanel"
                aria-labelledby="profile-tab"
              >
                <div className="filterRadioBox">
                  {job_Price_filter["fixed"][selected_languageCode].map(
                    (it, i) => {
                      return (
                        <div className="form-check" key={i}>
                          <input
                            className="form-check-input"
                            type="radio"
                            name="filterRadiofix"
                            id={`filterRadiofix${i}`}
                            onChange={() => {
                              filterPriceHandleChange(
                                it.start_price,
                                it.end_price
                              );
                            }}
                            defaultChecked={it.lable == "Any" ? true : false}
                          />
                          <label
                            className="form-check-label"
                            for={`filterRadiofix${i}`}
                          >
                            {it.lable}
                          </label>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="filter_categoryList">
          <h3 className="filterCategoryTitle">
            {JOB_FILTER[selected_languageCode].DATE_OF_POSTING}
          </h3>
          <div className="filterRadioBox">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="posting66"
                id="posting661"
                onChange={() => {
                  filterHandleChange("date", "");
                }}
                defaultChecked
              />
              <label className="form-check-label" for="posting661">
                {JOB_FILTER[selected_languageCode].ALL_TIME}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="posting66"
                id="posting662"
                onChange={() => {
                  filterHandleChange("date", "last24hours");
                }}
              />
              <label className="form-check-label" for="posting662">
                {JOB_FILTER[selected_languageCode].LAST_HOURS}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="posting66"
                id="posting664"
                onChange={() => {
                  filterHandleChange("date", "last3days");
                }}
              />
              <label className="form-check-label" for="posting664">
                {JOB_FILTER[selected_languageCode].LAST_3_DAYS}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="posting66"
                id="posting665"
                onChange={() => {
                  filterHandleChange("date", "last7days");
                }}
              />
              <label className="form-check-label" for="posting665">
                {JOB_FILTER[selected_languageCode].LAST_7_DAYS}
              </label>
            </div>
          </div>
        </div>
        <div className="filter_categoryList">
          <h3 className="filterCategoryTitle">
            {JOB_FILTER[selected_languageCode].EXPIRENCE}
          </h3>
          <div className="filterRadioBox">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="postingexp0"
                id="postingExp1"
                onChange={() => {
                  filterHandleChange("expierence_type", "Common");
                }}
              />
              <label className="form-check-label" for="postingExp1">
                {JOB_FILTER[selected_languageCode].COMMON}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="postingexp0"
                id="postingExp2"
                onChange={() => {
                  filterHandleChange("expierence_type", "Epic");
                }}
              />
              <label className="form-check-label" for="postingExp2">
                {JOB_FILTER[selected_languageCode].EPIC}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="postingexp0"
                id="postingExp3"
                onChange={() => {
                  filterHandleChange("expierence_type", "Rare");
                }}
              />
              <label className="form-check-label" for="postingExp3">
                {JOB_FILTER[selected_languageCode].RARE}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="postingexp0"
                id="postingExp4"
                onChange={() => {
                  filterHandleChange("expierence_type", "Legendary");
                }}
              />
              <label className="form-check-label" for="postingExp4">
                {JOB_FILTER[selected_languageCode].LEGENDARY}
              </label>
            </div>
          </div>
        </div>
        <div className="filter_categoryList">
          <div className="filter_tabs_select">
            <ul className="nav nav-tabs" id="myTab" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className="nav-link active"
                  id="home-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#category"
                  type="button"
                  role="tab"
                  aria-controls="category"
                  aria-selected="true"
                >
                  {JOB_FILTER[selected_languageCode].CATEGORY}
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  disabled={subcategory ? false : true}
                  className="nav-link"
                  id="profile-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#subCategory"
                  type="button"
                  role="tab"
                  aria-controls="subCategory"
                  aria-selected="false"
                >
                  {JOB_FILTER[selected_languageCode].SUBCATEGORY}
                </button>
              </li>
            </ul>
            <div className="tab-content" id="myTabContent">
              <div
                className="tab-pane fade show active"
                id="category"
                role="tabpanel"
                aria-labelledby="home-tab"
              >
                <div className="filterRadioBox">
                  {category &&
                    category.map((it, i) => {
                      return (
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="category_id"
                            id={`filtercategory${i}`}
                            key={it._id}
                            onChange={() => {
                              fetch_subcategory(it._id);
                              filterHandleChange("category_id", it._id);
                              // anotherFilterValueclear("subcategory_id", "");
                            }}
                          />
                          <label
                            className="form-check-label"
                            for={`filtercategory${i}`}
                          >
                            {/* Home Cleaning */}
                            {it?.contents[0]?.name}
                          </label>
                        </div>
                      );
                    })}
                  {/* <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="filtersubCategory"
                      id="filtersubCategory2"
                    />
                    <label
                      className="form-check-label"
                      for="filtersubCategory2"
                    >
                      Plumbing
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="filtersubCategory"
                      id="filtersubCategory3"
                    />
                    <label
                      className="form-check-label"
                      for="filtersubCategory3"
                    >
                      Garden Cleaning
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="filtersubCategory"
                      id="filtersubCategory4"
                    />
                    <label
                      className="form-check-label"
                      for="filtersubCategory4"
                    >
                      Laundry Service
                    </label>
                  </div> */}
                </div>
              </div>
              <div
                className="tab-pane fade"
                id="subCategory"
                role="tabpanel"
                aria-labelledby="profile-tab"
              >
                <div className="filterRadioBox">
                  {subcategory &&
                    subcategory.map((it, i) => {
                      return (
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="subcategory_id"
                            key={it._id}
                            id={`filtersubcategory${i}`}
                            onChange={() => {
                              filterHandleChange("subcategory_id", it._id);
                            }}
                          />
                          <label
                            className="form-check-label"
                            for={`filtersubcategory${i}`}
                          >
                            {/* Home Cleaning */}
                            {it?.contents[0]?.name}(
                            {it?.category[0]?.content[0]?.name})
                          </label>
                        </div>
                      );
                    })}
                  {/* <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="filtercategory"
                      id="filtercategory2"
                    />
                    <label className="form-check-label" for="filtercategory2">
                      Plumbing
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="filtercategory"
                      id="filtercategory3"
                    />
                    <label className="form-check-label" for="filtercategory3">
                      Garden Cleaning
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="filtercategory"
                      id="filtercategory4"
                    />
                    <label className="form-check-label" for="filtercategory4">
                      Laundry Service
                    </label>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobFilter;
