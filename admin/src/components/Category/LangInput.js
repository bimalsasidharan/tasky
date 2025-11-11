import React, { useRef } from "react";
import { CKEditorInput, Input } from "../Form/Form";
import { API } from "../../constant/api";

export const SubTab = ({ name, index, image, onClick, id }) => {
  return (
    <li
      onClick={() => onClick && onClick(id)}
      className={`nav-item ${index > 0 ? "mr-3" : ""}`}
    >
      <a
        className={`nav-link ${index === 0 ? "active" : ""}`}
        data-toggle="tab"
        href={`#kt_apps_contacts_view_tab_${index}`}
      >
        <>
          {image && false && (
            <span className="symbol symbol-20 mr-3">
              <img src={`${API.PORT}/${image}`} alt="" />
            </span>
          )}
          <span className="nav-text">{name}</span>
        </>
      </a>
    </li>
  );
};

export const SubInputCategory = ({
  index,
  errors,
  register,
  getValues,
  setValue,
  trigger,
  required,
  titleName,
  descName,
  clearErrors,
  isEdit,
  AddMoreComponant,
}) => {
  const ckEditorRef = useRef();
  const handleonInstanceReady = (editor) => {
    ckEditorRef.current = editor;
  };
  return (
    <div
      className={`tab-pane ${index === 0 ? "active" : ""}`}
      id={`kt_apps_contacts_view_tab_${index}`}
      role="tabpanel"
    >
      <div className="row">
        <Input
          label="Name"
          type="text"
          name={titleName}
          errors={errors}
          register={register}
          registerFields={{ required }}
        />
      </div>

      <div className="row">
        <CKEditorInput
          label="Description"
          name={descName}
          errors={errors}
          registerFields={{ required }}
          getValues={getValues}
          setValue={setValue}
          trigger={trigger}
          clearErrors={clearErrors}
          colClass="col-xl-12"
          isEdit={isEdit}
          handleonInstanceReady={handleonInstanceReady}
        />
      </div>
      {AddMoreComponant ? AddMoreComponant : null}

      <div className="row"></div>
    </div>
  );
};

export const SubInputsubCategory = ({
  index,
  errors,
  register,
  getValues,
  setValue,
  trigger,
  required,
  titleName,
  descName,
  clearErrors,
  isEdit,
}) => {
  return (
    <div
      className={`tab-pane ${index === 0 ? "active" : ""}`}
      id={`kt_apps_contacts_view_tab_${index}`}
      role="tabpanel"
    >
      <div className="row">
        <Input
          label="Name"
          type="text"
          name={titleName}
          errors={errors}
          register={register}
          registerFields={{ required }}
        />
      </div>

      {/* <div className="row">
        <CKEditorInput
          label="Description"
          name={descName}
          errors={errors}
          registerFields={{ required }}
          getValues={getValues}
          setValue={setValue}
          trigger={trigger}
          clearErrors={clearErrors}
          colClass="col-xl-12"
          isEdit={isEdit}
        />
      </div> */}

      <div className="row"></div>
    </div>
  );
};
