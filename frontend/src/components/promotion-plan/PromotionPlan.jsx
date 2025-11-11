"use client";

import React, { useEffect, useState } from "react";
import DashSidebar from "../DashSidebar";
import BannerSection from "../BannerSection";
import useRequest from "@/hooks/useRequest";
import { useDispatch, useSelector } from "react-redux";
import CommanModal from "../Modals/CommanModal";
import { apis } from "@/apiEndpoints/apis";
import PromotionPanContent from "./PromotionPanContent";
import { toast } from "react-hot-toast";
import { AuthActions } from "@/lib/slice/auth";
import NoRecordFound from "../NoRecordFound";
import { MY_PROFILE_CONTENT, SUBSCRIPTION_PLAN } from "@/utils/constant";
import Loader from "../Loader";
import MessageIcon from "../homepage/MessageIcon";

function PromotionPlan({ data }) {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { userPromotion_PlanInfo } = useSelector((state) => state.auth);

  const dispatch = useDispatch();

  const {
    request: requestPromotionPlan,
    response: responsePromotionPlan,
    loading: loading,
    clear,
  } = useRequest();

  const [modalsShow, setModalsShow] = useState(false);
  const [promotionPlanName, setPromotionPlanName] = useState("");

  useEffect(() => {
    if (responsePromotionPlan) {
      if (responsePromotionPlan.status) {
        toast.success(responsePromotionPlan.message);
        dispatch(
          AuthActions.setUserPromotionInfo(
            responsePromotionPlan?.userPromotion_PlanInfo
          )
        );

        setModalsShow(false);
        clear();
      }
    }
  });


  return (
    <>
      <BannerSection
        heading={
          SUBSCRIPTION_PLAN[selected_languageCode].PROMOTION_PLAN_HEADING
        }
        page={SUBSCRIPTION_PLAN[selected_languageCode].PROMOTION_PLAN_HEADING}
        breadcums={[
          {
            path: "/",
            name: `${MY_PROFILE_CONTENT[selected_languageCode].HOME}`,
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
                <div className="dash-borderBox background-gray">
                  <div className="job_submitedBox">
                    <div className="row g-4">
                      {data.length ? (
                        data?.map((item, id) => (
                          <PromotionPanContent
                            item={item}
                            setModalsShow={setModalsShow}
                            selected_languageCode={selected_languageCode}
                            setPromotionPlanName={setPromotionPlanName}
                            userPromotion_PlanInfo={userPromotion_PlanInfo}
                          />
                        ))
                      ) : (
                        <NoRecordFound />
                      )}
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
          request={requestPromotionPlan}
          apiType="POST"
          api={apis.CREATE_SUBSCRIPTION_PLAN}
          promtion_name={promotionPlanName}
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

export default PromotionPlan;
