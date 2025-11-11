import React, { useEffect, useMemo, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import Loader from "../Loader";
import Rating from "@mui/material/Rating";
import moment from "moment";
import { useSelector } from "react-redux";
import { COMMON_MODAL, SERVICES_CONTENT, JOB_FILTER } from "@/utils/constant";

import { formatNumber } from "@/utils/helper";

const ReviewSection = ({
  initial_rating,
  initial_reviews,
  user_id,
  ratingCounting,
}) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  const ratings = [
    {
      id: "all-rating-tab",
      text: COMMON_MODAL[selected_languageCode]["ALL"],
      val: "",
      icon: null, // No icon for 'All'
    },
    {
      id: "first-rating-tab",
      text: "1",
      val: 1,
      icon: {
        path: "M9.15333 2.3399L10.3267 4.68656C10.4867 5.01323 10.9133 5.32656 11.2733 5.38656L13.4 5.73989C14.76 5.96656 15.08 6.95323 14.1 7.92656L12.4467 9.57989C12.1667 9.85989 12.0133 10.3999 12.1 10.7866L12.5733 12.8332C12.9467 14.4532 12.0867 15.0799 10.6533 14.2332L8.66 13.0532C8.3 12.8399 7.70667 12.8399 7.34 13.0532L5.34667 14.2332C3.92 15.0799 3.05333 14.4466 3.42667 12.8332L3.9 10.7866C3.98667 10.3999 3.83333 9.85989 3.55333 9.57989L1.9 7.92656C0.926667 6.95323 1.24 5.96656 2.6 5.73989L4.72667 5.38656C5.08 5.32656 5.50667 5.01323 5.66667 4.68656L6.84 2.3399C7.48 1.06656 8.52 1.06656 9.15333 2.3399Z", // Example SVG path for rating 1
      },
    },
    {
      id: "second-rating-tab",
      text: "2",
      val: 2,
      icon: {
        path: "M9.15333 2.3399L10.3267 4.68656C10.4867 5.01323 10.9133 5.32656 11.2733 5.38656L13.4 5.73989C14.76 5.96656 15.08 6.95323 14.1 7.92656L12.4467 9.57989C12.1667 9.85989 12.0133 10.3999 12.1 10.7866L12.5733 12.8332C12.9467 14.4532 12.0867 15.0799 10.6533 14.2332L8.66 13.0532C8.3 12.8399 7.70667 12.8399 7.34 13.0532L5.34667 14.2332C3.92 15.0799 3.05333 14.4466 3.42667 12.8332L3.9 10.7866C3.98667 10.3999 3.83333 9.85989 3.55333 9.57989L1.9 7.92656C0.926667 6.95323 1.24 5.96656 2.6 5.73989L4.72667 5.38656C5.08 5.32656 5.50667 5.01323 5.66667 4.68656L6.84 2.3399C7.48 1.06656 8.52 1.06656 9.15333 2.3399Z", // Example SVG path for rating 2
      },
    },
    {
      id: "third-rating-tab",
      text: "3",
      val: 3,
      icon: {
        path: "M9.15333 2.3399L10.3267 4.68656C10.4867 5.01323 10.9133 5.32656 11.2733 5.38656L13.4 5.73989C14.76 5.96656 15.08 6.95323 14.1 7.92656L12.4467 9.57989C12.1667 9.85989 12.0133 10.3999 12.1 10.7866L12.5733 12.8332C12.9467 14.4532 12.0867 15.0799 10.6533 14.2332L8.66 13.0532C8.3 12.8399 7.70667 12.8399 7.34 13.0532L5.34667 14.2332C3.92 15.0799 3.05333 14.4466 3.42667 12.8332L3.9 10.7866C3.98667 10.3999 3.83333 9.85989 3.55333 9.57989L1.9 7.92656C0.926667 6.95323 1.24 5.96656 2.6 5.73989L4.72667 5.38656C5.08 5.32656 5.50667 5.01323 5.66667 4.68656L6.84 2.3399C7.48 1.06656 8.52 1.06656 9.15333 2.3399Z", // Example SVG path for rating 3
      },
    },
    {
      id: "fourth-rating-tab",
      text: "4",
      val: 4,
      icon: {
        path: "M9.15333 2.3399L10.3267 4.68656C10.4867 5.01323 10.9133 5.32656 11.2733 5.38656L13.4 5.73989C14.76 5.96656 15.08 6.95323 14.1 7.92656L12.4467 9.57989C12.1667 9.85989 12.0133 10.3999 12.1 10.7866L12.5733 12.8332C12.9467 14.4532 12.0867 15.0799 10.6533 14.2332L8.66 13.0532C8.3 12.8399 7.70667 12.8399 7.34 13.0532L5.34667 14.2332C3.92 15.0799 3.05333 14.4466 3.42667 12.8332L3.9 10.7866C3.98667 10.3999 3.83333 9.85989 3.55333 9.57989L1.9 7.92656C0.926667 6.95323 1.24 5.96656 2.6 5.73989L4.72667 5.38656C5.08 5.32656 5.50667 5.01323 5.66667 4.68656L6.84 2.3399C7.48 1.06656 8.52 1.06656 9.15333 2.3399Z", // Example SVG path for rating 3
      },
    },
    {
      id: "fifth-rating-tab",
      text: "5",
      val: 5,
      icon: {
        path: "M9.15333 2.3399L10.3267 4.68656C10.4867 5.01323 10.9133 5.32656 11.2733 5.38656L13.4 5.73989C14.76 5.96656 15.08 6.95323 14.1 7.92656L12.4467 9.57989C12.1667 9.85989 12.0133 10.3999 12.1 10.7866L12.5733 12.8332C12.9467 14.4532 12.0867 15.0799 10.6533 14.2332L8.66 13.0532C8.3 12.8399 7.70667 12.8399 7.34 13.0532L5.34667 14.2332C3.92 15.0799 3.05333 14.4466 3.42667 12.8332L3.9 10.7866C3.98667 10.3999 3.83333 9.85989 3.55333 9.57989L1.9 7.92656C0.926667 6.95323 1.24 5.96656 2.6 5.73989L4.72667 5.38656C5.08 5.32656 5.50667 5.01323 5.66667 4.68656L6.84 2.3399C7.48 1.06656 8.52 1.06656 9.15333 2.3399Z", // Example SVG path for rating 3
      },
    },
    // You can continue adding more tabs here as needed
  ];

  const { request, response, loading } = useRequest();
  const [rating, setRating] = useState("");

  useEffect(() => {
    if (user_id) {
      request(
        "GET",
        `${apis.GET_REVIEW_BY_RATING_NUMBER}?rating=${rating}&user_id=${user_id}`
      );
    }
  }, [rating, user_id]);

  const reviews = useMemo(() => {
    if (response) {
      return response.data || [];
    }
    return [];
  }, [response]);

  let counting = useMemo(() => {
    if (ratingCounting?.length) {
      return [1, 2, 3, 4, 5].map((it, i) => {
        let find_data = ratingCounting.find((val) => val._id == it);
        if (find_data) {
         
          return {
            val: it,
            count: find_data?.total_count,
            percentage: (find_data.total_count / initial_reviews) * 100,
          };
        }
        return { val: it, count: 0, percentage: 0 };
      });
    }
  }, [ratingCounting]);


  return (
    <>
      {loading ? <Loader /> : null}

      <section className="review-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="rating_reviewBox">
                <h3 class="proDlt_title">
                  {COMMON_MODAL[selected_languageCode].REVIEWS}
                </h3>
                <div className="rating_box ">
                  <div className="ratingLeft-section">
                    <div className="rating_numberBox">
                      <span className="rating-number">
                        {Number(initial_rating) === initial_rating &&
                        initial_rating.toString().includes(".")
                          ? initial_rating?.toFixed(2)
                          : initial_rating}
                      </span>
                      <div className="rating_stars">
                        {initial_rating ? (
                          <Rating
                            className="rating_star_input"
                            defaultValue={initial_rating}
                            precision={0.5}
                            readOnly
                            size="large"
                          />
                        ) : (
                          ""
                        )}
                        
                      </div>
                      <span class="ratting_reviewTotel">
                        ({initial_rating}) {formatNumber(initial_reviews ?? 0)}{" "}
                        {COMMON_MODAL[selected_languageCode].REVIEWS}
                      </span>
                    </div>
                  </div>
                  <div className="ratingRight-section">
                    {counting &&
                      counting.reverse().map((it) => {
                        return (
                          <div className="rating-row">
                            <span>{it.val}</span>
                            <div className="progress-bar">
                              <div
                                className="progress"
                                style={{ width: it.percentage + "%" }}
                              ></div>
                            </div>
                            <span>{it.count}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="right_rating_view">
                <div className="rating_redioSelect">
                  <RatingTabs
                    onClick={(val) => setRating(val)}
                    ratings={ratings}
                  />
                  <div className="tab-content" id="myTabContent">
                    <div
                      className="tab-pane fade show active"
                      id="all-rating-tab-pane"
                      role="tabpanel"
                      aria-labelledby="all-rating-tab"
                      tabindex="0"
                    >
                      {reviews?.length ? (
                        reviews?.map((it) => {
                          return <ReviewInCard data={it} />;
                        })
                      ) : (
                        <span className="d-flex justify-content-center">
                          {COMMON_MODAL[selected_languageCode]["NO_REVIEW_YET"]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ReviewSection;

const ReviewInCard = ({ data }) => {
  return (
    <div className="reviewInCard">
      <div className="ReviewUserInfo">
        <div className="ReviewsUImg">
          <img
            src={
              data?.profilePic
                ? `${BASEURL}/${data?.profilePic}`
                : "/assets/img/userdummy.png"
            }
            alt="User Profile"
          />
          <h4>{data?.customer_id?.fullName}</h4>
        </div>
        <span className="rating_dateTag">
          {moment(data.createdAt).format("DD-MMMM-YYYY")}
        </span>
      </div>
      <div style={{ display: "flex" }}>
        <span>
          <Rating defaultValue={data?.rating} precision={0.5} readOnly />
        </span>
        <span className="ratting_reviewTotel">({data?.rating})</span>
      </div>
      <p className="rating_cardDesc">{data.reviews}</p>
    </div>
  );
};

const RatingTabs = ({ ratings, onClick }) => {
  // State to track the active tab
  const [activeTab, setActiveTab] = useState(ratings[0].id); // Default to the first tab

  // Function to handle tab change
  const handleTabChange = (tabId, val) => {
    setActiveTab(tabId);
    onClick(val);
  };

  return (
    <ul className="nav nav-tabs" id="myTab" role="tablist">
      {ratings.map((rating) => (
        <li className="nav-item" role="presentation" key={rating.id}>
          <button
            className={`nav-link ${activeTab === rating.id ? "active" : ""}`}
            id={`${rating.id}-tab`}
            data-bs-toggle="tab"
            data-bs-target={`#${rating.id}-tab-pane`}
            type="button"
            role="tab"
            aria-controls={`${rating.id}-tab-pane`}
            aria-selected={activeTab === rating.id ? "true" : "false"}
            onClick={() => handleTabChange(rating.id, rating.val)}
          >
            {/* Display the icon */}
            {rating.icon && (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d={rating.icon.path}
                  fill="currentcolor"
                  stroke="currentcolor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
            )}
            {/* Display the text */}
            {rating.text}
          </button>
        </li>
      ))}
    </ul>
  );
};
