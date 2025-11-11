"use client";
import React, { useEffect, useMemo, useState } from "react";
import BannerSection from "../BannerSection";
import { COMMON_MODAL, SERVICES_CONTENT } from "@/utils/constant";
import MessageIcon from "../homepage/MessageIcon";
import { useSelector } from "react-redux";
import NoRecordFound from "../NoRecordFound";
import FeatureServiceCard from "../homepage/FeatureServiceCard";
import { useRouter, useSearchParams } from "next/navigation";
import Loader from "../Loader";
import FeatureProviderCard from "./FeatureProviderCard";
import { useForm } from "react-hook-form";
import GooglePlace from "../GooglePlace";
import Slider from "@mui/material/Slider";

const FeatureServiceProvider = ({ data, page, longitude, latitude }) => {
  const { selected_languageCode, siteCommanData } = useSelector(
    (state) => state.site_feature
  );

  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());

  const {
    setValue,
    getValues,
    handleSubmit,
    reset,
    formState: { errors },
    register,
    watch,
  } = useForm({ defaultValues: { search: "", rating: "" } });
  const [priceRangeValue, setPriceRangeValue] = useState([
    0, 0,
    // parseInt(filter_max_price),
  ]);
  const [minPriceValue, setMinPriceValue] = useState(0);
  const [maxPriceValue, setMaxPriceValue] = useState(0);

  const handleRangeChange = (event, newValue, activeThumb) => {
    if (!Array.isArray(newValue)) {
      return;
    }
    if (activeThumb === 0) {
      setPriceRangeValue([
        Math.min(newValue[0], priceRangeValue[1]),
        priceRangeValue[1],
      ]);
      // setMinPriceValue(Math.min(newValue[0], priceRangeValue[1]));
    } else {
      setPriceRangeValue([
        priceRangeValue[0],
        Math.max(newValue[1], priceRangeValue[0]),
      ]);
      // setMaxPriceValue(Math.max(newValue[1], priceRangeValue[0]));
    }
   
    setMinPriceValue(Math.min(newValue[0], priceRangeValue[1]));
    setMaxPriceValue(Math.max(newValue[1], priceRangeValue[0]));
  };
  const { user } = useSelector((state) => state.auth);
  let filter_max_price = siteCommanData && siteCommanData?.Filter[0]?.value;

  const per_page_docs = siteCommanData.Reading.find((it) =>
    it.key.split(".").includes("records_per_page")
  ).selected;

  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const [feature_provider, setFeature_provider] = useState({
    data: [],
    totalCount: 0,
  });

  useEffect(() => {
    if (filter_max_price) {
      setMaxPriceValue(parseInt(filter_max_price));
      setPriceRangeValue([priceRangeValue[0], parseInt(filter_max_price)]);
    }
  }, [filter_max_price]);

  const searchApply = (data) => {
    let minPrice = minPriceValue;
    let maxPrice = maxPriceValue;
    setFeature_provider({
      data: [],
    });
    setLoading(true);
    router.push(
      `/feature-provider?page=1&page_size=${per_page_docs}&search=${
        data.search
      }&start_price=${minPrice > 0 ? minPrice : ""}&end_price=${
        maxPrice > 0 ? maxPrice : ""
      }&rating=${data.rating ?? ""}&longitude=${
        data.longitude ?? longitude
      }&latitude=${data.latitude ?? latitude}`
    );

  };

  useMemo(() => {
    if (data) {
      setLoading(false);
      setFeature_provider({
        data: [...feature_provider.data, ...data.data],
        totalCount: data.total_count,
      });
    }
  }, [data]);

  const loadMore = (e) => {
    e.preventDefault();
    router.push(
      `/feature-provider?page=${parseInt(page) + 1}&page_size=${per_page_docs}`
    );
    setLoading(true);
  };

  const saveAddressHandler = (address, geoLocation, key) => {
    setValue("address1", address);
  };
  const customOtherLoactionDetailHandler = (postalCode, city, state, key) => {
    // setValue("city", city);
    setValue("state", state);
    setValue("postal_code", postalCode);
  };

  const resetSearch = () => {
    setLoading(true);
    setMinPriceValue(0);
    setMaxPriceValue(parseInt(filter_max_price));
    setPriceRangeValue([0, parseInt(filter_max_price)]);
    reset({ search: "" });
    reset({ location: "" });
    setFeature_provider({
      data: [],
    });
    router.push(`/feature-provider?page=${1}&page_size=${per_page_docs}`);
  };
  return (
    <>
      {loading ? <Loader /> : ""}
      <BannerSection
        heading={SERVICES_CONTENT[selected_languageCode]?.SERVICE_PROVIDER}
        page={SERVICES_CONTENT[selected_languageCode]?.SERVICE_PROVIDER}
        home={SERVICES_CONTENT[selected_languageCode]?.HOME}
      />
      <MessageIcon />

      <section className="services-wrapper section-padding pb-0">
        <div className="container">
          <div className="provider_filterBox">
            <h2 className="default-heading m-0">
              {SERVICES_CONTENT[selected_languageCode].SERVICE_PROVIDER}
              {/* Service Providers */}
            </h2>
            <div className="proid_filterDiv">
              {SERVICES_CONTENT[selected_languageCode].FILTER}
              {/* Filter */}
              <a
                data-bs-toggle="offcanvas"
                href="#offcanvasRightFilter"
                role="button"
                aria-controls="offcanvasRightFilter"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M9.92702 2.75033C9.5495 1.68223 8.53086 0.916992 7.3335 0.916992C6.13613 0.916992 5.11749 1.68223 4.73998 2.75033L2.75016 2.75033C2.2439 2.75033 1.8335 3.16073 1.8335 3.66699C1.8335 4.17325 2.2439 4.58366 2.75016 4.58366L4.73998 4.58366C5.11749 5.65175 6.13613 6.41699 7.3335 6.41699C8.53086 6.41699 9.5495 5.65175 9.92702 4.58366L19.2502 4.58366C19.7564 4.58366 20.1668 4.17325 20.1668 3.66699C20.1668 3.16073 19.7564 2.75033 19.2502 2.75033L9.92702 2.75033ZM7.3335 2.75033C7.83976 2.75033 8.25016 3.16073 8.25016 3.66699C8.25016 4.17325 7.83976 4.58366 7.3335 4.58366C6.82723 4.58366 6.41683 4.17325 6.41683 3.66699C6.41683 3.16073 6.82723 2.75033 7.3335 2.75033Z"
                    fill="#34A853"
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M1.8335 18.3337C1.8335 17.8274 2.2439 17.417 2.75016 17.417H4.73998C5.11749 16.3489 6.13613 15.5837 7.3335 15.5837C8.53086 15.5837 9.5495 16.3489 9.92702 17.417H19.2502C19.7564 17.417 20.1668 17.8274 20.1668 18.3337C20.1668 18.8399 19.7564 19.2503 19.2502 19.2503H9.92702C9.5495 20.3184 8.53086 21.0837 7.3335 21.0837C6.13613 21.0837 5.11749 20.3184 4.73998 19.2503H2.75016C2.2439 19.2503 1.8335 18.8399 1.8335 18.3337ZM7.3335 17.417C7.83976 17.417 8.25016 17.8274 8.25016 18.3337C8.25016 18.8399 7.83976 19.2503 7.3335 19.2503C6.82723 19.2503 6.41683 18.8399 6.41683 18.3337C6.41683 17.8274 6.82723 17.417 7.3335 17.417Z"
                    fill="#34A853"
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M19.2502 10.0837H17.2603C16.8828 9.01557 15.8642 8.25033 14.6668 8.25033C13.4695 8.25033 12.4508 9.01557 12.0733 10.0837L2.75016 10.0837C2.2439 10.0837 1.8335 10.4941 1.8335 11.0003C1.8335 11.5066 2.2439 11.917 2.75016 11.917L12.0733 11.917C12.4508 12.9851 13.4695 13.7503 14.6668 13.7503C15.8642 13.7503 16.8828 12.9851 17.2603 11.917H19.2502C19.7564 11.917 20.1668 11.5066 20.1668 11.0003C20.1668 10.4941 19.7564 10.0837 19.2502 10.0837ZM15.5835 11.0003C15.5835 10.4941 15.1731 10.0837 14.6668 10.0837C14.1606 10.0837 13.7502 10.4941 13.7502 11.0003C13.7502 11.5066 14.1606 11.917 14.6668 11.917C15.1731 11.917 15.5835 11.5066 15.5835 11.0003Z"
                    fill="#34A853"
                  />
                </svg>
              </a>
            </div>
          </div>
          <div className="row">
            {feature_provider.data?.length ? (
              feature_provider.data.map((it) => (
                <FeatureProviderCard data={it} />
              ))
            ) : (
              <NoRecordFound />
            )}
          </div>
          <div className="loadMoreButton">
            {/* {visibleData.length < userData.length && (  */}
            {feature_provider.totalCount > feature_provider.data.length ? (
              <a href="" className="loadButton" onClick={loadMore}>
                {COMMON_MODAL[selected_languageCode].LOAD_MORE}
                {/* Load More */}
              </a>
            ) : (
              ""
            )}
            <div
              className="offcanvas offcanvas-end offcanvas_theme"
              tabindex="-1"
              id="offcanvasRightFilter"
              aria-labelledby="offcanvasExampleLabel"
            >
              <div className="offcanvas-header">
                <h5 className="event_offcanTitle">Filter</h5>
                <button
                  type="button"
                  className="btn-close text-reset"
                  data-bs-dismiss="offcanvas"
                  aria-label="Close"
                ></button>
              </div>
              <form
                className="offcanvas-body"
                onSubmit={handleSubmit(searchApply)}
              >
                <div className="offcanvas-body">
                  <div className="event_filter_body">
                    <div className="form-group ">
                      <div className="serch_inputIcon">
                        <input
                          type="text"
                          {...register("search", {
                            setValueAs: (v) => v.trim(),
                          })}
                          // onChange={(e) => setSearch(e.target.value)}
                          className="form-control"
                          placeholder="Search"
                        />
                        <button type="button" className="search-icon">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z"
                              stroke="#34A853"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M19.0004 19.0002L14.7004 14.7002"
                              stroke="#34A853"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="tag_event_box">
                      <h4 className="event-fildsTitle">Filter By Location</h4>
                      <div className="form-group mb-0">
                        <label className="form-label">Location</label>
                        <div className="serch_inputIcon">
                          {/* <input
                      type="text"
                      className="form-control"
                      placeholder="location"
                      {...register("location", {
                        setValueAs: (v) => v.trim(),
                      })}
                    /> */}
                          <GooglePlace
                            saveAddress={saveAddressHandler}
                            setValue={setValue}
                            defaultAddress={user?.city}
                            customOtherLoactionDetailHandler={
                              customOtherLoactionDetailHandler
                            }
                            type="personal"
                          />
                          <button type="button" className="search-icon">
                            <svg
                              width="22"
                              height="22"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M12 6C9.79086 6 8 7.79086 8 10C8 12.2091 9.79086 14 12 14C14.2091 14 16 12.2091 16 10C16 7.79086 14.2091 6 12 6ZM10 10C10 8.89543 10.8954 8 12 8C13.1046 8 14 8.89543 14 10C14 11.1046 13.1046 12 12 12C10.8954 12 10 11.1046 10 10Z"
                                fill="#1E1E1E"
                              />
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M12 0C6.49846 0 2 4.36654 2 9.8C2 13.4667 4.19629 16.999 6.36628 19.5264C7.46827 20.8099 8.60528 21.8831 9.54221 22.6425C10.0094 23.0211 10.4401 23.3326 10.8024 23.5554C10.9824 23.666 11.1618 23.765 11.3314 23.8396C11.4689 23.9001 11.7187 24 12 24C12.2813 24 12.5311 23.9001 12.6686 23.8396C12.8382 23.765 13.0176 23.666 13.1976 23.5554C13.5599 23.3326 13.9906 23.0211 14.4578 22.6425C15.3947 21.8831 16.5317 20.8099 17.6337 19.5264C19.8037 16.999 22 13.4667 22 9.8C22 4.36654 17.5015 0 12 0ZM4 9.8C4 5.51325 7.56042 2 12 2C16.4396 2 20 5.51325 20 9.8C20 12.7333 18.1963 15.801 16.1163 18.2236C15.0933 19.4151 14.0428 20.4044 13.1985 21.0888C12.775 21.432 12.4166 21.6877 12.15 21.8517C12.093 21.8868 12.043 21.9158 12 21.9396C11.957 21.9158 11.907 21.8868 11.85 21.8517C11.5834 21.6877 11.225 21.432 10.8015 21.0888C9.95722 20.4044 8.90673 19.4151 7.88372 18.2236C5.80371 15.801 4 12.7333 4 9.8Z"
                                fill="#1E1E1E"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="tag_event_box">
                      <h4 className="event-fildsTitle">
                        Filter By Price Range
                      </h4>
                      <div className="rangeSliderDiv" style={{ width: "98%" }}>
                        {/* Slider */}
                        {filter_max_price && (
                          <Slider
                            value={priceRangeValue}
                            onChange={handleRangeChange}
                            valueLabelDisplay="auto"
                            disableSwap
                            max={parseInt(filter_max_price)}
                            min={0}
                          />
                        )}

                        <div className="priceFilterCounter">
                          <p>
                            Min -<span>{minPriceValue}</span>{" "}
                          </p>
                          <p>
                            Max -<span>{maxPriceValue}</span>{" "}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="tag_event_box">
                      <h4 className="event-fildsTitle">
                        Filter By Star Rating
                      </h4>

                      {/* <ul className="ratingFilterDiv">
                <li>
                <a href="#!" className="ratingFilterBox">
                <StarRating />
                </a>
                </li>
                </ul> */}

                      <ul className="ratingFilterDiv">
                        <li>
                          <a
                            href=""
                            onClick={(e) => {
                              e.preventDefault();
                              setValue("rating", 4);
                            }}
                            className="ratingFilterBox"
                          >
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            & Up
                          </a>
                        </li>
                        <li>
                          <a
                            href=""
                            onClick={(e) => {
                              e.preventDefault();
                              setValue("rating", 3);
                            }}
                            className="ratingFilterBox"
                          >
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            & Up
                          </a>
                        </li>
                        <li>
                          <a
                            href=""
                            onClick={(e) => {
                              e.preventDefault();
                              setValue("rating", 2);
                            }}
                            className="ratingFilterBox"
                          >
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            & Up
                          </a>
                        </li>
                        <li>
                          <a
                            href=""
                            onClick={(e) => {
                              e.preventDefault();
                              setValue("rating", 1);
                            }}
                            className="ratingFilterBox"
                          >
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                fill="#34A853"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <svg
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13.73 3.50965L15.49 7.02965C15.73 7.51965 16.37 7.98965 16.91 8.07965L20.1 8.60965C22.14 8.94965 22.62 10.4296 21.15 11.8896L18.67 14.3696C18.25 14.7896 18.02 15.5996 18.15 16.1796L18.86 19.2496C19.42 21.6796 18.13 22.6196 15.98 21.3496L12.99 19.5796C12.45 19.2596 11.56 19.2596 11.01 19.5796L8.02 21.3496C5.88 22.6196 4.58 21.6696 5.14 19.2496L5.85 16.1796C5.98 15.5996 5.75 14.7896 5.33 14.3696L2.85 11.8896C1.39 10.4296 1.86 8.94965 3.9 8.60965L7.09 8.07965C7.62 7.98965 8.26 7.51965 8.5 7.02965L10.26 3.50965C11.22 1.59965 12.78 1.59965 13.73 3.50965Z"
                                stroke="#34A853"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            & Up
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="offcanvas-footer">
                  <div className="offcanvas_buttonBox">
                    <button
                      type="button"
                      onClick={(e) => resetSearch()}
                      className="offcanvas_borderBtn"
                      data-bs-dismiss="offcanvas"
                      aria-label="Close"
                    >
                      Reset
                    </button>
                    <button
                      type="submit"
                      className="offcanvas_solidBtn"
                      data-bs-dismiss="offcanvas"
                      aria-label="Close"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* )}  */}
            {/* <a href="#!" className="loadButton">
              Load More
            </a> */}
          </div>
        </div>
      </section>
    </>
  );
};

export default FeatureServiceProvider;
