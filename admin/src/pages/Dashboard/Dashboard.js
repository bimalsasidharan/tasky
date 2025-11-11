import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Chart from "../../components/Chart/Chart";
import useRequest from "../../hooks/useRequest";
import ProviderChart from "../../components/Chart/ProviderChart";
import TransactionChart from "../../components/Chart/TransactionChart";

const Dashboard = () => {
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totaProviders, setProviders] = useState(0);
  const [total_commission, settotal_commission] = useState(0);
  const [cardData, setCardData] = useState(null);



  const { request, response } = useRequest();

  useEffect(() => {
    request("GET", "user/latest");
    document.title = "Dashboard - Tasky";
  }, []);

  useEffect(() => {
    if (response) {
      const {
        totalCustomer,
        totalProvider,
        total_commission,
        total_ActiveSubscriptionPlan,
        total_ActivePromotionPlan,
        total_jobs,
        total_completejob,
        total_processjob,
      } = response;

      setCardData([
        {
          count: totalCustomer,
          path: "/customers",
          lable: "Customers",
          icon: <UserSvg />,
        },
        {
          count: totalProvider,
          path: "/serviceprovider",
          lable: "Providers",
          icon: <UserSvg />,
        },
        {
          count: total_commission,
          path: "/transaction",
          lable: "Admin Commission",
          icon: <CommissionSvg />,
        },
        {
          count: total_ActivePromotionPlan,
          path: "/view-promotion-plan",
          lable: "Current Active Purchased Promotions Plans",
          icon: <SubscriptionSvg />,
        },
        {
          count: total_ActiveSubscriptionPlan,
          path: "/view-subscription-plan",
          lable: "Current Active Purchased Subscription Plans",
          icon: <SubscriptionSvg />,
        },
        {
          count: total_jobs,
          path: "/jobs",
          lable: "Total Jobs",
          icon: <JobsSvg />,
        },
        {
          count: total_processjob,
          path: "/jobs",
          lable: "Current Processing Jobs",
          icon: <JobsSvg />,
        },
        {
          count: total_completejob,
          path: "/jobs",
          lable: "Completed Jobs",
          icon: <JobsSvg />,
        },
      ]);
      setTotalCustomers(totalCustomer);
      setProviders(totalProvider);
      settotal_commission(total_commission);
      // setTotalVendors(totalVendors);
      // setTotalProducts(totalProducts);
    }
  }, [response]);

  return (
    <>
      <div
        className="content  d-flex flex-column flex-column-fluid"
        id="kt_content"
      >
        <div
          className="subheader py-2 py-lg-4  subheader-solid "
          id="kt_subheader"
        >
          <div className=" container-fluid  d-flex align-items-center justify-content-between flex-wrap flex-sm-nowrap">
            <div className="d-flex align-items-center flex-wrap mr-1">
              <div className="d-flex align-items-baseline flex-wrap mr-5">
                <h5 className="text-dark font-weight-bold my-1 mr-5">
                  Dashboard{" "}
                </h5>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex flex-column-fluid">
          <div className=" container ">
            <div className="row">
              {cardData &&
                cardData?.map((it, i) => {
                  return (
                    <div key={i} className="col-xl-3">
                      <Link
                        to={it.path}
                        className="card card-custom bg-danger bg-hover-state-danger card-stretch gutter-b"
                      >
                        <div className="card-body">
                          <span className="svg-icon svg-icon-white svg-icon-3x ml-n1">
                           
                            {it?.icon}
                          </span>

                          <div className="text-inverse-danger font-weight-bolder font-size-h3 mb-2 mt-5">
                            {it?.count}
                          </div>
                          <div className="font-weight-bold text-inverse-danger font-size-sm">
                            {it?.lable}
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                })}
        
            </div>

            

            <div className="row">
              <div className="col-6">
                <Chart />
              </div>
              <div className="col-6">
                <ProviderChart />
              </div>
              <div className="col-6">
                <TransactionChart />
              </div>
            </div>
            {/* Creatotors div */}
          </div>
        </div>
      </div>

    
    </>
  );
};

export default Dashboard;

const CommissionSvg = () => {
  return (
    <svg
      fill="#000000"
      version="1.1"
      id="Layer_1_1_"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
    >
      <g>
        <path
          d="M54.836,41.196c-0.741-0.624-1.72-0.883-2.664-0.719L32.34,43.926l-5.633-5.633C26.52,38.105,26.266,38,26,38H16
		c0-0.552-0.447-1-1-1h-4H4v2h6v14H4v2h7h4c0.553,0,1-0.448,1-1h2.764l10.691,5.346c0.463,0.231,0.963,0.347,1.463,0.346
		c0.568,0,1.137-0.149,1.646-0.446L54.38,46.52c0.999-0.584,1.62-1.666,1.62-2.823C56,42.73,55.575,41.818,54.836,41.196z M14,53h-2
		V39h2V53z M53.371,44.793L31.556,57.518c-0.37,0.216-0.821,0.231-1.206,0.039l-10.902-5.451C19.309,52.036,19.155,52,19,52h-3V40
		h9.586l7.879,7.878C33.81,48.224,34,48.683,34,49.171C34,50.18,33.18,51,32.172,51c-0.481,0-0.952-0.195-1.293-0.536l-5.172-5.171
		l-1.414,1.414l5.172,5.171C30.188,52.602,31.148,53,32.172,53C34.282,53,36,51.283,36,49.171c0-1.022-0.398-1.983-1.121-2.707
		l-0.809-0.809l18.444-3.208c0.372-0.065,0.747,0.038,1.034,0.279C53.835,42.968,54,43.322,54,43.697
		C54,44.146,53.759,44.566,53.371,44.793z"
          fill="#000000"
          fillRule="nonzero"
          opacity="0.3"
        />
        <rect
          x="26.567"
          y="19.5"
          transform="matrix(0.6727 -0.7399 0.7399 0.6727 -4.0396 31.8682)"
          width="14.866"
          height="2.001"
        />
        <path
          d="M30,20.5c1.654,0,3-1.346,3-3s-1.346-3-3-3s-3,1.346-3,3S28.346,20.5,30,20.5z M30,16.5c0.552,0,1,0.449,1,1s-0.448,1-1,1
		s-1-0.449-1-1S29.448,16.5,30,16.5z"
          fill="#000000"
          fillRule="nonzero"
          opacity="0.3"
        />
        <path
          d="M35,23.5c0,1.654,1.346,3,3,3s3-1.346,3-3s-1.346-3-3-3S35,21.846,35,23.5z M39,23.5c0,0.551-0.448,1-1,1s-1-0.449-1-1
		s0.448-1,1-1S39,22.949,39,23.5z"
          fill="#000000"
          fillRule="nonzero"
          opacity="0.3"
        />
        <path
          d="M33.274,41.688C33.464,41.887,33.726,42,34,42s0.536-0.113,0.726-0.312L50.584,24.98c4.542-4.786,4.542-12.573,0-17.358
		C48.367,5.286,45.416,4,42.274,4C39.148,4,36.212,5.272,34,7.584C31.788,5.272,28.852,4,25.726,4c-3.142,0-6.093,1.286-8.31,3.622
		c-4.542,4.786-4.542,12.573,0,17.358L33.274,41.688z M18.867,8.999C20.702,7.065,23.138,6,25.726,6
		c2.589,0,5.024,1.065,6.859,2.999l0.689,0.727c0.379,0.397,1.072,0.397,1.451,0l0.689-0.727C37.25,7.065,39.686,6,42.274,6
		c2.588,0,5.023,1.065,6.858,2.999c3.822,4.026,3.822,10.578,0,14.604L34,39.547L18.867,23.603
		C15.045,19.577,15.045,13.025,18.867,8.999z"
          fill="#000000"
          fillRule="nonzero"
          opacity="0.3"
        />
        <rect x="29" y="28" width="2" height="2" />
        <rect x="33" y="28" width="2" height="2" />
        <rect x="37" y="28" width="2" height="2" />
      </g>
    </svg>
  );
};

const UserSvg = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24px"
      height="24px"
      viewBox="0 0 24 24"
      version="1.1"
    >
      <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
        <polygon points="0 0 24 0 24 24 0 24" />
        <path
          d="M12,11 C9.790861,11 8,9.209139 8,7 C8,4.790861 9.790861,3 12,3 C14.209139,3 16,4.790861 16,7 C16,9.209139 14.209139,11 12,11 Z"
          fill="#000000"
          fillRule="nonzero"
          opacity="0.3"
        />
        <path
          d="M3.00065168,20.1992055 C3.38825852,15.4265159 7.26191235,13 11.9833413,13 C16.7712164,13 20.7048837,15.2931929 20.9979143,20.2 C21.0095879,20.3954741 20.9979143,21 20.2466999,21 C16.541124,21 11.0347247,21 3.72750223,21 C3.47671215,21 2.97953825,20.45918 3.00065168,20.1992055 Z"
          fill="#000000"
          fillRule="nonzero"
        />
      </g>
    </svg>
  );
};

const SubscriptionSvg = () => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.6936 3.74193C13.5506 3.20846 13.0023 2.89188 12.4688 3.03482L4.74144 5.10537C4.20797 5.24831 3.89139 5.79665 4.03433 6.33012L7.6578 19.8531C7.80074 20.3865 8.34908 20.7031 8.88254 20.5602L16.6099 18.4896C17.1434 18.3467 17.46 17.7984 17.3171 17.2649L13.6936 3.74193ZM15.5422 2.9617C15.0125 1.52185 13.462 0.698153 11.9512 1.10297L4.2238 3.17352C2.6234 3.60234 1.67365 5.24736 2.10248 6.84775L5.72595 20.3707C6.15477 21.9711 7.79978 22.9209 9.40018 22.492L17.1276 20.4215C18.3446 20.0954 19.1854 19.0659 19.3298 17.8876C19.3461 17.8499 19.3603 17.8107 19.3722 17.7703L22.2534 7.93803C22.727 6.32182 21.7777 4.6325 20.1509 4.19661L15.5422 2.9617ZM18.4555 13.7863L20.3341 7.3756C20.492 6.83687 20.1755 6.27376 19.6333 6.12846L16.1538 5.19614L18.4555 13.7863Z"
        fill="#FFFFFF"
        fillOpacity="0.8"
      />
    </svg>
  );
};

const JobsSvg = () => {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 4C9.44772 4 9 4.44772 9 5V6H15V5C15 4.44772 14.5523 4 14 4H10ZM17 6V5C17 3.34315 15.6569 2 14 2H10C8.34315 2 7 3.34315 7 5V6H4C2.34315 6 1 7.34315 1 9V19C1 20.6569 2.34315 22 4 22H20C21.6569 22 23 20.6569 23 19V9C23 7.34315 21.6569 6 20 6H17ZM4 8C3.44772 8 3 8.44772 3 9V19C3 19.5523 3.44772 20 4 20H20C20.5523 20 21 19.5523 21 19V9C21 8.44772 20.5523 8 20 8H4Z"
        fill="#FFFFFF"
        fillOpacity="0.8"
      />
    </svg>
  );
};
