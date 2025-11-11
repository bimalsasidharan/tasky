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

const AwardedProvider = ({ provider }) => {
  const [data, setData] = useState({
    userData: [],
    businessData: [],
    aboutData: [],
    contactData: [],
  });
  //setting active tab
  const [activeTab, setActiveTab] = useState(6);

  const { response: responseUserData, request: requestUserData } = useRequest();

  const { date_format } = useSelector((state) => state.setting);

  

  useEffect(() => {
    if (provider) {
      const {
        firstName,
        lastName,
        email,
        contact,
        profilePic,
        countryCode,
        isActive,
        createdAt,
      } = provider ?? {};

      const {
        businessName,
        email: businessEmail,
        address,
        city,
        postalcode,
        country,
        description,
        contactPerson,
      } = provider ?? {};

      setData({
        userData: [
          { title: "First Name", value: firstName },
          { title: "Last Name", value: lastName },
          { title: "Email", value: email },
          {
            title: "Phone Number",
            value: contact ? "+" + contact : "-",
          },

          {
            title: "Profile Pic",
            value: profilePic ? (
              <img
                src={`${API.PORT}/${profilePic}`}
                width={150}
                height={100}
                alt=""
                style={{ cursor: "pointer", marginBottom: "10px" }}
                data-fancybox
              />
            ) : (
              "-"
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
          { title: "Address", value: address ?? "-" },
          { title: "City", value: city ?? "-" },
          { title: "Postal Code", value: postalcode ?? "-" },
          { title: "Country", value: country ?? "-" },
        ],
        aboutData: [{ title: "Description", value: description ?? "-" }],
        contactData: [
          { title: "Name", value: contactPerson?.name ?? "-" },
          {
            title: "Phone Number",
            value: contactPerson?.phone_number
              ? "+" + contactPerson?.phone_number
              : "-",
          },
        ],
      });
    }
  }, [provider]);


  // Function to handle tab change
  const handleTabChange = (index) => {
    setActiveTab(index);
  };

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card card-custom gutter-b">
         

            <div className="card-body px-0">
              <div className="tab-content px-10">
                <div
                  className={`tab-pane active`}
                  id={`kt_apps_contacts_view_tab_7`}
                  role="tabpanel"
                >
                  {activeTab === 6 &&
                    data?.userData?.length > 0 &&
                    data?.userData.map((d, index) => (
                      <div key={index + 6} className="form-group row my-2">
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
                  id={`kt_apps_contacts_view_tab_8`}
                  role="tabpanel"
                >
                  {data?.businessData?.length > 0 &&
                    data?.businessData.map((d, index) => (
                      <div key={index + 6} className="form-group row my-2">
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
                  id={`kt_apps_contacts_view_tab_9`}
                  role="tabpanel"
                >
                  {data?.aboutData?.length > 0 &&
                    data?.aboutData.map((d, index) => (
                      <div key={index + 6} className="form-group row my-2">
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
                  id={`kt_apps_contacts_view_tab_10`}
                  role="tabpanel"
                >
                  {data?.contactData?.length > 0 &&
                    data?.contactData.map((d, index) => (
                      <div key={index + 6} className="form-group row my-2">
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AwardedProvider;
