import React, { useState, useEffect } from "react";
import Moment from "react-moment";
import { useSelector } from "react-redux";

import { SubTab } from "../Cms/TabNInput";
import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { API } from "../../constant/api";

const Activated = () => (
  <span className="label label-lg label-light-success label-inline">
    Activated
  </span>
);

const Deactivated = () => (
  <span className="label label-lg label-light-danger label-inline">
    Deactivated
  </span>
);

const ViewOne = (props) => {
  const { id } = props.match.params;

  const [data, setData] = useState({
    userData: [],
    businessData: [],
    aboutData: [],
    contactData: [],
    services: [],
  });
  //setting active tab
  const [activeTab, setActiveTab] = useState(0);

  const { response: responseUserData, request: requestUserData } = useRequest();

  const { date_format } = useSelector((state) => state.setting);

  useEffect(() => {
    requestUserData("GET", `user/${id}`);
    document.title = "View Service Provider - Tasky";
  }, []);

  useEffect(() => {
    if (responseUserData) {
      const {
        firstName,
        lastName,
        email,
        contact,
        profilePic,
        countryCode,
        isActive,
        createdAt,
        // bussiness info
        businessName,
        email: businessEmail,
        address1,
        address2,
        city,
        postalcode,
        country,
        description,
        contactPerson,
        services,
      } = responseUserData?.user ?? {};

     
      const service_Data = services.map((val, i) => {
        return {
          category: val?.category?.content?.find((it) => it.language_Id == "en")
            ?.name,
          subcategory: val?.subCategory[0].content?.find(
            (it) => it.language_Id == "en"
          )?.name,
          price: val.price,
        };
      });
      setData({
        userData: [
          { title: "First Name", value: firstName },
          { title: "Last Name", value: lastName },
          { title: "Email", value: email },
          {
            title: "Phone Number",
            value:
              contact && !countryCode.includes("+")
                ? "+" + countryCode + contact
                : countryCode + contact,
          },

          {
            title: "Profile Pic",
            value: profilePic ? (
              <img
                src={`${API.PORT}/${profilePic}`}
                width={150}
                height={150}
                alt=""
                style={{
                  cursor: "pointer",
                  objectFit: "contain",
                  marginBottom: "10px",
                }}
                data-fancybox
              />
            ) : (
              <img
                src={`/userdummy.png`}
                width={150}
                height={150}
                alt=""
                style={{
                  cursor: "pointer",
                  objectFit: "contain",
                  marginBottom: "10px",
                }}
                data-fancybox
              />
            ),
          },
          {
            title: "Registered On",
            value: <Moment format={date_format}>{createdAt}</Moment>,
          },

          {
            title: "Status",
            value: isActive ? <Activated /> : <Deactivated />,
          },
        ],
        businessData: [
          { title: "Business Name", value: businessName ?? "-" },
          { title: "Email", value: businessEmail ?? "-" },
          { title: "Address 1", value: address1 ?? "-" },
          { title: "City", value: city ?? "-" },
          { title: "Postal Code", value: postalcode ?? "-" },
          { title: "Country", value: country ?? "-" },
          { title: "Address 2", value: address2 ?? "-" },
        ],
        aboutData: [{ title: "Description", value: description ?? "-" }],
        contactData: [
          { title: "Name", value: contactPerson?.name ?? "-" },
          // {
          //   title: "Phone Number",
          //   value: contactPerson?.phone_number
          //     ? contactPerson?.countryCode + contactPerson?.phone_number
          //     : "-",
          // },
          {
            title: "Phone Number",
            value: contactPerson?.phone_number
              ? (contactPerson?.countryCode ?? "") + contactPerson.phone_number
              : "-"
          }          
        ],
        services: service_Data,
      });
    }
  }, [responseUserData]);

  // Function to handle tab change
  const handleTabChange = (index) => {
    setActiveTab(index);
  };

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="View Service Provider"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/serviceprovider", name: "Back To Service Providers" },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom gutter-b">
            <div className="card-header card-header-tabs-line">
              <div className="card-toolbar">
                <ul
                  className="nav nav-tabs nav-tabs-space-lg nav-tabs-line nav-bold nav-tabs-line-3x"
                  role="tablist"
                >
                  {[
                    "Personal Information",
                    "Business Information",
                    "About",
                    "Contact Information",
                    "Services",
                  ].map((data, index) => (
                    <SubTab
                      key={index}
                      name={data}
                      index={index}
                      onClick={() => handleTabChange(index)}
                    />
                  ))}
                </ul>
              </div>
            </div>

            <div className="card-body px-0">
              <div className="tab-content px-10">
                <div
                  className={`tab-pane active`}
                  id={`kt_apps_contacts_view_tab_0`}
                  role="tabpanel"
                >
                  {activeTab === 0 &&
                    data?.userData?.length > 0 &&
                    data?.userData.map((d, index) => (
                      <div key={index} className="form-group row my-2">
                        <label className="col-4 col-form-label">
                          {d.title}
                        </label>
                        <div className="col-8">
                          <span className="form-control-plaintext font-weight-bolder">
                            {d.value}
                          </span>
                        </div>
                      </div>
                    ))}

                  <div className="row"></div>
                </div>

                <div
                  className={`tab-pane`}
                  id={`kt_apps_contacts_view_tab_1`}
                  role="tabpanel"
                >
                  {data?.businessData?.length > 0 &&
                    data?.businessData.map((d, index) => (
                      <div key={index} className="form-group row my-2">
                        <label className="col-4 col-form-label">
                          {d.title}
                        </label>
                        <div className="col-8">
                          <span className="form-control-plaintext font-weight-bolder">
                            {d.value}
                          </span>
                        </div>
                      </div>
                    ))}

                  <div className="row"></div>
                </div>
                <div
                  className={`tab-pane`}
                  id={`kt_apps_contacts_view_tab_2`}
                  role="tabpanel"
                >
                  {data?.aboutData?.length > 0 &&
                    data?.aboutData.map((d, index) => (
                      <div key={index} className="form-group row my-2">
                        <label className="col-4 col-form-label">
                          {d.title}
                        </label>
                        <div className="col-8">
                          <span className="form-control-plaintext font-weight-bolder">
                            {d.value}
                          </span>
                        </div>
                      </div>
                    ))}

                  <div className="row"></div>
                </div>
                <div
                  className={`tab-pane`}
                  id={`kt_apps_contacts_view_tab_3`}
                  role="tabpanel"
                >
                  {data?.contactData?.length > 0 &&
                    data?.contactData.map((d, index) => (
                      <div key={index} className="form-group row my-2">
                        <label className="col-4 col-form-label">
                          {d.title}
                        </label>
                        <div className="col-8">
                          <span className="form-control-plaintext font-weight-bolder">
                            {d.value} 
                          </span>
                        </div>
                      </div>
                    ))}

                  <div className="row"></div>
                </div>

                <div
                  className={`tab-pane`}
                  id={`kt_apps_contacts_view_tab_4`}
                  role="tabpanel"
                >
                  <div className="bg-white my-4 mx-8 trending-products rounded managemant-table">
                    <div className="px-4 py-4 trending-products__wrapper">
                      <table class="table table-hover">
                        <thead>
                          <th>Service</th>
                          <th>Sub-Service</th>
                          <th>Price</th>
                        </thead>
                        <tbody>
                          {
                            data?.services?.length > 0 &&
                              data?.services.map((val, i) => {
                                return (
                                  <tr key={val?._id}>
                                    <td className="">
                                      <p>{val?.category}</p>
                                    </td>
                                    <td className="">
                                      <p>{val?.subcategory}</p>
                                    </td>
                                    <td className="">
                                      <p>{val?.price}</p>
                                    </td>
                                  </tr>
                                );
                              })
                            
                          }
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="row"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewOne;
