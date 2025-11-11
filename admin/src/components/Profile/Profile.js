import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { Modal, Button } from "react-bootstrap";

import useRequest from "../../hooks/useRequest";
import { authSuccess } from "../../store/auth/action";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import {
  Input,
  RenderInputFields,
  SubmitButton,
  ButtonComp,
} from "../Form/Form";
import DynamicModal from "../Form/CommonModal";

const Profile = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    setError,
  } = useForm();

  const { request, response } = useRequest();
  const { request: requestEnable2fa, response: responseEnable2fa } =
    useRequest();

  const { request: requestVerify2fa, response: responseVerify2fa } =
    useRequest();

  const handle2faVerify = (OTP, step) => {
    requestVerify2fa("POST", "admin/2fa/token/verify", { OTP, step });
  };

  const dispatch = useDispatch();
  const [qrimage, setQrimage] = useState("");

  const { userId, name, email, twoFactorverify } = useSelector(
    (state) => state.auth
  );

  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState("Default Title");
  const [modalBody, setModalBody] = useState(
    "Default modal content goes here..."
  );
  const [footerButtons, setFooterButtons] = useState(null);

  const handleShow = (title, body, footer) => {
    setModalTitle(title);
    setModalBody(body);
    setFooterButtons(footer);
    setShowModal(true);
    if (!twoFactorverify) {
      requestEnable2fa("POST", `admin/2fa/enbale`);
    }
  };

  const handleClose = () => setShowModal(false);


  const handleConfirm = () => {
    alert("Action confirmed!");
    setShowModal(false);
  };

  useEffect(() => {
    document.title = "Profile - Tasky";
  }, []);

  useEffect(() => {
    if (name && email) {
      setValue("name", name);
      setValue("email", email);
    }
  }, [name, email]);

  useEffect(() => {
    if (responseEnable2fa) {
      setQrimage(responseEnable2fa?.qrCodeUrl);
    }
  }, [responseEnable2fa]);

  useEffect(() => {
    if (responseVerify2fa) {
      toast.success(responseVerify2fa.message);
      setShowModal(false);
      window.location.reload();
    }
  }, [responseVerify2fa]);

  useEffect(() => {
    if (response) {
      toast.success("Profile has been updated successfully.");
      dispatch(
        authSuccess({ name: response.name, email: response.email || email })
      );
    }
  }, [response]);

  const onSubmitHandler = (data) => {
    const { name, email: newEmail } = data;

    if (
      !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/.test(
        email
      )
    ) {
      setError("email", {
        type: "manual",
      });
      return;
    }

    let updates = {};
    if (newEmail.trim() !== email) {
      updates.email = newEmail.toLowerCase();
    }

    request("PUT", "admin", {
      id: userId,
      name,
      ...updates,
    });
  };

  const InputFields = [
    [
      {
        Component: Input,
        label: "Name",
        type: "text",
        name: "name",
        registerFields: {
          required: true,
        },
      },
    ],
    [
      {
        Component: Input,
        label: "Email",
        type: "email",
        name: "email",
        registerFields: {
          required: true,
          // pattern: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
          pattern: /^[a-zA-Z0-9._-]+@[a-zA-Z.-]+\.[a-zA-Z]{2,4}$/,
        },
        registerFieldsFeedback: {
          pattern: "The email field must be a valid email address.",
        },
      },
    ],
  ];

  return (
    <div
      className="content  d-flex flex-column flex-column-fluid"
      id="kt_content"
    >
      <Breadcrumb title="My Account" links={[{ to: "/", name: "Dashboard" }]} />

      <div className="d-flex flex-column-fluid">
        <div className=" container ">
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-xl-1"></div>
                <div className="col-xl-10">
                  <h3 className="mb-10 font-weight-bold text-dark">
                    {/* My Profile */}
                  </h3>

                  <form onSubmit={handleSubmit(onSubmitHandler)}>
                    <RenderInputFields
                      InputFields={InputFields}
                      errors={errors}
                      register={register}
                    />

                    <div className="row"></div>
                    <div style={{}}>
                      <SubmitButton
                        handleSubmit={handleSubmit}
                        onSubmit={onSubmitHandler}
                        name="Update"
                      />

                      {/* px-10 */}
                      {twoFactorverify ? (
                        <div className="mr-2">
                          <button
                            type="button"
                            className="btn btn-success font-weight-bold text-uppercase px-9 py-4"
                            onClick={() =>
                              handleShow(
                                "Dynamic Title",
                                "This is a dynamic modal body."
                              )
                            }
                          >
                            Disable Two Factor Authentication
                          </button>
                        </div>
                      ) : (
                        <div className="mr-2">
                          <button
                            type="button"
                            className="btn btn-success font-weight-bold text-uppercase px-9 py-4"
                            onClick={() =>
                              handleShow(
                                "Dynamic Title",
                                "This is a dynamic modal body."
                              )
                            }
                          >
                            Enable Two Factor Authentication
                          </button>
                        </div>
                      )}
                    </div>
                  </form>
                </div>
                <div className="col-xl-1"></div>
              </div>
            </div>
          </div>
        </div>
        {showModal && (
          <DynamicModal
            show={showModal}
            handleClose={handleClose}
            title={
              twoFactorverify
                ? "Disable Two Factor Authentication"
                : "Enable Two Factor Authentication"
            }
            bodyContent={
              <>
              
                {twoFactorverify ? (
                  <QRCodeDiable handle2faVerify={handle2faVerify} />
                ) : (
                  <QRCodeVerification
                    qrimage={qrimage}
                    handle2faVerify={handle2faVerify}
                  />
                )}
              </>
            }
            // footerContent={footerContent}
          />
        )}
      </div>
    </div>
  );
};

export default Profile;

const QRCodeVerification = ({ qrimage, handle2faVerify }) => {
  const [otp, setOtp] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-85 bg-light">
      <div
        className="text-center bg-white p-4 rounded shadow"
        style={{ width: "300px" }}
      >
        <h2 className="mb-4">Scan this QR Code:</h2>

        <div
          className="mx-auto mb-4"
          style={{
            width: "150px",
            height: "150px",
            background: `url(${qrimage}) center/cover no-repeat`,
          }}
        ></div>
       

        {/* OTP Input Field */}
        {!isVerified ? (
          <>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter OTP"
              maxLength="6"
              value={otp}
              onChange={handleOtpChange}
            />
            <button
              className="btn btn-primary w-100 mb-2"
              onClick={() => handle2faVerify(otp, "verify")}
            >
              Verify OTP
            </button>
          </>
        ) : (
          <p className="text-success">OTP Verified Successfully!</p>
        )}

        {/* Close Button */}
      </div>
    </div>
  );
};

const QRCodeDiable = ({ handle2faVerify }) => {
  const [otp, setOtp] = useState("");

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-85 bg-light">
      <div
        className="text-center bg-white p-4 rounded shadow"
        style={{ width: "300px" }}
      >
        <h2 className="mb-4">Disable Two Factor Authentication:</h2>

        <>
          <input
            type="text"
            className="form-control mb-3"
            placeholder="Enter OTP"
            maxLength="6"
            value={otp}
            onChange={handleOtpChange}
          />
          <button
            className="btn btn-primary w-100 mb-2"
            onClick={() => handle2faVerify(otp, "disable")}
          >
            Verify OTP
          </button>
        </>

        {/* Close Button */}
        <button className="btn btn-secondary w-100">Close</button>
      </div>
    </div>
  );
};
