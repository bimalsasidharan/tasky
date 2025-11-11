import React, { useRef } from "react";
import {
  Input,
  CKEditorInput,
  RenderInputFields,
  Textarea,
} from "../Form/Form";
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

export const SubInput = ({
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
  differentname,
  setError,
  title_show = true,
  externaltitleName,
  external_title = false,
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
      {external_title ? (
        <div className="row">
          <Input
            label={"Main Title"}
            type="text"
            name={externaltitleName}
            errors={errors}
            register={register}
            registerFields={{ required }}
          />
        </div>
      ) : null}

      {title_show ? (
        <div className="row">
          <Input
            label={differentname ? differentname : "Page Title"}
            type="text"
            name={titleName}
            errors={errors}
            register={register}
            registerFields={{ required }}
          />
        </div>
      ) : null}

      <div className="row">
        <CKEditorInput
          label="Description"
          name={descName}
          errors={errors}
          registerFields={{ required: true }}
          getValues={getValues}
          setValue={setValue}
          trigger={trigger}
          clearErrors={clearErrors}
          colClass="col-xl-12"
          isEdit={isEdit}
          handleonInstanceReady={handleonInstanceReady}
          setError={setError}
        />
      </div>

      <div className="row"></div>
    </div>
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
}) => {
  return (
    <div
      className={`tab-pane ${index === 0 ? "active" : ""}`}
      id={`kt_apps_contacts_view_tab_${index}`}
      role="tabpanel"
    >
      <div className="row">
        <Input
          label="Page Title"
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

export const SubInputOnlyCkEditor = ({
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

      <div className="row"></div>
    </div>
  );
};

export const SubInputReadable = ({ index, lang }) => {
  return (
    <div
      className={`tab-pane ${index === 0 ? "active" : ""}`}
      id={`kt_apps_contacts_view_tab_${index}`}
      role="tabpanel"
    >
      {lang.title && (
        <div className="form-group row my-2">
          <label className="col-4 col-form-label">Page Title:</label>
          <div className="col-8">
            <span className="form-control-plaintext font-weight-bolder">
              {lang?.title}
            </span>
          </div>
        </div>
      )}
      {lang.description && (
        <div className="form-group row my-2">
          <label className="col-4 col-form-label">Page Description:</label>
          <div className="col-8">
            <span
              dangerouslySetInnerHTML={{
                __html: lang?.description,
              }}
              className="form-control-plaintext font-weight-bolder"
            ></span>
          </div>
        </div>
      )}

      <div className="row"></div>
    </div>
  );
};

export const SubInputNotification = ({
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
  differentname,
  InputFields,
  setError,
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
          label={differentname ? differentname : "Title"}
          type="text"
          name={titleName}
          errors={errors}
          register={register}
          registerFields={{ required }}
        />
      </div>
      {/* </div> */}
      <div className="row">
        
        <Textarea
          label={"Description"}
          name={descName}
          errors={errors}
          register={register}
          registerFields={{ required }}
        />
      </div>

      <div className="row"></div>
    </div>
  );
};
