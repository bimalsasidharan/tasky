import { COMMON_MODAL } from "@/utils/constant";
import React from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useSelector } from "react-redux";

const ConfirmationModal = (props, heading) => {

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  return (
    <>
      {/* <div
        className="modal congratulations-content"
        id={id}
        tabindex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-md">
          <div className="modal-content">
            <div className="modal-header">
          
            </div>
            <div className="modal-body">
              <img
                src="/assetsimg/success-bgImg.png"
                alt=""
                className="success_bgImg"
              />
              <div className="success-elementBox">
                <figure className="successImg">
                  <img src="/assets/img/success.png" alt="" />
                </figure>
               
                <p className="success-subtext">{data}</p>
                <div className="continue_btnBox">
                  <a href="login.html" className="btn-primary w-100 d-block">
                    Lets start
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> */}

      <Modal
        className="modal congratulations-content"
        {...props}
        size="lg"
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        {/* <div className="modal-dialog modal-dialog-centered modal-md">
          <div className="modal-content"> */}
        <Modal.Header closeButton className="modal-header">
          <Modal.Title id="contained-modal-title-vcenter">
            <h4>{props.heading}</h4>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body">
          <p
            dangerouslySetInnerHTML={{
              __html: props.data,
            }}
          ></p>
        </Modal.Body>
        {/* </div>
        </div> */}
        <Modal.Footer>
          <Button onClick={props.onHide}>{COMMON_MODAL[selected_languageCode].CLOSE_BUTTON}</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ConfirmationModal;
