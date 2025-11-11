import React from "react";
import { Spinner } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import { useSelector } from "react-redux";
import {
  COMMON_MODAL,
  SUBSCRIPTION_PLAN,
  USER_DROPDWON_CONTENT,
} from "@/utils/constant";

const CommanContent = (props) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);

  console.log(props,"propspropspropspropsprops")

  return (
    <>
      <div className="deleteAccount-block">
        <figure className="delete-icon">
          <img
            src={
              props.type == "reject_bid"
                ? "/assets/img/reject.png"
                : props.type == "reject-job"
                ? "/assets/img/reject.png"
                : props.type == "accept_bid"
                ? "/assets/img/accept.png"
                : props.type == "accept_task"
                ? "/assets/img/accept.png"
                : props.type == "reject_task"
                ? "/assets/img/reject.png"
                : props.type == "mark_as_completed"
                ? "/assets/img/accept.png"
                : props.type == "subscribe_plan"
                ? "/assets/img/accept.png"
                : props.type == "promotion_plan"
                ? "/assets/img/accept.png"
                : props.type == "Accept_Payment"
                ? "/assets/img/accept.png"
                : props.type == "MileStone_Payment"
                ? "/assets/img/accept.png"
                : props.type == "request_fund"
                ? "/assets/img/accept.png"
                : props.type == "request-milestone-fund"
                ? "/assets/img/accept.png"
                : props.type == "payment_realeased"
                ? "/assets/img/accept.png"
                : props.type == "assign-provider"
                ? "/assets/img/accept.png"
                : props.type == "change-status"
                ? "/assets/img/accept.png"
                : props.type == "remove_bank_account"
                ? "/assets/img/delete-img.png"
                : props.type == "set_primary_account"
                ? "/assets/img/accept.png"
                : props.type == "additionalTask"
                ? "/assets/img/accept.png"
                : props.type == "delete-sub-provider"
                ? "/assets/img/delete-img.png"
                : props.type == "logout"
                ? "/assets/img/logout.png"
                : props.type == "block"
                ? "/assets/img/reject.png"
                : props.type == "unblock"
                ? "/assets/img/accept.png"
                : "/assets/img/delete-img.png"
            }
            alt=""
          />
        </figure>
        <div className="post_detailsBox">
          <h3 className="modal-subTitle">
            {props.type == "reject_bid"
              ? `${COMMON_MODAL[selected_languageCode].REJECT_BID}`
              : props.type == "accept_bid"
              ? `${COMMON_MODAL[selected_languageCode].ACCEPT_BID}`
              : props.type == "accept_task"
              ? `${COMMON_MODAL[selected_languageCode].ACCEPT_TASK}`
              : props.type == "reject_task"
              ? `${COMMON_MODAL[selected_languageCode].REJECT_TASK}`
              : props.type == "mark_as_completed"
              ? `${COMMON_MODAL[selected_languageCode].MARK_AS_COMPLETED}`
              : props.type == "delete_add_more"
              ? `${COMMON_MODAL[selected_languageCode].DELETE_TASK}`
              : props.type == "subscribe_plan"
              ? `${SUBSCRIPTION_PLAN[selected_languageCode].ACCEPT_PLAN} ${props.plan} ${SUBSCRIPTION_PLAN[selected_languageCode].PLAN}`
              : props.type == "promotion_plan"
              ? `${SUBSCRIPTION_PLAN[selected_languageCode].ACCEPT_PROMOTION} ${props.promtion_name} ${SUBSCRIPTION_PLAN[selected_languageCode].PLAN}`
              : props.type == "Accept_Payment"
              ? `${COMMON_MODAL[selected_languageCode].FUND_PAYMENT}`
              : props.type == "MileStone_Payment"
              ? `${COMMON_MODAL[selected_languageCode].MILESTONE_PAYMENT}`
              : props.type == "request_fund"
              ? `${COMMON_MODAL[selected_languageCode].REQUEST_FUND}`
              : props.type == "request-milestone-fund"
              ? `${COMMON_MODAL[selected_languageCode].REQUEST_FUND}`
              : props.type == "payment_realeased"
              ? `${COMMON_MODAL[selected_languageCode].PAYMENT_RELEASED}`
              : props.type == "additionalTask"
              ? `${COMMON_MODAL[selected_languageCode].REQUEST_FUND}`
              : props.type == "remove_bank_account"
              ? `${COMMON_MODAL[selected_languageCode].REMOVE_BANK_ACCOUNT}`
              : props.type == "set_primary_account"
              ? `${COMMON_MODAL[selected_languageCode].SET_PRIMARY_ACCOUNT}`
              : props.type == "delete-sub-provider"
              ? `${COMMON_MODAL[selected_languageCode].REMOVE_SUBPROVIDER}`
              : props.type == "assign-provider"
              ? `${COMMON_MODAL[selected_languageCode].ASSIGN_JOB}`
              : props.type == "change-status"
              ? `${COMMON_MODAL[selected_languageCode].CHANGE_STATUS}`
              : props.type == "block"
              ? `${COMMON_MODAL[selected_languageCode].BLOCK_USER_lable}`
              : props.type == "unblock"
              ? `${COMMON_MODAL[selected_languageCode].unBLOCK_USER_lable}`
              : props.type == "logout"
              ? `${COMMON_MODAL[selected_languageCode].LOGOUT_MESSAGE}`
              : props.type == "delete_card"
              ? `${COMMON_MODAL[selected_languageCode].DELETE_CARD}`
              : `${COMMON_MODAL[selected_languageCode].REJECT_JOB}`}
          </h3>
          <p className="modal-subText">
            {props.type == "reject_bid"
              ? `${COMMON_MODAL[selected_languageCode].REJECT_BID_MESSAGE}`
              : props.type == "accept_bid"
              ? `${COMMON_MODAL[selected_languageCode].ACCEPT_BID_MESSAGE}`
              : props.type == "accept_task"
              ? `${COMMON_MODAL[selected_languageCode].ACCEPT_TASK_MESSAGE}`
              : props.type == "reject_task"
              ? `${COMMON_MODAL[selected_languageCode].REJECT_TASK_MESSAGE}`
              : props.type == "mark_as_completed"
              ? `${COMMON_MODAL[selected_languageCode].MARK_AS_COMPLETED_MESSAGE}`
              : props.type == "delete_add_more"
              ? `${COMMON_MODAL[selected_languageCode].DEFAUT_TASK_MESSAGE}`
              : props.type == "subscribe_plan"
              ? `${SUBSCRIPTION_PLAN[selected_languageCode].ACCEPT_PLAN_MESSAGE}`
              : props.type == "promotion_plan"
              ? `${SUBSCRIPTION_PLAN[selected_languageCode].ACCEPT_PROMOTION_PLAN_MESSAGE}`
              : props.type == "Accept_Payment"
              ? `${COMMON_MODAL[selected_languageCode].FUND_PAYMENT_MESSAGE}`
              : props.type == "MileStone_Payment"
              ? `${COMMON_MODAL[selected_languageCode].REALEASE_PAYMENT_MESSAGE}`
              : props.type == "request_fund"
              ? `${COMMON_MODAL[selected_languageCode].REQUEST_PAYMENT_MESSAGE}`
              : props.type == "request-milestone-fund"
              ? `${COMMON_MODAL[selected_languageCode].REQUEST_PAYMENT_MESSAGE}  ${props?.data?.milestone_name} `
              : props.type == "payment_realeased"
              ? `${COMMON_MODAL[selected_languageCode].PAYMENT_RELEASED_MESSAGE}`
              : props.type == "additionalTask"
              ? `${COMMON_MODAL[selected_languageCode].REQUEST_PAYMENT_MESSAGE}`
              : props.type == "remove_bank_account"
              ? `${COMMON_MODAL[selected_languageCode].REMOVE_BANK_ACCOUNT_MESSAGE}`
              : props.type == "set_primary_account"
              ? `${COMMON_MODAL[selected_languageCode].SET_PRIMARY_ACCOUNT_MESSAGE}`
              : props.type == "delete-sub-provider"
              ? `${COMMON_MODAL[selected_languageCode].REMOVE_PROVIDER_MESSAGE}`
              : props.type == "assign-provider"
              ? `${COMMON_MODAL[selected_languageCode].ASSIGN_JOB_MESSAGE}`
              : props.type == "block"
              ? `${COMMON_MODAL[selected_languageCode].BLOCK_USER}`
              : props.type == "unblock"
              ? `${COMMON_MODAL[selected_languageCode].unBLOCK_USER}`
              : props.type == "delete_card"
              ? `${COMMON_MODAL[selected_languageCode].DELETE_CARD_MESSAGE}`
              : props.type == "logout"
              ? `${USER_DROPDWON_CONTENT[selected_languageCode].LOGOUT}`
              : props?.type == "change-status"
              ? props?.data?.is_active
                ? `${COMMON_MODAL[selected_languageCode].DEACTIVE_MESSAGE}`
                : `${COMMON_MODAL[selected_languageCode].ACTIVE_MESSAGE}`
              : `${COMMON_MODAL[selected_languageCode].DEFAUT_BID_MESSAGE}`}
          </p>
        </div>
        <div className="modal-buttonBox">
          {props.type != "logout" ? (
            <Button
              onClick={(e) => {
                let { request, apiType, api, data } = props;
                request(apiType, api, data);
              }}
              disabled={props.loading}
              className="theme-btn border-color"
            >
              {props.loading ? (
                <>
                  <Spinner
                    as="span"
                    animation="grow"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                  />
                  {COMMON_MODAL[selected_languageCode].LOADING}`
                </>
              ) : (
                `${COMMON_MODAL[selected_languageCode].YES_BUTTON}`
              )}
            </Button>
          ) : (
            <Button
              className="theme-btn border-color"
              onClick={props?.onLogout}
            >
              {COMMON_MODAL[selected_languageCode].YES_BUTTON}
            </Button>
          )}
          <Button className="theme-btn border-color" onClick={props.onHide}>
            {COMMON_MODAL[selected_languageCode].NO_BUTTON}
          </Button>
          {/* <Link href={""} clLinkssName="theme-btn">
                No
              </Link> */}
        </div>
      </div>
    </>
  );
};

export default CommanContent;
