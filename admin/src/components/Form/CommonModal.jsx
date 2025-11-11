
import React from "react";
import { Modal, Button } from "react-bootstrap";

const DynamicModal = ({
  show,
  handleClose,
  title,
  bodyContent,
  footerContent,
}) => {
  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="lg"
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Header>
        <Modal.Title id="contained-modal-title-vcenter">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{bodyContent}</Modal.Body>
      <Modal.Footer>
        {footerContent || <Button onClick={handleClose}>Close</Button>}
      </Modal.Footer>
    </Modal>
  );
};

export default DynamicModal;
