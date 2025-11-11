import {
  REFER_MODAL_CONTENT,
  COMMON_MODAL,
  LABELS,
  ERR_MESSAGE,
  SIGNUP_CONTENT,
  MILESTONE_FORM,
} from "@/utils/constant";
import Link from "next/link";
import React from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import ReferEarnContent from "./ReferEarnContent";
import EditJobpostContent from "./EditJobpostContent";
import Loader from "../Loader";
import { Spinner } from "react-bootstrap";
import CommanContent from "./CommanContent";
import ReviewRating from "./ReviewRating";
import MileStoneForm from "./MileStoneForm";
import Milestone_View_statusChange from "./Milestone_View_statusChange";
import AddMoreTaskForm from "./AddMoreTaskForm";
import RecieveCallModal from "./RecieveCallModal";
import AddBankAccount from "./AddBankAccount";
import AddSubProvider from "./AddSubProvider";
import ViewSubServiceProvider from "./ViewSubServiceProvider";
import PaymentCard from "./PaymentCard";
import { loadStripe } from "@stripe/stripe-js";
import { useStripe, useElements, Elements } from "@stripe/react-stripe-js";
const CommanModal = (props) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  let token = Cookies.get("token");
  const user_id = sessionStorage.getItem("user_id");
  const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUB_KEY);
  

  return (
    <>
      <Modal
        // className="modal congratulations-content"
        {...props}
        // size="lg"
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
       
        <Modal.Header closeButton>
          <Modal.Title id="contained-modal-title-vcenter">
            {props.heading ? <h4>{props.heading}</h4> : null}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body">
          {token ? (
            props.type == "refer" ? (
              <>
                <ReferEarnContent
                  selected_languageCode={selected_languageCode}
                />
              </>
            ) : props.type == "post" ? (
              <EditJobpostContent data={props.data} />
            ) : props.type == "deletejobpost" ? (
              <div className="deleteAccount-block">
                <figure className="delete-icon">
                  <img src="/assets/img/delete-img.png" alt="" />
                </figure>
                <div className="post_detailsBox">
                  <h3 className="modal-subTitle">
                    {COMMON_MODAL[selected_languageCode].DELETE_JOB}
                  </h3>
                  <p className="modal-subText">
                    {COMMON_MODAL[selected_languageCode].DELETE_JOB_MESSAGE}
                  </p>
                </div>
                <div className="modal-buttonBox">
                  <Button
                    onClick={(e) => {
                      let { request, apiType, api, data } = props;
                      request(apiType, api, {
                        id: data,
                      });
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
                        {MILESTONE_FORM[selected_languageCode].LOADING}
                        {/* Loading... */}
                      </>
                    ) : (
                      `${COMMON_MODAL[selected_languageCode].YES_BUTTON}`
                    )}
                  </Button>
                  <Button
                    className="theme-btn border-color"
                    onClick={props.onHide}
                  >
                    {COMMON_MODAL[selected_languageCode].NO_BUTTON}
                  </Button>
                  {/* <Link href={""} clLinkssName="theme-btn">
                No
              </Link> */}
                </div>
              </div>
            ) : props.type == "review_rating" ? (
              <ReviewRating {...props} />
            ) : props.type == "customer_view_milestone" ? (
              <Milestone_View_statusChange {...props} />
            ) : props.type == "add-milestone" ? (
              <MileStoneForm {...props} />
            ) : props.type == "add_more" ? (
              <AddMoreTaskForm {...props} />
            ) : props.type == "recieve_call" ? (
              <RecieveCallModal {...props} />
            ) : props.type == "add_bank_account" ? (
              <AddBankAccount {...props} />
            ) : props.type == "add-sub-provider" ? (
              <AddSubProvider {...props} />
            ) : props.type == "view_subProvider" ? (
              <ViewSubServiceProvider {...props} />
            ) : props.type == "payment_card" ? (
              <Elements stripe={stripePromise}>
                <PaymentCard {...props} />
              </Elements>
            ) : (
              <CommanContent {...props} />
            )
          ) : (
            <>
              {props.type == "edit-email" ? (
                <div className="LoginSing-content text-center">
                  <figure className="login-icons">
                    <img src="/assets/img/login.png" alt="" />
                  </figure>
                  <div className="LoginSing-dataBox">
                    <h3 className="modal-subTitle mb-13">
                      {COMMON_MODAL[selected_languageCode].EDIT_EMAIl}
                      {/* Edit Email */}
                    </h3>
                    <p className="modal-subText">
                      <div className="form-group">
                        <label className="form-label">
                          {LABELS[selected_languageCode]?.EMAIL}
                        </label>
                        <input
                          type="email"
                          className={
                            !props.email
                              ? "form-control is-invalid"
                              : "form-control border-input"
                          }
                        
                          value={props?.email}
                          onChange={props.emailHandlechange}
                        />
                        <span className="error_message">
                          {!props.email &&
                            `${ERR_MESSAGE[selected_languageCode]?.EMAIL}`}
                        </span>
                      </div>
                    </p>
                  </div>
                  <div className="modal-buttonBox">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        props.request(props?.apiType, props?.api, {
                          email: props?.email,
                          id: user_id,
                        });
                      }}
                      className="theme-btn border-color"
                      disabled={props?.loading}
                    >
                      {props?.loading ? (
                        <>
                          <Spinner
                            as="span"
                            animation="grow"
                            size="sm"
                            role="status"
                            aria-hidden="true"
                          />
                          {MILESTONE_FORM[selected_languageCode].LOADING}
                          {/* Loading... */}
                        </>
                      ) : (
                        `${SIGNUP_CONTENT[selected_languageCode].UPDATE}`
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="LoginSing-content text-center">
                  <figure className="login-icons">
                    <img src="/assets/img/login.png" alt="" />
                  </figure>
                  <div className="LoginSing-dataBox">
                    <h3 className="modal-subTitle mb-13">
                      
                      {COMMON_MODAL[selected_languageCode].LOGIN_POPUP}
                      {/* Login/Sign up */}
                    </h3>
                    <p className="modal-subText">
                      {COMMON_MODAL[selected_languageCode].LOGIN_POPUP_MESSAGE}
                      {/* Please login/Sign up your account? */}
                    </p>
                  </div>
                  <div className="modal-buttonBox">
                    <Link href="/signup" className="theme-btn border-color">
                      {COMMON_MODAL[selected_languageCode].SIGNUP_BUTTON}
                      {/* Sign up */}
                    </Link>
                    <Link href="/login" className="theme-btn">
                      {COMMON_MODAL[selected_languageCode].LOGIN_BUTTON}
                      {/* Login */}
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        </Modal.Body>
        
      </Modal>
    </>
  );
};

export default CommanModal;
