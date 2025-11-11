import React from "react";
import PhoneInput from "react-phone-input-2";
import { Controller } from "react-hook-form";



const PhoneNumber = ({
  name,
  label,
  control,
  required,
  isDisabled = false,
}) => {
  return (
    <Controller
      name={name}
      control={control}
      rules={{
        required:true
      }}
      render={({ field: { value, onChange } }) => (
        <PhoneInput
          country="my"
          value={value}
          disabled={isDisabled}
          onChange={(phone, data) => {
            onChange(phone);
      
          }}
          autoFormat={false}
          placeholder={label}
        />
      )}
    />
  );
};

export default PhoneNumber;
