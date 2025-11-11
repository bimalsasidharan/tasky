import { COMMON_MODAL } from "@/utils/constant";
import Link from "next/link";
import React from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useSelector } from "react-redux";
const DeleteAccountModal = (props) => {

  const { selected_languageCode } = useSelector((state) => state.site_feature);

  
  return (
    <>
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
            {/* <h4>{props.heading}</h4> */}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body">
          <div className="deleteAccount-block">
            <figure className="delete-icon">
              <img src="/assets/img/delete-img.png" alt="" />
            </figure>
            <div className="post_detailsBox">
              <h3 className="modal-subTitle">
                {COMMON_MODAL[selected_languageCode].DELETE_ACCOUNT}
                {/* Delete Account */}
                </h3>
              <p className="modal-subText">
              {COMMON_MODAL[selected_languageCode].DELETE_ACCOUNT_MESSAGE}
                {/* Are you sure you want to delete your account? */}
              </p>
            </div>
            <div className="modal-buttonBox">
              <Button
                onClick={props.deletAccount}
                className="theme-btn border-color"
                style={{borderColor: '#34a853'}}
              >
                {COMMON_MODAL[selected_languageCode].YES_BUTTON}
                {/* Yes */}
              </Button>
              <Button className="theme-btn" onClick={props.onHide} style={{borderColor: '#34a853'}}>
              {COMMON_MODAL[selected_languageCode].NO_BUTTON}
                {/* No */}
              </Button>
              {/* <Link href={""} clLinkssName="theme-btn">
                No
              </Link> */}
            </div>
          </div>
        </Modal.Body>
        {/* </div>
        </div> */}
        {/* <Modal.Footer>
          <Button onClick={props.onHide}>Close</Button>
        </Modal.Footer> */}
      </Modal>
    </>
  );
};

export default DeleteAccountModal;
