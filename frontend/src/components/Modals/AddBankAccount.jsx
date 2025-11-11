"use client";
import CryptoJS from "crypto-js";

import {
  JOBCREATE_FORM_CONTENT,
  JOB_POST_CONTENT,
  JOB_POST_INPUT_LABLE,
  SERVICES_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
  POST_BANNER_HEADING,
  INPUT_EDIT_JOB_POST,
  LABELS,
  MY_PROFILE_CONTENT,
} from "@/utils/constant";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import BannerSection from "../BannerSection";
import { useForm } from "react-hook-form";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { Spinner } from "react-bootstrap";
import toast from "react-hot-toast";
import CommanModal from "../Modals/CommanModal";
import JobMediaDisplay from "../jobpost/JobMediaDisplay";
import Loading from "../Loading";

const AddBankAccount = (props) => {
  const {
    setValue,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
    register,
    reset,
    watch,
  } = useForm();
  const { selected_languageCode, language } = useSelector(
    (state) => state.site_feature
  );
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");
  const [file_preview, setfile_preview] = useState("");

  const fileRef = useRef(null);
  const [type, setType] = useState("bank");
  const [defualtcountry, setdefualtCountry] = useState("");
  const [countrycode, setCountrycode] = useState("");
  const {
    request: requestAddBank,
    response: responseAddBank,
    loading,
  } = useRequest();
  const { request: requestCountry, response: responseCountry } = useRequest();

  useEffect(() => {
    if (selected_languageCode) {
      requestCountry("GET", `${apis.GET_ALL_COUNTRIES}`);
    }
  }, [selected_languageCode]);
  const countries = useMemo(() => {
    if (responseCountry) {
      if (responseCountry.status == true) {
        return responseCountry.countries;
      }
    }
  }, [responseCountry]);

  const handleTypeChange = (event) => {
    let view_page = props?.show;
    const newType = event.target.value;
    setType(newType);
    if (newType == view_page?.account_type) {
      const resetData = {
        id: view_page?.id,
        account_type: view_page?.account_type,
        bank_name: view_page?.bank_name,
        account_number: view_page?.account_number,
        bank_account_type: view_page?.bank_account_type,
        address: view_page?.address,
        receipt_name: view_page?.receipt_name,
        bank_country: view_page?.bank_country,
        routing_number: view_page?.routing_number,
        city: view_page?.city,
        name: view_page?.name,
        zip_code: view_page?.zip_code,
        SWIFT_BIC: view_page?.SWIFT_BIC,
        qr_image: view_page?.qr_image,
        bitcoin_id: view_page?.bitcoin_id,
        paypal_email: view_page?.paypal_email,
      };
      setfile_preview(`${BASEURL}/${view_page?.qr_image}`);
      reset(resetData);
      setdefualtCountry(view_page?.bank_country);
      setType(view_page?.account_type);
    } else {
      // Clear city and address when switching to Bitcoin or PayPal
      setValue("city", "");
      setValue("address", "");
      setValue("zip_code", "");
      setValue("bitcoin_id", "");
      setValue("paypal_email", "");
    }
  };

  const onSubmit = (payload) => {

    const { apiType, api, data } = props;
    const formdata = new FormData();
    formdata.append("account_type", payload.account_type);
    formdata.append("bank_name", payload.bank_name ?? "");
    formdata.append("account_number", payload.account_number ?? "");
    formdata.append("bank_account_type", payload.bank_account_type ?? "");
    formdata.append("address", payload.address);
    formdata.append("receipt_name", payload.receipt_name ?? "");
    if (payload.bank_country) {
      formdata.append(
        "bank_country",
        JSON.parse(payload.bank_country)?.label ?? ""
      );
    }
    formdata.append("routing_number", payload.routing_number ?? "");
    formdata.append("city", payload.city);
    formdata.append("name", payload.name ?? "");
    formdata.append("zip_code", payload.zip_code);
    formdata.append("SWIFT_BIC", payload.SWIFT_BIC ?? "");
    formdata.append("paypal_email", payload.paypal_email ?? "");
    formdata.append("bitcoin_id", payload.bitcoin_id ?? "");
    formdata.append("id", payload.id ?? "");
    formdata.append("country_code", countrycode ?? "");

    if (payload.qr_image) {
      formdata.append("qr_image", payload.qr_image[0] ?? "");
    }

    props.request(apiType, api, formdata);
  };

  useEffect(() => {

    if (props?.show?.actionType === "edit_bank_account") {
      let view_page = props?.show;

      const resetData = {
        id: view_page?.id,
        account_type: view_page?.account_type,
        bank_name: view_page?.bank_name,
        account_number: view_page?.account_number,
        bank_account_type: view_page?.bank_account_type,
        address: view_page?.address,
        receipt_name: view_page?.receipt_name,
        bank_country: view_page?.bank_country,
        routing_number: view_page?.routing_number,
        city: view_page?.city,
        name: view_page?.name,
        zip_code: view_page?.zip_code,
        SWIFT_BIC: view_page?.SWIFT_BIC,
        qr_image: view_page?.qr_image,
        bitcoin_id: view_page?.bitcoin_id,
        paypal_email: view_page?.paypal_email,
      };
      setfile_preview(`${BASEURL}/${view_page?.qr_image}`);
      reset(resetData);
      setdefualtCountry(view_page?.bank_country);
      setType(view_page?.account_type);
    }
  }, [props?.show?.actionType]);

  return (
    <>
      <form className="d-block w-100 mt-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {INPUT_EDIT_JOB_POST[selected_languageCode].TYPE}
              </label>
              <select
                {...register("account_type", {
                  required:
                    INPUT_EDIT_JOB_POST[selected_languageCode]
                      .BANK_ACCOUNT_TYPE_MESSAGE,
                })}
                onChange={handleTypeChange}
                className="form-select form-control"
              >
                <option value={"bank"}>
                  {INPUT_EDIT_JOB_POST[selected_languageCode].BANK_ACCOUNT}
                </option>
                <option value={"paypal"}>
                  {INPUT_EDIT_JOB_POST[selected_languageCode].PAYPAL}
                </option>
                <option value={"bitcoin"}>
                  {INPUT_EDIT_JOB_POST[selected_languageCode].BITCOIN}
                </option>
              </select>
              <span className="error_message">
                {errors.account_type && `${errors.account_type.message}`}
              </span>
            </div>
          </div>
          {type == "bank" ? (
            <>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].BANK_NAME}
                  </label>
                  <input
                    {...register("bank_name", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .BANK_NAME_ERROR,
                    })}
                    type="text"
                    className={
                      errors.bank_name
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        .ADD_BANK_NAME
                    }
                  />
                  <span className="error_message">
                    {errors.bank_name && `${errors.bank_name.message}`}
                  </span>
                </div>
              </div>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].ROUTING_NUMBER}
                  </label>
                  <input
                    {...register("routing_number", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .ROUTING_NUMBER_ERROR,
                    })}
                    type="text"
                    className={
                      errors.routing_number
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        .ENTER_ROUTING_NUMBER
                    }
                  />
                  <span className="error_message">
                    {errors.routing_number &&
                      `${errors.routing_number.message}`}
                  </span>
                </div>
              </div>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].ACCOUNT_NUMBER}
                  </label>
                  <input
                    {...register("account_number", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .ACCOUNT_NUMBER_ERROR,
                    })}
                    type="number"
                    className={
                      errors.account_number
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        .ENTER_ACCOUNT_NUMBER
                    }
                  />
                  <span className="error_message">
                    {errors.account_number &&
                      `${errors.account_number.message}`}
                  </span>
                </div>
              </div>

              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {
                      INPUT_EDIT_JOB_POST[selected_languageCode]
                        .BANK_ACCOUNT_TYPE
                    }
                  </label>
                  <select
                    {...register("bank_account_type", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .BANK_ACCOUNT_TYPE_ERROR,
                    })}
                    className="form-select form-control"
                  >
                    <option value="">
                      {
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .BANK_ACCOUNT_TYPE
                      }
                    </option>
                    <option value="individual">
                      {INPUT_EDIT_JOB_POST[selected_languageCode].SAVING}
                    </option>
                    {/* <option value="checking">
                      {INPUT_EDIT_JOB_POST[selected_languageCode].CHECKING}
                    </option> */}
                    <option value="company">
                      {INPUT_EDIT_JOB_POST[selected_languageCode].BUSINESS}
                    </option>
                  </select>
                  <span className="error_message">
                    {errors.bank_account_type &&
                      `${errors.bank_account_type.message}`}
                  </span>
                </div>
              </div>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].RECIEPT_NAME}
                  </label>
                  <input
                    {...register("receipt_name", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .RECIEPT_NAME_ERROR,
                    })}
                    type="text"
                    className={
                      errors.receipt_name
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        .ENTER_RECIEPT_NAME
                    }
                  />
                  <span className="error_message">
                    {errors.receipt_name && `${errors.receipt_name.message}`}
                  </span>
                </div>
              </div>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].BANK_COUNTRY}
                  </label>
                  <select
                    value={defualtcountry}
                    {...register("bank_country", {
                      required:
                        JOBCREATE_FORM_CONTENT[selected_languageCode].COUNTRY,
                      setValueAs: (v) => v,
                      onChange: (e) => {
                        setCountrycode(JSON.parse(e.target.value)?.value);
                        setdefualtCountry(e.target.value);
                      },
                    })}
                    className={
                      errors.bank_country
                        ? "form-select form-control is-invalid border-input"
                        : "form-select form-control "
                    }
                  >
                    <option value="">
                      {
                        JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                          .SELECT_COUNTRY
                      }
                    </option>

                    {countries &&
                      countries.map((it, i) => {
                        return (
                          <option
                            title={it.value}
                            key={i}
                            value={JSON.stringify({
                              label: it.label[selected_languageCode],
                              value: it.code,
                            })}
                          >
                            {it.label[selected_languageCode]}
                          </option>
                        );
                      })}
                  </select>
                  <span className="error_message">
                    {errors.bank_country && `${errors.bank_country.message}`}
                  </span>
                </div>
              </div>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].SWIFT_BIC}
                  </label>
                  <input
                    {...register("SWIFT_BIC", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .SWIFT_BIC_ERROR,
                    })}
                    type="text"
                    className={
                      errors.SWIFT_BIC
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                        .SWIFT_BIC_PLACEHODER
                    }
                  />
                  <span className="error_message">
                    {errors.SWIFT_BIC && `${errors.SWIFT_BIC.message}`}
                  </span>
                </div>
              </div>
            </>
          ) : type == "bitcoin" || type == "paypal" ? (
            <div className="col-md-12">
              <div className="form-group">
                <label className="form-label">
                  {LABELS[selected_languageCode].NAME}
                </label>
                <input
                  {...register("name", {
                    required:
                      INPUT_EDIT_JOB_POST[selected_languageCode]
                        .NAME_IS_REQUIRED,
                  })}
                  type="text"
                  className={
                    errors.address
                      ? "form-control is-invalid border-input"
                      : "form-control "
                  }
                  placeholder={
                    INPUT_EDIT_JOB_POST[selected_languageCode].ENTER_YOUR_NAME
                  }
                />
                <span className="error_message">
                  {errors.name && `${errors.name.message}`}
                </span>
              </div>
            </div>
          ) : (
            ""
          )}

          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {INPUT_EDIT_JOB_POST[selected_languageCode].ADDRESS}
              </label>
              <input
                {...register("address", {
                  required:
                    INPUT_EDIT_JOB_POST[selected_languageCode].ADDRESS_ERROR,
                })}
                type="text"
                className={
                  errors.address
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                placeholder={
                  JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                    .BANK_ADDRESS_PLACEHOLDER
                }
              />
              <span className="error_message">
                {errors.address && `${errors.address.message}`}
              </span>
            </div>
          </div>
          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {LABELS[selected_languageCode].CITY}
              </label>
              <input
                {...register("city", {
                  required:
                    INPUT_EDIT_JOB_POST[selected_languageCode].CITY_ERROR,
                })}
                type="text"
                className={
                  errors.city
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                placeholder={
                  JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                    .BANK_CITY_PLACEHODER
                }
              />
              <span className="error_message">
                {errors.city && `${errors.city.message}`}
              </span>
            </div>
          </div>
          <div className="col-md-12">
            <div className="form-group">
              <label className="form-label">
                {JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].ZIP_CODE}
              </label>
              <input
                {...register("zip_code", {
                  required:
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      .ZIP_CODE_ERROR,
                })}
                type="number"
                className={
                  errors.zip_code
                    ? "form-control is-invalid border-input"
                    : "form-control "
                }
                placeholder={
                  JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                    .ZIP_CODE_PLACEHOLDER
                }
              />
              <span className="error_message">
                {errors.zip_code && `${errors.zip_code.message}`}
              </span>
            </div>
          </div>
          {type == "bitcoin" ? (
            <>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].BITCOIN_ID}
                  </label>
                  <input
                    {...register("bitcoin_id", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .BITCOIN_ID_MESSAGE,
                    })}
                    type="text"
                    className={
                      errors.zip_code
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      INPUT_EDIT_JOB_POST[selected_languageCode]
                        .BITCOIN_ID_PLACEHOLDER
                    }
                  />
                  <span className="error_message">
                    {errors.bitcoin_id && `${errors.bitcoin_id.message}`}
                  </span>
                </div>
              </div>

              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].CODE_IMAGE}
                  </label>
                  <input
                    ref={fileRef}
                    {...register("qr_image", {
                      onChange: (e) => {
                        const files = e.target.files;
                        const allowedExtensions = /(\.jpg|\.jpeg|\.png)$/i;
                        let invalidFiles = [];

                        if (
                          files[0]?.name &&
                          !allowedExtensions.exec(files[0]?.name)
                        ) {
                          setinvalidFileTypeError(
                            `Unsupported file types! Please upload files with extensions .jpg, .jpeg, .png.\nInvalid file: ${files[0]?.name}`
                          );
                          setValue("qr_image", "");
                          setfile_preview("");
                        } else {
                         
                          setfile_preview(URL.createObjectURL(files[0]));
                          setinvalidFileTypeError("");
                        }
                      },
                    })}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className={
                      errors.zip_code
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      // JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      //   .PLACEHOLDER_BUDGET
                      "Enter Your Paypal ID"
                    }
                  />
                </div>
                <span className="error_message">
                  {invalidFileTypeError && invalidFileTypeError}
                </span>
                {file_preview && <img src={file_preview} alt="" srcset="" />}
              </div>
            </>
          ) : type == "paypal" ? (
            <>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].PAYPAL_ID}
                  </label>
                  <input
                    {...register("paypal_email", {
                      required:
                        INPUT_EDIT_JOB_POST[selected_languageCode]
                          .PAYPAL_ID_MESSAGE,
                    })}
                    type="text"
                    className={
                      errors.paypal_email
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      INPUT_EDIT_JOB_POST[selected_languageCode]
                        .PAYPAL_ID_PLACEHOLDER
                    }
                  />
                  <span className="error_message">
                    {errors.paypal_email && `${errors.paypal_email.message}`}
                  </span>
                </div>
              </div>
              <div className="col-md-12">
                <div className="form-group">
                  <label className="form-label">
                    {INPUT_EDIT_JOB_POST[selected_languageCode].CODE_IMAGE}
                  </label>
                  <input
                    ref={fileRef}
                    {...register("qr_image", {
                      onChange: (e) => {
                        const files = e.target.files;
                        const allowedExtensions = /(\.jpg|\.jpeg|\.png)$/i;
                        let invalidFiles = [];

                        if (
                          files[0]?.name &&
                          !allowedExtensions.exec(files[0]?.name)
                        ) {
                          setinvalidFileTypeError(
                            `Unsupported file types! Please upload files with extensions .jpg, .jpeg, .png.\nInvalid file: ${files[0]?.name}`
                          );
                          setValue("qr_image", "");
                          setfile_preview("");
                        } else {
                        
                          setfile_preview(URL.createObjectURL(files[0]));

                          setinvalidFileTypeError("");
                        }
                      },
                    })}
                    type="file"
                    accept="/(\.jpg|\.jpeg|\.png)$/i;"
                    className={
                      errors.zip_code
                        ? "form-control is-invalid border-input"
                        : "form-control "
                    }
                    placeholder={
                      INPUT_EDIT_JOB_POST[selected_languageCode]
                        .PAYPAL_ID_PLACEHOLDER
                    }
                  />
                </div>
                <span className="error_message">
                  {invalidFileTypeError && invalidFileTypeError}
                </span>
                {file_preview && <img src={file_preview} alt="" srcset="" />}{" "}
              </div>
            </>
          ) : (
            ""
          )}
        </div>
        <div className="contact_continueBtn post_rightButton add-bank-btn">
          <button
            onClick={props?.onHide}
            className="btn-primary mw-295 d-inline-block"
          >
            {MY_PROFILE_CONTENT[selected_languageCode].CANCEL}
          </button>
          <button type="submit" className="btn-primary mw-295 d-inline-block">
            {props.loading ? (
              <Loading />
            ) : (
              `${INPUT_EDIT_JOB_POST[selected_languageCode].ACCOUNT_SAVE}`
            )}
          </button>
        </div>
      </form>
    </>
  );
};

export default AddBankAccount;
