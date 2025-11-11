import React, { useEffect, useState } from "react";
import axios from "axios"; // To handle API calls
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import useRequest from "../../hooks/useRequest";
import { toast } from "react-toastify";
import { authSuccess } from "../../store/auth/action";
import { permissionObj } from "../../util/permission";
import { addSetting } from "../../store/setting/action";
import { useDispatch } from "react-redux";

const OTPComponent = ({ history }) => {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm();
  const dispatch = useDispatch();

  const { request: requestVerify2fa, response: responseVerify2fa } =
    useRequest();

  const handle2faVerify = (data) => {
    const userId = sessionStorage.getItem("userId");
    requestVerify2fa("POST", "admin/2fa/verfify/for-login", {
      OTP: data.otp,
      userId,
    });
  };

  useEffect(() => {
    if (responseVerify2fa) {

      const setting = {};
      responseVerify2fa.setting.forEach((s) => {
        setting[s.newKey] = s.selected || s.value;
      });

      dispatch(
        authSuccess({
          token: responseVerify2fa.token,
          userId: responseVerify2fa.id,
          name: responseVerify2fa.name,
          email: responseVerify2fa.email,
          roleId: responseVerify2fa.roleId,
          permission: responseVerify2fa?.permissions
            ? permissionObj(responseVerify2fa.permissions)
            : {},
          twoFactorverify: responseVerify2fa.twoFactorverify,
        })
      );

      dispatch(addSetting(setting));

      let url = localStorage.getItem("url");
      if (url) {
        history.push(`${url}`);
      }
      toast.success(responseVerify2fa.message);
    }
  }, [responseVerify2fa]);

  return (
    <div className="login login-4 wizard d-flex flex-column flex-lg-row flex-column-fluid">
      <div className="login-container d-flex flex-center bgi-size-cover bgi-no-repeat flex-row-fluid p-8">
        <div className="login-content d-flex flex-column card p-5 p-md-10">
          <a href="#!" className="login-logo pb-8 text-center">
            <img src="./logo2.png" className="max-h-80px" alt="" />
          </a>

          <div className="login-form">
            <form
              onSubmit={handleSubmit(handle2faVerify)}
              className="form"
              id="kt_login_singin_form"
            >
              <div className="pb-5 pb-lg-15">
                <h3 className="font-weight-bolder text-dark font-size-h2 font-size-h1-lg">
                  Verify OTP Verification
                </h3>
             
              </div>

              <div className="form-group">
                <div className="d-flex justify-content-between mt-n5">
                  <label className="font-size-h6 font-weight-bolder text-dark pt-5">
                    OTP
                  </label>
                </div>
                <input
                  className={`form-control form-control-solid h-auto py-7 px-6 rounded-lg border-0 ${
                    errors.otp && "is-invalid" /*: "is-valid"*/
                  }`}
                  type="text"
                  name="text"
                  autoComplete="off"
                  placeholder="Enter OTP"
                  {...register("otp", {
                    required: true,
                  })}
                />
                {errors.otp?.type === "required" && (
                  <div className="invalid-feedback">
                    The OTP field is required.
                  </div>
                )}
              </div>

              <div className="pb-lg-0 pb-5">
                <button
                  style={{ display: "none" }}
                ></button>
                <button
                  type="submit"
                  id="kt_login_submit"
                  className="btn btn-primary font-weight-bolder font-size-h6 px-8 py-4 my-3 mr-3"
                >
                  Verify OTP
                </button>
               
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPComponent;
