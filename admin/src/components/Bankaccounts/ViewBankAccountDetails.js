import React, { useState, useEffect } from "react";
import Moment from "react-moment";
import { useSelector } from "react-redux";

import { SubTab } from "../Cms/TabNInput";
import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { API } from "../../constant/api";

const Approved = () => (
  <span className="label label-lg label-light-success label-inline">
    Approved
  </span>
);

const Primary = () => (
  <span className="label label-lg label-light-success label-inline">
    Primary
  </span>
);

const Rejected = () => (
  <span className="label label-lg label-light-danger label-inline">
    Rejected
  </span>
);

const NonPrimary = () => (
  <span className="label label-lg label-light-danger label-inline">
    NonPrimary
  </span>
);

const Waiting_for_approval = () => (
  <span
    style={{ width: "150px" }}
    className="label label-lg label-light-success label-inline bg-warning text-dark"
  >
    Waiting for approval
  </span>
);

const ViewBankAccountDetails = (props) => {
  const { id } = props.match.params;

  const [userData, setUserData] = useState([]);

  const { response: responseUserData, request: requestUserData } = useRequest();

  const { date_format } = useSelector((state) => state.setting);

  useEffect(() => {
    requestUserData("GET", `admin/getsingle/bank-account/${id}`);

    document.title = "View Customer - Tasky";
  }, []);

  useEffect(() => {
    if (responseUserData) {
      const {
        _id,
        account_type,
        bank_name,
        name,
        user_id,
        routing_number,
        account_number,
        bank_account_type,
        receipt_name,
        bank_country,
        holder_name,
        address,
        city,
        zip_code,
        SWIFT_BIC,
        paypal_email,
        bitcoin_id,
        status,
        is_primary,
        createdAt,
        qr_image,
        updatedAt,
      } = responseUserData?.data ?? {};
      let arr = [
        {
          title: "Account holder name:",
          value: holder_name,
        },
        {
          title: "Type:",
          value: account_type.charAt(0).toUpperCase() + account_type.slice(1),
        },
      ];
      if (account_type == "bank") {
        arr = [
          ...arr,
          {
            title: "Name:",
            value: name || bank_name,
          },
          {
            title: "Routing number:",
            value: routing_number,
          },
          {
            title: "Account number:",
            value: account_number,
          },
          {
            title: "Account Type:",
            value: bank_account_type,
          },
          {
            title: "Receipt name:",
            value: receipt_name,
          },
          {
            title: "Bank Country:",
            value: bank_country,
          },
          {
            title: "SWIFT/BIC (Outside USA):",
            value: SWIFT_BIC,
          },
        ];
      }

      if (account_type == "paypal") {
        arr = [
          ...arr,
          {
            title: "Paypal wallet id:",
            value: paypal_email,
          },
        ];
      }

      if (account_type == "bitcoin") {
        arr = [
          ...arr,
          {
            title: "Bitcoin wallet id:",
            value: bitcoin_id,
          },
        ];
      }
      arr = [
        ...arr,
        { title: "Address:", value: address },
        { title: "City:", value: city },
        {
          title: "Zip code:",
          value: zip_code,
        },
        {
          title: "Primary status:",
          value: is_primary ? <Primary /> : <NonPrimary />,
        },
        {
          title: "Created On:",
          value: <Moment format={date_format}>{createdAt}</Moment>,
        },

        {
          title: "Status",
          value:
            status == "approved" ? (
              <Approved />
            ) : status == "reject" ? (
              <Rejected />
            ) : status == "pending" ? (
              <Waiting_for_approval />
            ) : (
              ""
            ),
        },
        {
          title: "QR Image:",
          value: qr_image ? (
            <img
              src={`${API.PORT}/${qr_image}`}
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
      ];
      setUserData(arr);
    }
  }, [responseUserData]);

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="View Bank Account"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/view-bank-accounts", name: "Back To Bank Accounts" },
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
                  {["Bank Account Information"].map((data, index) => (
                    <SubTab key={index} name={data} index={index} />
                  ))}
                </ul>
              </div>
            </div>

            <div className="card-body px-0">
              <div className="tab-content px-10">
                <div
                  className={`tab-pane active`}
                  id={`kt_apps_contacts_view_tab_3`}
                  role="tabpanel"
                >
                  {userData.length > 0 &&
                    userData.map((user, index) => (
                      <div key={index} className="form-group row my-2">
                        <label className="col-4 col-form-label">
                          {user.title}
                        </label>
                        <div className="col-8">
                          <span className="form-control-plaintext font-weight-bolder">
                            {user.value}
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

export default ViewBankAccountDetails;
