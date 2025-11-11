"use client";
import React, { useEffect, useMemo, useState } from "react";
import BannerSection from "../BannerSection";
import DashSidebar from "../DashSidebar";
import CommanModal from "../Modals/CommanModal";
import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { INPUT_EDIT_JOB_POST, LABELS, MY_PROFILE_CONTENT } from "@/utils/constant";

function AccountDetails() {
  const [modalShow, setModalShow] = useState(false);
  const {
    loading: loadingAddBankAccount,
    request: requestAddBankAccount,
    response: responseAddBankAccount,
  } = useRequest();
  const {
    loading: loadingRemoveBankAccount,
    request: requestRemoveBankAccount,
    response: responseRemoveBankAccount,
  } = useRequest();

  const {
    loading: loadingPrimaryAccount,
    request: requestPrimaryBankAccount,
    response: responsePrimaryBankAccount,
  } = useRequest();

  const { loading, request, response } = useRequest();
  const { user } = useSelector((state) => state.auth);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [accountData, setAccountData] = useState([]);

  useMemo(() => {
    if (responseAddBankAccount) {
      if (responseAddBankAccount.status) {
        setModalShow(false);
        toast.success(responseAddBankAccount?.message);
        request("GET", `${apis.GET_ALL_BANK_ACCOUNT}`);
      }
    }
  }, [responseAddBankAccount]);

  useEffect(() => {
    if (selected_languageCode) {
      request("GET", `${apis.GET_ALL_BANK_ACCOUNT}`);
    }
  }, [selected_languageCode]);

  useMemo(() => {
    if (response) {
      if (response.data) {
        setAccountData(response.data);
      }
    }
  }, [response]);

 
  useMemo(() => {
    if (responseRemoveBankAccount) {
      if (responseRemoveBankAccount.status) {
        setModalShow(false);
        toast.success(responseRemoveBankAccount?.message);
        request("GET", `${apis.GET_ALL_BANK_ACCOUNT}`);
      }
    }
  }, [responseRemoveBankAccount]);

  useMemo(() => {
    if (responsePrimaryBankAccount) {
      if (responsePrimaryBankAccount.status) {
        setModalShow(false);
        toast.success(responsePrimaryBankAccount?.message);
        request("GET", `${apis.GET_ALL_BANK_ACCOUNT}`);
      }
    }
  }, [responsePrimaryBankAccount]);

  return (
    <>
      <BannerSection
        img={`/assets/img/banner-bgImg.png`}
    
        heading={INPUT_EDIT_JOB_POST[selected_languageCode].BANK_ACCOUNT}
        page={INPUT_EDIT_JOB_POST[selected_languageCode].BANK_ACCOUNT}
        home={MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD}
      />

      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-borderBox notification_section">
                  <div className="alert alert-warning">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].WARNING_MESSAGE}
                  </div>
                  <div class="alert alert-success" role="alert">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].ALERT_MESSAGE}
                  </div>

                  <div className="row row-gap">
                    {accountData?.map((item) => {
                      return (
                        <div className="col-lg-6" key={item.id}>
                          {" "}
                          {/* Assuming item.id exists */}
                          <div className="account_card">
                            {item?.status === "pending" ? (
                              <span className="account_status waiting-approval">
                                {
                                  INPUT_EDIT_JOB_POST[selected_languageCode]
                                    .WAITING_FOR_APPROVAL
                                }
                              </span>
                            ) : item?.status != "pending" &&
                              item?.status != "reject" &&
                              item?.is_primary == true ? (
                              <span className="account_status">
                                {
                                  INPUT_EDIT_JOB_POST[selected_languageCode]
                                    .PRIMARY
                                }
                              </span>
                            ) : item?.status === "approved" ? (
                              <span className="account_status ">
                                {
                                  INPUT_EDIT_JOB_POST[selected_languageCode]
                                    .APPROVED
                                }
                              </span>
                            ) : item?.status == "reject" ? (
                              <span className="account_status table_cancelled">
                                {
                                  INPUT_EDIT_JOB_POST[selected_languageCode]
                                    .REJECT
                                }
                              </span>
                            ) : (
                              ""
                            )}

                            {item?.account_type === "bank" ? (
                              <>
                                <div className="account_card_inner">
                                  <label className="account_label">
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .BANK_NAME
                                    }
                                    :
                                  </label>
                                  <span className="account_label_status">
                                    {item?.bank_name}
                                  </span>
                                </div>
                                <div className="account_card_inner">
                                  <label className="account_label">
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .ROUTING_NUMBER
                                    }
                                    :
                                  </label>
                                  <span className="account_label_status">
                                    {item?.routing_number}
                                  </span>
                                </div>
                                <div className="account_card_inner">
                                  <label className="account_label">
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .ACCOUNT_NUMBER
                                    }
                                    :
                                  </label>
                                  <span className="account_label_status">
                                    {item?.account_number}
                                  </span>
                                </div>
                                <div className="account_card_inner">
                                  <label className="account_label">
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .BANK_ACCOUNT_TYPE
                                    }
                                    :
                                  </label>
                                  <span className="account_label_status">
                                    {item?.bank_account_type}
                                  </span>
                                </div>
                                <div className="account_card_inner">
                                  <label className="account_label">
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .ADDRESS
                                    }
                                    :
                                  </label>
                                  <span className="account_label_status">
                                    {item?.address}, {item?.city},{" "}
                                    {item?.zip_code}
                                  </span>
                                </div>

                                <div className="card-btn-box">
                                  {item?.is_primary == false &&
                                  item?.status != "pending" ? (
                                    <button
                                      className="cardBtnTrack"
                                      onClick={() =>
                                        setModalShow({
                                          is_primary: true,
                                          id: item?._id,
                                          type: "set_primary_account",
                                        })
                                      }
                                    >
                                      {
                                        INPUT_EDIT_JOB_POST[
                                          selected_languageCode
                                        ].SET_AS_PRIMARY
                                      }
                                    </button>
                                  ) : (
                                    ""
                                  )}

                                  <button
                                    className="cardBtnTrack"
                                    onClick={() =>
                                      setModalShow({
                                        type: "add_bank_account",
                                        actionType: "edit_bank_account",
                                        id: item?._id,
                                        bank_name: item?.bank_name,
                                        account_type: item?.account_type,
                                        routing_number: item?.routing_number,
                                        account_number: item?.account_number,
                                        bank_account_type:
                                          item?.bank_account_type,
                                        address: item?.address,
                                        receipt_name: item?.receipt_name,
                                        bank_country: item?.bank_country,
                                
                                        city: item?.city,
                                        zip_code: item?.zip_code,
                                        SWIFT_BIC: item?.SWIFT_BIC,
                                      })
                                    }
                                  >
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .EDIT_BUTTON
                                    }
                                  </button>
                                  <button
                                    onClick={() =>
                                      setModalShow({
                                        type: "remove_bank_account",
                                        id: item?._id,
                                      })
                                    }
                                    className="cardBtnTrack"
                                  >
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .REMOVE_BUTTON
                                    }
                                  </button>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="account_card_inner">
                                  <label className="account_label">
                                    {LABELS[selected_languageCode].NAME}:
                                  </label>
                                  <span className="account_label_status">
                                    {item?.name}
                                  </span>
                                </div>
                                {item?.account_type === "paypal" ? (
                                  <div className="account_card_inner">
                                    <label className="account_label">
                                      {
                                        INPUT_EDIT_JOB_POST[
                                          selected_languageCode
                                        ].PAYPAL_USER_ID
                                      }
                                      :
                                    </label>
                                    <span className="account_label_status">
                                      {item?.paypal_email}
                                    </span>
                                  </div>
                                ) : (
                                  <div className="account_card_inner">
                                    <label className="account_label">
                                      {
                                        INPUT_EDIT_JOB_POST[
                                          selected_languageCode
                                        ].BITCOIN_USER_ID
                                      }
                                      :
                                    </label>
                                    <span className="account_label_status">
                                      {item?.bitcoin_id}
                                    </span>
                                  </div>
                                )}

                                <div className="account_card_inner">
                                  <label className="account_label">
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .ADDRESS
                                    }
                                    :
                                  </label>
                                  <span className="account_label_status">
                                    {item?.address}
                                  </span>
                                </div>

                                <div className="card-btn-box">
                                  {item?.is_primary == false &&
                                  item?.status != "pending" ? (
                                    <button
                                      className="cardBtnTrack"
                                      onClick={() =>
                                        setModalShow({
                                          is_primary: true,
                                          id: item?._id,
                                          type: "set_primary_account",
                                        })
                                      }
                                    >
                                      {
                                        INPUT_EDIT_JOB_POST[
                                          selected_languageCode
                                        ].SET_AS_PRIMARY
                                      }
                                    </button>
                                  ) : (
                                    ""
                                  )}
                                  <button
                                    className="cardBtnTrack"
                                    onClick={() => {
                                      setModalShow({
                                        type: "add_bank_account",
                                        actionType: "edit_bank_account",
                                        id: item?._id,
                                        name: item?.name,
                                        account_type: item?.account_type,
                                        address: item?.address,
                                        city: item?.city,
                                        zip_code: item?.zip_code,
                                        [item?.paypal_email
                                          ? "paypal_email"
                                          : "bitcoin_id"]:
                                          item?.paypal_email ||
                                          item?.bitcoin_id,
                                        qr_image: item?.qr_image,
                                      });
                                    }}
                                  >
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .EDIT_BUTTON
                                    }
                                  </button>

                                  <button
                                    onClick={() =>
                                      setModalShow({
                                        type: "remove_bank_account",
                                        id: item?._id,
                                      })
                                    }
                                    className="cardBtnTrack"
                                  >
                                    {
                                      INPUT_EDIT_JOB_POST[selected_languageCode]
                                        .REMOVE_BUTTON
                                    }
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}

                  
                    <div className="col-lg-6">
                      <div className="account_card add-acc">
                        <a
                          href="#!"
                          onClick={() => {
                            setModalShow({
                              type: "add_bank_account",
                            });
                          }}
                          className="add_new_account"
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 16 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M12.75 7.75H2.75M7.75 2.75V12.75"
                              stroke="black"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                          <span class="add_title">
                            {
                              INPUT_EDIT_JOB_POST[selected_languageCode]
                                .ADD_NEW_ACCOUNT
                            }
                          </span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {modalShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={
            modalShow?.type == "add_bank_account"
              ? "add_bank_account"
              : modalShow?.type == "remove_bank_account"
              ? "remove_bank_account"
              : modalShow?.type == "set_primary_account"
              ? "set_primary_account"
              : ""
          }
          show={modalShow}
          heading={
            modalShow?.type == "add_bank_account" &&
            modalShow.actionType != "edit_bank_account"
              ? `${INPUT_EDIT_JOB_POST[selected_languageCode].ADD_BANK_ACCOUNT_HEADING}`
              : modalShow.actionType == "edit_bank_account"
              ? `${INPUT_EDIT_JOB_POST[selected_languageCode].EDIT_BANK_ACCOUNT_HEADING}`
              : ""
          }
          apiType="POST"
          api={
            modalShow?.type == "add_bank_account" &&
            modalShow.actionType != "edit_bank_account"
              ? apis.CREATE_BANK_ACCOUNT
              : modalShow.actionType == "edit_bank_account"
              ? apis.UPDATE_BANK_ACCOUNT
              : modalShow?.type == "remove_bank_account"
              ? apis.REMOVE_BANK_ACCOUNT
              : modalShow?.type == "set_primary_account"
              ? apis?.SET_PRIMARY_ACCOUNT
              : ""
          }
          request={
            modalShow?.type == "add_bank_account"
              ? requestAddBankAccount
              : modalShow?.type == "remove_bank_account"
              ? requestRemoveBankAccount
              : modalShow?.type == "set_primary_account"
              ? requestPrimaryBankAccount
              : ""
          }
          data={{
            selected_languageCode,
            ...modalShow,
          }}
          loading={
            modalShow?.type == "add_bank_account"
              ? loadingAddBankAccount
              : modalShow?.type == "remove_bank_account"
              ? loadingRemoveBankAccount
              : modalShow?.type == "set_primary_account"
              ? loadingPrimaryAccount
              : ""
          }
          onHide={() => setModalShow(false)}
        />
      )}
    </>
  );
}

export default AccountDetails;
