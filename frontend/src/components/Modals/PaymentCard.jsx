import {
  INPUT_EDIT_JOB_POST,
  JOB_DETAILS_CONTENT,
  JOBCREATE_FORM_CONTENT,
} from "@/utils/constant";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { loadStripe } from "@stripe/stripe-js";
import {
  useStripe,
  useElements,
  Elements,
  CardElement,
  CardNumberElement,
  CardCvcElement,
  CardExpiryElement,
} from "@stripe/react-stripe-js";
import toast from "react-hot-toast";
import Loading from "../Loading";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import CommanModal from "./CommanModal";
import Loader from "../Loader";

const PaymentCard = (props) => {
  let stripe = useStripe();
  const [modalsShow, setModalsShow] = useState(false);
  const [card_id, setCard_id] = useState("");
  const [defaultLoading, setdefaultLoading] = useState("");
  const { request, response, loading: addCardloading } = useRequest();
  const {
    request: DeleteCardRequest,
    response: DeleteCardResponse,
    loading: DeleteCardLoading,
  } = useRequest();
  const {
    request: getCardrequest,
    response: getCardresponse,
    loading: getCardloading,
  } = useRequest();

 
  const elements = useElements();
  const onSubmit = async (e) => {
    e.preventDefault();
    setdefaultLoading(true);
    const { token, error } = await stripe.createToken(
      elements.getElement(CardElement)
    );
    if (error) {
      setdefaultLoading(false);
      return toast.error(error.message);
    }

    request("POST", apis.CARD_ADD, { stripe_token: token?.id });

  };

  const payNow = async (e) => {
    const { apiType, api, data } = props;
    if (!card_id) {
      return toast.error("select the card.then click on pay button.");
    }
    setdefaultLoading(true);
    props.request(apiType, api, { ...data, card_id: card_id });

  };

  useEffect(() => {
    getCardrequest("GET", apis.GET_CARDS);
  }, []);

  const savedCards = useMemo(() => {
    if (getCardresponse) {
      return getCardresponse?.data?.allSources;
    }
  }, [getCardresponse]);

  useEffect(() => {
    if (response) {
      const { apiType, api, data } = props;
      if (response.status) {
        setdefaultLoading(false);
        props.request(apiType, api, { ...data, card_id: response?.data?.id });
      } else {
        setdefaultLoading(false);
        toast.error(response?.message);
      }
    }
  }, [response]);

  useEffect(() => {
    if (DeleteCardResponse) {
      setModalsShow(false);
      toast.success(DeleteCardResponse?.message);
      getCardrequest("GET", apis.GET_CARDS);
    }
  }, [DeleteCardResponse]);

  const { selected_languageCode } = useSelector((state) => state.site_feature);

  return (
    <div>
      <div class="payment-popup-group">
        <ul class="nav nav-tabs view_tab_track" id="pills-tab" role="tablist">
          <li class="nav-item" role="presentation">
            <button
              class="nav-link active"
              id="add-new-card"
              data-bs-toggle="tab"
              data-bs-target="#Addnewcard"
              type="button"
              role="tab"
              aria-controls="Addnewcard"
              aria-selected="true"
            >
              {INPUT_EDIT_JOB_POST[selected_languageCode]["ADD_NEW_CARD"]}
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button
              class="nav-link"
              id="save-card-list"
              data-bs-toggle="tab"
              data-bs-target="#savecardlist"
              type="button"
              role="tab"
              aria-controls="savecardlist"
              aria-selected="false"
            >
              {INPUT_EDIT_JOB_POST[selected_languageCode]["SAVED_CARD"]}
            </button>
          </li>
        </ul>

        <div class="tab-content" id="pills-tabContent">
          <div
            class="tab-pane fade active show"
            id="Addnewcard"
            role="tabpanel"
            aria-labelledby="add-new-card"
          >
            <form class="add-new-card-form mt-3" onSubmit={onSubmit}>
              <div className="row">
                <div className="col-md-12">
                  {/* <Elements stripe={stripePromise}> */}

                  <CardElement
                    className="strip_card"
                    options={{
                      style: {
                        base: {
                          fontSize: "14px",
                          color: "#333",
                          lineHeight: "24px",
                          fontFamily: "Arial, sans-serif",
                          padding: "10px 15px",
                          borderRadius: "10px",
                          backgroundColor: "#f9f9f9",
                        },
                        invalid: {
                          color: "red",
                        },
                      },
                    }}
                  />
                </div>
              </div>
              <div className="contact_continueBtn post_rightButton">
                {!defaultLoading ? (
                  <button
                    disabled={defaultLoading}
                    type="submit"
                    class="btn-primary mw-295 d-inline-block"
                  >
                    {JOB_DETAILS_CONTENT[selected_languageCode]["SUBMIT"]}
                  </button>
                ) : (
                  <Loading />
                )}
              </div>
            </form>
          </div>

          <div
            class="tab-pane fade"
            id="savecardlist"
            role="tabpanel"
            aria-labelledby="save-card-list"
          >
            {savedCards?.length ? (
              <>
                <div className="saved-card-list mt-3">
                  {savedCards?.length &&
                    savedCards?.map((it, i) => {
                      return (
                        <div className="save-card-box">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="flexRadioDefault"
                              id={"flexRadioDefault" + i}
                              onChange={(e) => {
                                setCard_id(it.id);
                              }}
                            />
                            <label
                              className="form-check-label"
                              htmlFor={"flexRadioDefault" + i}
                            >
                              **** **** **** {it?.last4}
                            </label>
                          </div>
                          <div className="delete-save-card-icon">
                            <a
                              href="javascript:void(0)"
                              className="delete-card-actionBtn"
                              onClick={() => {
                                setModalsShow({
                                  card_id: it.id,
                                });
                              }}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <g clip-path="url(#clip0_1053_10)">
                                  <path
                                    d="M3.84633 7.14503V20.993C3.84633 21.8115 4.14647 22.5801 4.67076 23.1316C4.92892 23.4053 5.24015 23.6234 5.58543 23.7727C5.93072 23.922 6.30281 23.9993 6.679 24H17.3134C17.6896 23.9994 18.0617 23.922 18.407 23.7727C18.7523 23.6234 19.0635 23.4053 19.3216 23.1316C19.846 22.5801 20.1461 21.8115 20.1461 20.993V7.14503C21.1883 6.86839 21.8637 5.86151 21.7243 4.79208C21.5846 3.72282 20.6737 2.92301 19.5952 2.92278H16.7175V2.22021C16.7191 1.92773 16.6626 1.63785 16.5513 1.36739C16.4399 1.09693 16.276 0.851275 16.0689 0.644699C15.8618 0.438143 15.6157 0.274792 15.345 0.164131C15.0742 0.0534697 14.7842 -0.00229572 14.4917 7.28573e-05H9.50076C9.20826 -0.00230318 8.9182 0.0534586 8.64743 0.16412C8.37665 0.274781 8.13056 0.438136 7.92345 0.644699C7.7164 0.851275 7.55244 1.09693 7.44111 1.36739C7.32977 1.63785 7.27327 1.92773 7.27489 2.22021V2.92278H4.39726C3.31878 2.92301 2.40785 3.72282 2.26818 4.79208C2.12879 5.86151 2.8041 6.86839 3.84633 7.14503ZM17.3134 22.8759H6.67905C5.71804 22.8759 4.97045 22.0503 4.97045 20.993V7.19444H19.0219V20.993C19.0219 22.0504 18.2744 22.8759 17.3134 22.8759ZM8.39901 2.22021C8.39717 2.0753 8.42447 1.9315 8.47927 1.79734C8.53407 1.66319 8.61527 1.5414 8.71804 1.43923C8.82077 1.33699 8.94299 1.25643 9.07744 1.20231C9.2119 1.1482 9.35585 1.12163 9.50076 1.12419H14.4917C14.6366 1.12163 14.7805 1.1482 14.915 1.20231C15.0495 1.25643 15.1717 1.33699 15.2744 1.43923C15.3772 1.5414 15.4584 1.66318 15.5132 1.79734C15.568 1.9315 15.5952 2.0753 15.5934 2.22021V2.92278H8.39901V2.22021ZM4.39726 4.0469H19.5953C20.154 4.0469 20.607 4.49987 20.607 5.05861C20.607 5.61735 20.154 6.07032 19.5953 6.07032H4.3972C3.83846 6.07032 3.3855 5.61735 3.3855 5.05861C3.3855 4.49987 3.83852 4.0469 4.39726 4.0469Z"
                                    fill="currentColor"
                                  />
                                </g>
                                <defs>
                                  <clipPath id="clip0_1053_10">
                                    <rect
                                      width="24"
                                      height="24"
                                      fill="currentColor"
                                    />
                                  </clipPath>
                                </defs>
                              </svg>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                </div>
                <div className="contact_continueBtn post_rightButton">
                  <button
                    type="submit"
                    className="btn-primary mw-295 d-inline-block"
                    disabled={props?.loading}
                    onClick={payNow}
                  >
                    {props?.loading ? (
                      <Loading />
                    ) : (
                      `${JOB_DETAILS_CONTENT[selected_languageCode]["PAY_NOW"]}`
                    )}
                  </button>
                </div>
              </>
            ) : (
              <span className="cardNo_data">No Cards</span>
            )}
          </div>
        </div>
      </div>
      {modalsShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={"delete_card"}
          show={modalsShow}
          request={DeleteCardRequest}
          apiType="POST"
          api={apis.DELETE_CARD}
          loading={DeleteCardLoading}
          data={{
            ...modalsShow,
          }}
          heading=""
          onHide={() => setModalsShow(false)}
        />
      )}
    </div>
  );
};

export default PaymentCard;
