"use client";
import React, { useEffect, useMemo, useState } from "react";
import BannerSection from "../BannerSection";
import {
  COMMON_MODAL,
  CUSTOMER_PROFILE_CONTENT,
  HEADER_CONTENT,
  JOB_FILTER,
  JOB_POST_INPUT_SELECT_LABLE,
  SERVICES_CONTENT,
} from "@/utils/constant";
import { useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import { useForm } from "react-hook-form";
import Loader from "../Loader";
import Link from "next/link";

import Slider from "@mui/material/Slider";
import StarRating from "../StarRating";
import MessageIcon from "../homepage/MessageIcon";
import NoRecordFound from "../NoRecordFound";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import GooglePlace from "../GooglePlace";
import ServiceProviderListingWithMap from "./ServiceProviderListingWithMap";
import { usePathname, useRouter } from "next/navigation";

const ServiceProviders = ({ params, searchParams }) => {
  const { current_latitude, current_longitude } = useSelector(
    (state) => state.setting
  );
  const {
    setValue,
    getValues,
    handleSubmit,
    reset,
    formState: { errors },
    register,
    watch,
  } = useForm({ defaultValues: { search: "", rating: "" } });
  const router = useRouter();
  const pathname = usePathname();
  const querySearch = new URLSearchParams(window.location.search);

  const { selected_languageCode, siteCommanData } = useSelector(
    (state) => state.site_feature
  );
  const { user } = useSelector((state) => state.auth);

  let filter_max_price = siteCommanData && siteCommanData?.Filter[0]?.value;

  const { request, response, loading, clear } = useRequest();
  const {
    request: intialDataRequest,
    response: intialDataResponse,
    loading: intialLoading,
  } = useRequest();
  const [visibleData, setVisibleData] = useState([]);
  const [categoryDetails, setcategoryDetails] = useState([]);

  const [totalCount, settotalCount] = useState(0);
  const [visibleWord, setVisibleWord] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const itemPerPage = 8;
  const { search, location } = getValues();

  const [show, setShow] = useState(null);
  const [priceRangeValue, setPriceRangeValue] = useState([
    0, 0,
    // parseInt(filter_max_price),
  ]);
  const [minPriceValue, setMinPriceValue] = useState(0);
  const [maxPriceValue, setMaxPriceValue] = useState(0);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    if (filter_max_price) {
      setMaxPriceValue(parseInt(filter_max_price));
      setPriceRangeValue([priceRangeValue[0], parseInt(filter_max_price)]);
    }
  }, [filter_max_price]);

  useMemo(() => {
    if (selected_languageCode) {
      reset({ search: "" });
      setCurrentPage(1);
      setVisibleData([]);
      setMinPriceValue(0);
      setMaxPriceValue(parseInt(filter_max_price));
      setPriceRangeValue([0, parseInt(filter_max_price)]);
    }
  }, [selected_languageCode]);

  const apiHitOnclick = (key) => {
    request(
      "GET",
      `${apis.GET_ALL_SERVICE_PROVIDER}/${params?.subcategory_slug}?language=${selected_languageCode}&search=${search}&start_price=&end_price=&page=${currentPage}&limit=${itemPerPage}&rating=&latitude=${current_latitude}&longitude=${current_longitude}&key=${key}`
    );
  };

  useEffect(() => {
    if (params?.subcategory_slug && selected_languageCode) {
      intialDataRequest(
        "GET",
        `${apis.GET_ALL_SERVICE_PROVIDER}/${
          params?.subcategory_slug
        }?language=${selected_languageCode}&search=${
          search || querySearch.get("search") || ""
        }&start_price=&end_price=&page=${currentPage}&limit=${itemPerPage}&rating=&latitude=${current_latitude}&longitude=${current_longitude}&key=${
          searchParams?.key
        }`
      );
    }
  }, [
    params?.subcategory_slug,
    selected_languageCode,
    current_latitude,
    current_longitude,
  ]);

  useMemo(() => {
    if (intialDataResponse) {
      if (intialDataResponse.status == true) {
        setVisibleData(intialDataResponse?.data);
        setcategoryDetails(intialDataResponse?.subcate);

        settotalCount(intialDataResponse?.totalCount);
      }
      // else {
      //   redirect("/services");
      // }
    }
  }, [intialDataResponse]);

  useMemo(() => {
    if (response) {
      if (response.status == true) {
        if (searchParams?.key == "map") {
          setVisibleData((pre) => response?.data);
        } else {
          setVisibleData((pre) => [...pre, ...response?.data]);
        }
        settotalCount(response?.totalCount);
      }
      // else {
      //   redirect("/services");
      // }
    }
  }, [response]);

  const loadMore = () => {
    let minPrice = minPriceValue ? minPriceValue : "";
    let maxPrice = maxPriceValue ? maxPriceValue : "";
    const { latitude, longitude } = getValues();
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    searchData(
      search,
      minPrice,
      maxPrice,
      nextPage,
      location,
      "",
      latitude,
      longitude
    );
    // const newVisibleData = userData?.slice(0, end);

    // setVisibleData(newVisibleData);
  };

  // function for More button to show more name

  const handleMoreWord = () => {
    // setVisibleWord((prev)=> prev + 1);
    setVisibleWord(true);
  };

  const searchData = (
    search,
    start_price,
    end_price,
    page,
    location,
    rating,
    longitude,
    latitude
  ) => {
    request(
      "GET",
      `${apis.GET_ALL_SERVICE_PROVIDER}/${
        params?.subcategory_slug
      }?language=${selected_languageCode}&search=${search}&start_price=${start_price}&end_price=${end_price}&page=${page}&limit=${itemPerPage}&location=${location}&rating=${rating}&latitude=${
        latitude ? latitude : current_latitude
      }&longitude=${longitude ? longitude : current_longitude}&key=${
        searchParams?.key
      }`
    );
  };

  const searchApply = (data) => {
    let minPrice = minPriceValue;
    let maxPrice = maxPriceValue;
    setVisibleData([]);
    setCurrentPage(1);
    searchData(
      data?.search,
      minPrice,
      maxPrice,
      1,
      data?.location || "",
      data?.rating || "",
      data?.longitude || 0,
      data?.latitude || 0
    );
  };

  const resetSearch = () => {
    reset({ search: "" });
    reset({ location: "" });
    setCurrentPage(1);
    setVisibleData([]);
    setMinPriceValue(0);
    setMaxPriceValue(parseInt(filter_max_price));
    setPriceRangeValue([0, parseInt(filter_max_price)]);
    searchData("", "", "", 1, "", "");
  };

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

  const saveAddressHandler = (address, geoLocation, key) => {
    setValue("address1", address);
  };
  const customOtherLoactionDetailHandler = (postalCode, city, state, key) => {
    // setValue("city", city);
    setValue("state", state);
    setValue("postal_code", postalCode);
  };

  // useEffect(() => {
  //   if (querySearch.get("search")) {
  //     setValue("search", querySearch.get("search"));
  //     searchApply({ search: querySearch.get("search"), ...getValues() });
  //   }
  // }, [querySearch.get("search")]);

  return (
    <>
      <BannerSection
        heading={SERVICES_CONTENT[selected_languageCode]?.SERVICE_PROVIDER}
        page={SERVICES_CONTENT[selected_languageCode]?.SERVICE_PROVIDER}
        home={SERVICES_CONTENT[selected_languageCode]?.HOME}
      />
      <MessageIcon />
      <section className="services-wrapper section-padding pb-0">
        <div className="container">
          <h2 className="default-heading m-0">{categoryDetails?.name}</h2>
          <p
            dangerouslySetInnerHTML={{
              __html: categoryDetails?.description,
            }}
          ></p>

          <div className="provider_filterBox">
            <h2 className="default-heading m-0">
              {SERVICES_CONTENT[selected_languageCode].SERVICE_PROVIDER}

              {/* Service Providers */}
            </h2>
            <div className="view_tab">
              <div>
                <ul
                  class="nav nav-tabs view_tab_track"
                  id="myTab"
                  role="tablist"
                >
                  <li
                    class="nav-item"
                    role="presentation"
                    onClick={() => {
                      router.push(`${pathname}?key=list`);
                      router.refresh();
                      setVisibleData([]);
                      apiHitOnclick("");
                    }}
                  >
                    <button
                      class={`nav-link ${
                        searchParams.key != "map" ? "active" : ""
                      }`}
                      id="home-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#home-tab-pane"
                      type="button"
                      role="tab"
                      aria-controls="home-tab-pane"
                      aria-selected="true"
                    >
                      {SERVICES_CONTENT[selected_languageCode]["List View"]}
                    </button>
                  </li>
                  <li
                    class="nav-item"
                    role="presentation"
                    onClick={() => {
                      router.push(`${pathname}?key=map`);
                      router.refresh();
                      setVisibleData([]);
                      apiHitOnclick("map");
                    }}
                  >
                    <button
                      class={`nav-link ${
                        searchParams.key == "map" ? "active" : ""
                      }`}
                      id="profile-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#profile-tab-pane"
                      type="button"
                      role="tab"
                      aria-controls="profile-tab-pane"
                      aria-selected="false"
                    >
                      {SERVICES_CONTENT[selected_languageCode]["Map View"]}
                    </button>
                  </li>
                </ul>
              </div>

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
          </div>
          {loading || intialLoading ? (
            <>
              <Loader />
            </>
          ) : visibleData?.length ? (
            <>
              <div className="row g-4">
                {searchParams.key == "map" ? (
                  <ServiceProviderListingWithMap
                    params={params}
                    visibleData={visibleData}
                    selected_languageCode={selected_languageCode}
                    latitude={getValues("latitude")}
                    longitude={getValues("longitude")}
                  />
                ) : (
                  visibleData?.map((item, index) => {
                    let otherworkingService = "";
                    item?.otherdata?.subCategory?.map((it, i, array) => {
                      otherworkingService += it?.content[0].name;
                      if (i < array.length - 1) {
                        otherworkingService += ",";
                      }
                    });

                    const wordsArray = otherworkingService
                      .split(",")
                      .map((word) => word.trim());
                    return (
                      <div className="col-lg-4 col-md-6">
                        {/* <--recommended class provid_recommended--> */}

                        <div
                          className={`provider_cardBox ${
                            item?.hasPromotion == true
                              ? "provid_recommended"
                              : ""
                          }`}
                        >
                          {item?.hasPromotion == true ? (
                            <span className="recommendedTag">
                              {
                                SERVICES_CONTENT[selected_languageCode][
                                  "RECOMMENDED"
                                ]
                              }
                            </span>
                          ) : null}
                          <div className="provider_cardFlex">
                            <div className="provider_userImg">
                              <img
                                src={
                                  item.profilePic
                                    ? `${BASEURL}/${item.profilePic}`
                                    : "/assets/img/userdummy.png"
                                }
                                alt=""
                              />
                            </div>
                            <div className="provider_userDlt">
                              <div className="proName_ratting">
                                <Link
                                  href={`/services/${params?.service_slug}/${params?.subcategory_slug}/${item.slug}?recomend=${item?.hasPromotion}`}
                                  className="provi_userName"
                                >
                                  {item.firstName} {item.lastName}
                                </Link>

                                <Link
                                  href={`/services/${params?.service_slug}/${params?.subcategory_slug}/${item.slug}}`}
                                  className="provi_userRating"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                                      fill="#FBC418"
                                    />
                                  </svg>
                                  {item?.reviews_rating?.averageRating
                                    ? item?.reviews_rating?.averageRating.toFixed(
                                        1
                                      )
                                    : 0}
                                  (
                                  {item?.reviews_rating?.count
                                    ? item?.reviews_rating?.count
                                    : 0}{" "}
                                  {COMMON_MODAL[selected_languageCode].REVIEWS})
                                </Link>
                              </div>
                              <div className="provi_userLevel">
                                {SERVICES_CONTENT[selected_languageCode].LEVEL}{" "}
                                - {item?.exprience_level}
                                {/* {SERVICES_CONTENT[selected_languageCode].LEVEL} */}
                                {/* Level - 24 */}
                                <span>
                                  {item?.exprience_level <= 25 ? (
                                    <>
                                      <Common />
                                      {
                                        CUSTOMER_PROFILE_CONTENT[
                                          selected_languageCode
                                        ]["COMMAN"]
                                      }
                                      {/* {SERVICES_CONTENT[selected_languageCode].COMMON} */}
                                    </>
                                  ) : item?.exprience_level <= 45 ? (
                                    <>
                                      <Rare />
                                      {
                                        CUSTOMER_PROFILE_CONTENT[
                                          selected_languageCode
                                        ]["RARE"]
                                      }
                                      {/* {CUSTOMER_PROFILE_CONTENT[selected_languageCode].RARE} */}
                                    </>
                                  ) : item?.exprience_level <= 59 ? (
                                    <>
                                      <Epic />
                                      {
                                        CUSTOMER_PROFILE_CONTENT[
                                          selected_languageCode
                                        ]["EPIC"]
                                      }
                                      {/* {CUSTOMER_PROFILE_CONTENT[selected_languageCode].EPIC} */}
                                    </>
                                  ) : item?.exprience_level > 59 ? (
                                    <>
                                      <Legendary />
                                      {
                                        CUSTOMER_PROFILE_CONTENT[
                                          selected_languageCode
                                        ]["LEGENDARY"]
                                      }
                                      {/* {CUSTOMER_PROFILE_CONTENT[selected_languageCode].LEGENDARY} */}
                                    </>
                                  ) : (
                                    " "
                                  )}
                                  {/* <svg
                                  width="20"
                                  height="21"
                                  viewBox="0 0 20 21"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <ellipse
                                    cx="10"
                                    cy="10.0653"
                                    rx="10"
                                    ry="10.0653"
                                    fill="white"
                                  />
                                  <path
                                    d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                                    fill="#00207D"
                                  />
                                  <path
                                    d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                                    fill="#34A853"
                                  />
                                </svg> */}
                                  {/* {SERVICES_CONTENT[selected_languageCode].COMMON} */}
                                  {/* Common */}
                                </span>
                              </div>
                              <div className="provi_categoText">
                                {
                                  SERVICES_CONTENT[selected_languageCode]
                                    .JOB_COMPLETED
                                }{" "}
                                :{" "}
                                <strong>
                                  {" "}
                                  {item?.totalCompleteJob?.count
                                    ? `${item?.totalCompleteJob?.count}`
                                    : 0}{" "}
                                </strong>
                              </div>
                              <div className="provi_categoText">
                                {
                                  SERVICES_CONTENT[selected_languageCode]
                                    .SERVICES
                                }{" "}
                                :{" "}
                                {otherworkingService.length > 25 ? (
                                  <>
                                    {show == index
                                      ? otherworkingService
                                      : otherworkingService.endsWith(",")
                                      ? otherworkingService.slice(0, 24) + "..."
                                      : otherworkingService.slice(0, 24) +
                                        "..."}

                                    {show != index ? (
                                      <a
                                        style={{
                                          color:
                                            "var(--theme-primary-green-color)",
                                          cursor: "pointer",
                                        }}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          setShow(index);
                                        }}
                                      >
                                        {
                                          SERVICES_CONTENT[
                                            selected_languageCode
                                          ].MORE
                                        }
                                        {/* more */}
                                      </a>
                                    ) : (
                                      <a
                                        style={{
                                          color:
                                            "var(--theme-primary-green-color)",
                                          cursor: "pointer",
                                        }}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          setShow(null);
                                        }}
                                      >
                                        {
                                          SERVICES_CONTENT[
                                            selected_languageCode
                                          ].LESS
                                        }
                                        {/* less */}
                                      </a>
                                    )}
                                  </>
                                ) : (
                                  otherworkingService
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="provi_viewDltBox">
                            <h4>
                              {SERVICES_CONTENT[selected_languageCode].AED}{" "}
                              {item.services.price}/
                              <span>
                                {SERVICES_CONTENT[selected_languageCode].H}
                              </span>
                            </h4>
                            {/*recommended button class =>recommended_cardBtn */}
                            <Link
                              href={`/services/${params?.service_slug}/${params?.subcategory_slug}/${item.slug}?recomend=${item?.hasPromotion}`}
                              className="btn-primary font-weight"
                            >
                              {
                                SERVICES_CONTENT[selected_languageCode]
                                  .VIEW_DETAILS
                              }
                              {/* View Details */}
                            </Link>
                          </div>
                        </div>

                        {/* <div className="provider_cardBox provid_recommended">
                    <span className="recommendedTag">Recommended</span>
                    <div className="provider_cardFlex">
                      <div className="provider_userImg">
                        <img src={`${BASEURL}/${item.profilePic}`} alt="" />
                      </div>
                      <div className="provider_userDlt">
                        <div className="proName_ratting">
                          <a href="#!" className="provi_userName">
                            {item.firstName} {item.lastName}
                          </a>
                          <a href="#!" className="provi_userRating">
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                                fill="#FBC418"
                              />
                            </svg>
                            4.5
                          </a>
                        </div>
                        <div className="provi_userLevel">
                          Level - 24
                          <span>
                            <svg
                              width="20"
                              height="21"
                              viewBox="0 0 20 21"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <ellipse
                                cx="10"
                                cy="10.0653"
                                rx="10"
                                ry="10.0653"
                                fill="white"
                              />
                              <path
                                d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                                fill="#00207D"
                              />
                              <path
                                d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                                fill="#34A853"
                              />
                            </svg>
                            Common
                          </span>
                        </div>
                        <div className="provi_categoText">
                          Job Completed : <strong> 250 </strong>
                        </div>
                        <div className="provi_categoText">
                          Services :{otherworkingService}
                          {/* {item.otherdata.subCategory[index].content[0].name},
                          {item.otherdata.subCategory[index].content[0].slug}... */}
                        {/* <a href="#!">more</a>
                        </div>
                      </div>
                    </div>
                    <div className="provi_viewDltBox">
                      <h4>
                        AED {item.services.price}/<span>h</span>
                      </h4>
                      <a
                        href="#!"
                        className="btn-primary font-weight recommended_cardBtn"
                      >
                        View Details
                      </a>
                    </div>
                  </div> */}
                      </div>
                    );
                  })
                )}
                {/* <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox provid_recommended">
                <span className="recommendedTag">Recommended</span>
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/user-img02.png" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                   
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "} 
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a
                    href="#!"
                    className="btn-primary font-weight recommended_cardBtn"
                  >
                    View Details
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox">
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/user01.png" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "}
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a href="#!" className="btn-primary font-weight">
                    View Details
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox">
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/user-img01.png" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "}
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a href="#!" className="btn-primary font-weight">
                    View Details
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox">
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/user-img03.png" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "}
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a href="#!" className="btn-primary font-weight">
                    View Details
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox">
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/team1.jpg" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "}
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a href="#!" className="btn-primary font-weight">
                    View Details
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox">
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/team4.jpg" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "}
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a href="#!" className="btn-primary font-weight">
                    View Details
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox">
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/team3.jpg" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "}
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a href="#!" className="btn-primary font-weight">
                    View Details
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-4 col-xxl-3 col-md-6">
              <div className="provider_cardBox">
                <div className="provider_cardFlex">
                  <div className="provider_userImg">
                    <img src="/assets/img/user02.png" alt="" />
                  </div>
                  <div className="provider_userDlt">
                    <div className="proName_ratting">
                      <a href="#!" className="provi_userName">
                        John Doe
                      </a>
                      <a href="#!" className="provi_userRating">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M14.6565 7.14863L11.8377 9.60863L12.6821 13.2711C12.7268 13.4626 12.714 13.663 12.6454 13.8472C12.5768 14.0315 12.4555 14.1914 12.2965 14.3071C12.1375 14.4227 11.9479 14.489 11.7515 14.4975C11.555 14.5059 11.3605 14.4564 11.1921 14.3549L7.99771 12.4174L4.81021 14.3549C4.64182 14.4564 4.44724 14.5059 4.25082 14.4975C4.05439 14.489 3.86483 14.4227 3.70583 14.3071C3.54683 14.1914 3.42545 14.0315 3.35686 13.8472C3.28828 13.663 3.27553 13.4626 3.32021 13.2711L4.16333 9.61238L1.34396 7.14863C1.19484 7.02002 1.08701 6.85024 1.03399 6.66059C0.980978 6.47094 0.985134 6.26986 1.04594 6.08257C1.10675 5.89527 1.2215 5.7301 1.37581 5.60776C1.53011 5.48542 1.71711 5.41137 1.91333 5.39488L5.62958 5.073L7.08021 1.613C7.15596 1.43145 7.28374 1.27637 7.44745 1.16729C7.61116 1.05821 7.80349 1 8.00021 1C8.19693 1 8.38926 1.05821 8.55297 1.16729C8.71668 1.27637 8.84446 1.43145 8.92021 1.613L10.3752 5.073L14.0902 5.39488C14.2864 5.41137 14.4734 5.48542 14.6277 5.60776C14.782 5.7301 14.8968 5.89527 14.9576 6.08257C15.0184 6.26986 15.0226 6.47094 14.9695 6.66059C14.9165 6.85024 14.8087 7.02002 14.6596 7.14863H14.6565Z"
                            fill="#FBC418"
                          />
                        </svg>
                        4.5
                      </a>
                    </div>
                    <div className="provi_userLevel">
                      Level - 24
                      <span>
                        <svg
                          width="20"
                          height="21"
                          viewBox="0 0 20 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <ellipse
                            cx="10"
                            cy="10.0653"
                            rx="10"
                            ry="10.0653"
                            fill="white"
                          />
                          <path
                            d="M9.84615 4.02637C8.29566 4.02637 6.80867 4.66263 5.7123 5.79519C4.61593 6.92775 4 8.46384 4 10.0655C4 11.6672 4.61593 13.2033 5.7123 14.3358C6.80866 15.4684 8.29566 16.1047 9.84615 16.1047L9.84615 10.0655V4.02637Z"
                            fill="#00207D"
                          />
                          <path
                            d="M9.84623 16.1045C11.3967 16.1045 12.8837 15.4682 13.9801 14.3357C15.0765 13.2031 15.6924 11.667 15.6924 10.0653C15.6924 8.46366 15.0765 6.92758 13.9801 5.79502C12.8837 4.66246 11.3967 4.02619 9.84623 4.02619L9.84623 10.0653L9.84623 16.1045Z"
                            fill="#34A853"
                          />
                        </svg>
                        Common
                      </span>
                    </div>
                    <div className="provi_categoText">
                      Job Completed : <strong> 250 </strong>
                    </div>
                    <div className="provi_categoText">
                      Services : Home Service, Graphic Design...{" "}
                      <a href="#!">more</a>
                    </div>
                  </div>
                </div>
                <div className="provi_viewDltBox">
                  <h4>
                    AED 15/<span>h</span>
                  </h4>
                  <a href="#!" className="btn-primary font-weight">
                    View Details
                  </a>
                </div>
              </div>
            </div> */}
              </div>
            </>
          ) : (
            <NoRecordFound />
          )}

          <div className="loadMoreButton">
            {/* {visibleData.length < userData.length && (  */}
            {totalCount > visibleData.length ? (
              <a href="#!" className="loadButton" onClick={loadMore}>
                {COMMON_MODAL[selected_languageCode].LOAD_MORE}
                {/* Load More */}
              </a>
            ) : (
              ""
            )}
            {/* )}  */}
            {/* <a href="#!" className="loadButton">
              Load More
            </a> */}
          </div>
        </div>
      </section>

      <div
        className="offcanvas offcanvas-end offcanvas_theme"
        tabindex="-1"
        id="offcanvasRightFilter"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className="offcanvas-header">
          <h5 className="event_offcanTitle">
            {JOB_FILTER[selected_languageCode]["FILTERS"]}
          </h5>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>
        <form className="offcanvas-body" onSubmit={handleSubmit(searchApply)}>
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
                    placeholder={
                      HEADER_CONTENT[selected_languageCode]["Search"]
                    }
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
                <h4 className="event-fildsTitle">
                  {JOB_FILTER[selected_languageCode]["Filter By Location"]}
                </h4>
                <div className="form-group mb-0">
                  <label className="form-label">
                    {" "}
                    {JOB_FILTER[selected_languageCode]["Location"]}
                  </label>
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
                      // defaultAddress={user?.city}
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
                  {JOB_FILTER[selected_languageCode]["Filter By Price Range"]}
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
                      {JOB_FILTER[selected_languageCode]["Min"]}-
                      <span>{minPriceValue}</span>{" "}
                    </p>
                    <p>
                      {JOB_FILTER[selected_languageCode]["Max"]} -
                      <span>{maxPriceValue}</span>{" "}
                    </p>
                  </div>
                </div>
              </div>

              <div className="tag_event_box">
                <h4 className="event-fildsTitle">
                  {JOB_FILTER[selected_languageCode]["Filter By Star Rating"]}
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
                      className={`ratingFilterBox ${
                        watch("rating", 4) === 4 ? "active_rating" : ""
                      }`}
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
                      {JOB_FILTER[selected_languageCode]["& Up"]}{" "}
                    </a>
                  </li>
                  <li>
                    <a
                      href=""
                      onClick={(e) => {
                        e.preventDefault();
                        setValue("rating", 3);
                      }}
                      className={`ratingFilterBox ${
                        watch("rating", 3) === 3 ? "active_rating" : ""
                      }`}
                    >
                      {" "}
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
                      {JOB_FILTER[selected_languageCode]["& Up"]}{" "}
                    </a>
                  </li>
                  <li>
                    <a
                      href=""
                      onClick={(e) => {
                        e.preventDefault();
                        setValue("rating", 2);
                      }}
                      className={`ratingFilterBox ${
                        watch("rating", 2) === 2 ? "active_rating" : ""
                      }`}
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
                      {JOB_FILTER[selected_languageCode]["& Up"]}{" "}
                    </a>
                  </li>
                  <li>
                    <a
                      href=""
                      onClick={(e) => {
                        e.preventDefault();
                        setValue("rating", 1);
                      }}
                      className={`ratingFilterBox ${
                        watch("rating", 1) === 1 ? "active_rating" : ""
                      }`}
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
                      {JOB_FILTER[selected_languageCode]["& Up"]}{" "}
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
                {JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]["RESET"]}
              </button>
              <button
                type="submit"
                className="offcanvas_solidBtn"
                data-bs-dismiss="offcanvas"
                aria-label="Close"
              >
                {JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]["APPLY"]}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default ServiceProviders;
