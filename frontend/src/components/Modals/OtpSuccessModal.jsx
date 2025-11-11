import React from "react";

const OtpSuccessModal = () => {
  return (
    <>
      <div
        className="modal congratulations-content"
        id="congratulations"
        tabindex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-md">
          <div className="modal-content">
            <div className="modal-header">
              {/* <!-- <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button> --> */}
            </div>
            <div className="modal-body">
              <img
                src="img/success-bgImg.png"
                alt=""
                className="success_bgImg"
              />
              <div className="success-elementBox">
                <figure className="successImg">
                  <img src="img/success.png" alt="" />
                </figure>
                <h3 className="success_title">Congratulations!</h3>
                <p className="success-subtext">
                  Your account has been successfully created
                </p>
                <div className="continue_btnBox">
                  <a href="login.html" className="btn-primary w-100 d-block">
                    Lets start
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OtpSuccessModal;
