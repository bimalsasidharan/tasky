import React from "react";
import { useForm, useFieldArray, Controller, useWatch } from "react-hook-form";

let renderCount = 0;

const AddMoreFeature = ({
  register,
  control,
  errors,
  handleSubmit,
  reset,
  watch,
}) => {

  const { fields, append, prepend, remove, swap, move, insert, replace } =
    useFieldArray({
      control,
      name: "feature",
    });


  return (
    <>
      <ul>
        {fields.map((item, index) => {
          return (
            <li key={item.id}>
              <div className="form-group">
                <label>Feature </label>
               
                <Controller
                  rules={{ required: "This field is required" }}
                  render={({ field }) => (
                    <input
                      type="text"
                      className="form-control form-control-solid form-control-lg undefined"
                      placeholder="Feature"
                      {...field}
                    />
                  )}
                  name={`feature.${index}.featureName`}
                  control={control}
                />
                
              </div>

            
            </li>
          );
        })}
      </ul>
     
    </>
  );
};

export default AddMoreFeature;
