import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

import useRequest from "../../hooks/useRequest";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import { Input, SubmitButton } from "../Form/Form";

const Refund = (props) => {
  const { id: id } = props.match.params;
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
    reset,
    setError,
    clearErrors,
  } = useForm();

  const history = useHistory();
  const { languages } = useSelector((state) => state.setting);
  const [langDataIds, setLangDataIds] = useState([]);
  const [amountRange, setAmountRange] = useState("");
  const { response, request } = useRequest();
  const { response: responseFetchCms, request: requestFetchCms } = useRequest();

  useEffect(() => {
    document.title = "Refund Amount - Tasky";
  }, []);

  useEffect(() => {
    requestFetchCms("GET", `admin/transaction/get-one/${id}`);
  }, []);

  useEffect(() => {
    if (responseFetchCms) {
      reset({
        amount: responseFetchCms.data.amount,
      });
      setAmountRange(responseFetchCms.data.amount);
    }
  }, [responseFetchCms]);

  useEffect(() => {
    if (response) {
      toast.success("updated successfully.");
      history.push("/transaction");
    }
  }, [response]);

  const onSubmit = (data) => {

    request("PUT", `admin/transaction/amount-refund/${id}`, {
      refund_amount: data.amount,
    });
  };

  const InputFields = [
    {
      Component: Input,
      label: "Amount",
      type: "number",
      name: "amount",
      max: amountRange,
      registerFields: {
        required: true,
        validate: {
          maxLength: (value) =>
            value <= amountRange || `Value must be ${amountRange} or less`,
        },
        maxLength: amountRange,
        // disabled: true,
      },
      inputData: { readOnly: false },
      errors,
    },
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb
        title="Refund Amount"
        links={[
          { to: "/", name: "Dashboard" },
          {
            to: "/transaction",
            name: "Back To Transactions",
          },
        ]}
      />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <form>
         

            <div className="card card-custom gutter-b">
              <div className="card-header card-header-tabs-line">
                <div className="card-toolbar">
                  
                  <h5 className="text-dark font-weight-bold my-1 mr-5">
                    Refund Amount
                  </h5>
                </div>
              </div>

              <div className="card-body px-0">
                <div className="card card-custom gutter-b">
                  <div className="card-body">
                    <div className="row">
                      {InputFields.map((Input, index) => (
                        <Input.Component
                          key={index}
                          {...Input}
                          errors={errors}
                          register={register}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <SubmitButton
                  handleSubmit={handleSubmit}
                  onSubmit={onSubmit}
                  name="Update"
                  pxClass="px-10"
                />
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Refund;
