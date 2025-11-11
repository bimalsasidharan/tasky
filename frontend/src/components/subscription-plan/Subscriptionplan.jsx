"use client";
// import { Common } from "@/icons/svg";
import React, { useEffect, useState } from "react";
import DashSidebar from "../DashSidebar";
import {
  MY_PROFILE_CONTENT,
  SERVICES_CONTENT,
  SUBSCRIPTION_PLAN,
} from "@/utils/constant";
import BannerSection from "../BannerSection";
import { useDispatch, useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import CommanModal from "../Modals/CommanModal";
import SubscriptionPlanContent from "./SubscriptionPlanContent";
import toast from "react-hot-toast";
import { AuthActions } from "@/lib/slice/auth";
import NoRecordFound from "../NoRecordFound";
import Loader from "../Loader";
import MessageIcon from "../homepage/MessageIcon";

function Subscriptionplan({ data }) {

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const dispatch = useDispatch();
  const { userSubscription_info, user } = useSelector((state) => state.auth);


  const [amountType, setAmountType] = useState("monthly");

  const [modalsShow, setModalsShow] = useState(false);
  const {
    request: requestPurchasePlan,
    response: responsePurchasePlan,
    loading: loading,
  } = useRequest();

  function toggelAmount(type) {
    setAmountType(type);
  }

  useEffect(() => {
    if (responsePurchasePlan) {
      if (responsePurchasePlan.status) {
        toast.success(responsePurchasePlan.message);
        dispatch(
          AuthActions.setUserSubscriptionInfo(
            responsePurchasePlan?.userSubscriptionInfo
          )
        );
        dispatch(
          AuthActions.setAuthUser(responsePurchasePlan?.user_updated_data)
        );
        setModalsShow(false);
      }
    }
  }, [responsePurchasePlan]);

  return (
    <>
      <BannerSection
        heading={SUBSCRIPTION_PLAN[selected_languageCode]?.TITLE}
        page={SUBSCRIPTION_PLAN[selected_languageCode]?.TITLE}
        breadcums={[
          {
            path: user?.role == "customer" ? "/" : "/dashboard",
            name:
              user?.role == "customer"
                ? MY_PROFILE_CONTENT[selected_languageCode]?.HOME
                : MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD,
          },
        ]}
      />

      {loading && <Loader />}
      <MessageIcon />
      <section className="dashboard-section section-padding">
        <div className="container">
          <div className="app">
            <div className="flex-content">
              <DashSidebar />
              <div className="content-right">
                <div className="dash-borderBox">
                  <div className="job_submitedBox">
                    <div className="row g-4">
                      <SubscriptionPlanContent
                        items={data}
                        setModalsShow={setModalsShow}
                        toggelAmount={toggelAmount}
                        amountType={amountType}
                        selected_languageCode={selected_languageCode}
                        userSubscription_info={userSubscription_info}
                        user={user}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {modalsShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={"payment_card"}
          show={modalsShow}
          request={requestPurchasePlan}
          apiType="POST"
          api={apis.CREATE_SUBSCRIPTION_PLAN}
          plan={modalsShow.account_type}
          loading={loading}
          data={{
            ...modalsShow,
          }}
          heading=""
          onHide={() => setModalsShow(false)}
        />
      )}
    </>
  );
}

export default Subscriptionplan;
