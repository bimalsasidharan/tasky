import * as React from "react";
import Rating from "@mui/material/Rating";


export default function BasicRating() {
  const [value, setValue] = React.useState(0);

  return (
    <>
      <Rating
        name="simple-controlled"
        size="large"
        value={value}
        onChange={(event, newValue) => {
          setValue(newValue);
        }}
      
      />
      <span> & Up</span>
    </>
  );
}
