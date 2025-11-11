"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";

import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import { useSelector } from "react-redux";

import moment from "moment";
import BannerSection from "@/components/BannerSection";
import MessageIcon from "@/components/homepage/MessageIcon";
import DashSidebar from "@/components/DashSidebar";
import { COMMON_MODAL } from "@/utils/constant";
function ViewSingleProposal({ job_id }) {
  const { request, response, loading } = useRequest();
  const { user } = useSelector((state) => state.auth);
  const [otherBids, setOtherBids] = useState([]);
  const [otherBidsTotalCount, setOtherBidsTotalCount] = useState(0);
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  const [page, setpage] = useState(1);
  let perpage = 10;

  useEffect(() => {
    if (selected_languageCode) {
      request(
        "GET",
        `${apis.GET_SINGLE_BIDINSIGHT}?page=${page}&limit=${perpage}&job_id=${job_id}`
      );
    }
  }, [selected_languageCode]);



  let proposal_data = useMemo(() => {
    if (response?.data) {
      setOtherBids([...otherBids, ...response?.data?.other_provider]);
      setOtherBidsTotalCount(response?.data?.other_provider_count);

      return response?.data;
    }
  }, [response]);

  const loadMore = (e) => {
    e.preventDefault();

    const nextPage = page + 1;
    setpage(nextPage);
    request(
      "GET",
      `${apis.GET_SINGLE_BIDINSIGHT}?page=${nextPage}&limit=${perpage}&job_id=${job_id}`
    );
  };

  return (
    <>
      <BannerSection
        heading="Dashboard"
        page="Dashboard"
        breadcums={[
          {
            path: "/",
            name: "Home",
          },
        ]}
      />
      <MessageIcon />
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-bgColorBox dash_mian_box">
                  {proposal_data?.provider_Proposal && (
                    <YourProposal data={proposal_data?.provider_Proposal} />
                  )}
                  {proposal_data?.awareded_provider && (
                    <AwardedProposal data={proposal_data?.awareded_provider} />
                  )}
                  {otherBids.length ? (
                    <OtherProvider
                      data={otherBids}
                      count={otherBidsTotalCount}
                    />
                  ) : (
                    ""
                  )}
                  {otherBidsTotalCount > otherBids?.length ? (
                    <div
                      className="loadMoreButton mb-0"
                      style={{ cursor: "pointer" }}
                    >
                      <a className="loadButton" onClick={loadMore}>
                        {COMMON_MODAL[selected_languageCode].LOAD_MORE}
                      </a>
                    </div>
                  ) : (
                    ""
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default ViewSingleProposal;

const YourProposal = ({ data }) => {
  return (
    <>
      <div className="heading-style1">Your Proposal</div>
      <div class="newJob_card bid-insights">
        <div class="job_whiteBox">
          <div class="job_leftImg">
            <img
              src={BASEURL + "/" + data.provider[0]?.profilePic}
              alt=""
              className="userPic"
            />
          </div>

          <div class="newJob_infoDlt">
            <div class="job_resumeName">
              <h3 class="job_nameUser">
                {data?.provider.length ? data?.provider[0]?.fullName : ""}
              </h3>
              <h3 class="job_nameUser">
                <span>AED {data?.price}</span>
              </h3>
            </div>

            <div class="bid-ratings">
              <RatingComponent
                averageRating={data?.provider[0]?.averageRating}
                count={data?.provider[0]?.count}
              />

              <div class="bid-country">
                <img
                  src={`https://purecatamphetamine.github.io/country-flag-icons/3x2/${data?.provider[0].country_flag_code?.toUpperCase()}.svg`}
                  alt=""
                />{" "}
                {data?.provider[0].country}
              </div>
            </div>
            {/* <div class="job_fildText">
              Mollit in laborum tempor Lorem incididunt irure.{" "}
            </div> */}

            <div className="bid-desc">
              {data?.note.length > 50 ? data?.note.slice(0, 49) : data?.note}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const AwardedProposal = ({ data }) => {
  return (
    <>
      <div className="heading-style1 mt-4">Awarded Freelancers</div>
      <div class="newJob_card bid-insights">
        <div class="job_whiteBox">
          <div class="job_leftImg">
            <img
              src={BASEURL + "/" + data.provider[0]?.profilePic}
              alt=""
              className="userPic"
            />
          </div>

          <div class="newJob_infoDlt">
            <div class="job_resumeName">
              <h3 class="job_nameUser">{data?.provider[0]?.fullName}</h3>
              <h3 class="job_nameUser">
                <span>AED {data?.price}</span>
              </h3>
            </div>

            <div class="bid-ratings">
              <RatingComponent
                averageRating={data?.averageRating}
                count={data?.count}
              />

              <div class="bid-country">
                <img
                  src={`https://purecatamphetamine.github.io/country-flag-icons/3x2/${data?.provider[0].country_flag_code?.toUpperCase()}.svg`}
                  alt=""
                />{" "}
                {data?.provider[0].country}
              </div>
            </div>
            <div class="job_fildText">
              {data?.provider?.length &&
                data?.provider[0]?.skills?.map((it) => {
                  return (
                    <>
                      {it} <span className="borderLine"></span>
                    </>
                  );
                })}
              {/* UI/UX Designer <span className="borderLine"></span> Web Designer{" "}
              <span className="borderLine"></span> React.js{" "}
              <span className="borderLine"></span> */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const OtherProvider = ({ data, count }) => {
  return (
    <>
      <div className="heading-style1 mt-4">Other</div>
      <div class="newJob_card bid-insights">
        {data.map((it, i) => {
          return (
            <div key={i} class="job_whiteBox">
              <div class="job_leftImg">
                <img
                  src={BASEURL + "/" + it.provider[0]?.profilePic}
                  alt=""
                  className="userPic"
                />
              </div>

              <div class="newJob_infoDlt">
                <div class="job_resumeName">
                  <h3 class="job_nameUser">{it?.provider[0]?.fullName}</h3>
                  <h3 class="job_nameUser">
                    <span>AED {it?.price}</span>
                  </h3>
                </div>

                <div class="bid-ratings">
                  <RatingComponent
                    averageRating={it?.provider[0]?.averageRating}
                    count={it?.provider[0]?.count}
                  />
                
                  <div class="bid-country">
                    <img
                      src={`https://purecatamphetamine.github.io/country-flag-icons/3x2/${it?.provider[0].country_flag_code?.toUpperCase()}.svg`}
                      alt=""
                    />{" "}
                    {it?.provider[0].country}
                    {/* United States */}
                  </div>
                </div>
                <div class="job_fildText">
                  {it?.provider?.length &&
                    it?.provider[0]?.skills?.map((it) => {
                      return (
                        <>
                          {it} <span className="borderLine"></span>
                        </>
                      );
                    })}
                  
                </div>
              </div>
            </div>
          );
        })}

       
      </div>
    </>
  );
};

const RatingComponent = ({ averageRating, count }) => {
  // Create an array of stars based on the average rating
  const totalStars = 5; // Total number of stars in the rating system
  const fullStars = Math.floor(averageRating); // Number of full stars
  const hasHalfStar = averageRating % 1 !== 0; // Check if there should be a half star
  const emptyStars = totalStars - Math.ceil(averageRating); // Remaining empty stars

  // Dynamically create the SVG stars
  const renderStars = () => {
    let stars = [];

    // Add full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <svg
          key={`full-${i}`}
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M9.15523 2.34001L10.3286 4.68668C10.4886 5.01334 10.9152 5.32668 11.2752 5.38668L13.4019 5.74001C14.7619 5.96668 15.0819 6.95334 14.1019 7.92668L12.4486 9.58001C12.1686 9.86001 12.0152 10.4 12.1019 10.7867L12.5752 12.8333C12.9486 14.4533 12.0886 15.08 10.6552 14.2333L8.66189 13.0533C8.30189 12.84 7.70856 12.84 7.34189 13.0533L5.34856 14.2333C3.92189 15.08 3.05523 14.4467 3.42856 12.8333L3.90189 10.7867C3.98856 10.4 3.83523 9.86001 3.55523 9.58001L1.90189 7.92668C0.928559 6.95334 1.24189 5.96668 2.60189 5.74001L4.72856 5.38668C5.08189 5.32668 5.50856 5.01334 5.66856 4.68668L6.84189 2.34001C7.48189 1.06668 8.52189 1.06668 9.15523 2.34001Z"
            fill="#34A853"
          />
        </svg>
      );
    }

    // Add half star if applicable
    if (hasHalfStar) {
      stars.push(
        <svg
          key="half"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M9.15523 2.34001L10.3286 4.68668C10.4886 5.01334 10.9152 5.32668 11.2752 5.38668L13.4019 5.74001C14.7619 5.96668 15.0819 6.95334 14.1019 7.92668L12.4486 9.58001C12.1686 9.86001 12.0152 10.4 12.1019 10.7867L12.5752 12.8333C12.9486 14.4533 12.0886 15.08 10.6552 14.2333L8.66189 13.0533C8.30189 12.84 7.70856 12.84 7.34189 13.0533L5.34856 14.2333C3.92189 15.08 3.05523 14.4467 3.42856 12.8333L3.90189 10.7867C3.98856 10.4 3.83523 9.86001 3.55523 9.58001L1.90189 7.92668C0.928559 6.95334 1.24189 5.96668 2.60189 5.74001L4.72856 5.38668C5.08189 5.32668 5.50856 5.01334 5.66856 4.68668L6.84189 2.34001C7.48189 1.06668 8.52189 1.06668 9.15523 2.34001Z"
            fill="#F4B400"
          />
        </svg>
      );
    }

    // Add empty stars
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <svg
          key={`empty-${i}`}
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M9.15523 2.34001L10.3286 4.68668C10.4886 5.01334 10.9152 5.32668 11.2752 5.38668L13.4019 5.74001C14.7619 5.96668 15.0819 6.95334 14.1019 7.92668L12.4486 9.58001C12.1686 9.86001 12.0152 10.4 12.1019 10.7867L12.5752 12.8333C12.9486 14.4533 12.0886 15.08 10.6552 14.2333L8.66189 13.0533C8.30189 12.84 7.70856 12.84 7.34189 13.0533L5.34856 14.2333C3.92189 15.08 3.05523 14.4467 3.42856 12.8333L3.90189 10.7867C3.98856 10.4 3.83523 9.86001 3.55523 9.58001L1.90189 7.92668C0.928559 6.95334 1.24189 5.96668 2.60189 5.74001L4.72856 5.38668C5.08189 5.32668 5.50856 5.01334 5.66856 4.68668L6.84189 2.34001C7.48189 1.06668 8.52189 1.06668 9.15523 2.34001Z"
            fill="#D1D1D1"
          />
        </svg>
      );
    }

    return stars;
  };

  return (
    <div className="rating-nav">
      <span className="stars-svg">{renderStars()}</span>
      <span>
        ({averageRating?.toFixed(2) ?? 0}) ({count} reviews)
      </span>
    </div>
  );
};
