import React, { useEffect, useState } from "react";

import PlacesAutocomplete, {
  geocodeByAddress,
  getLatLng,
  geocodeByPlaceId,
} from "react-places-autocomplete";

const GooglePlace = ({
  saveAddress,
  defaultAddress,
  index,
  setValue,
  onChange = () => {},
  customOtherLoactionDetailHandler = () => {},
  label,
}) => {
  const [address, setAddress] = useState("");
  useEffect(() => {
    setAddress(defaultAddress);
  }, [defaultAddress]);

   
  const handleChange = (address) => {
    onChange(address);

    setAddress(address);
  };


  const handleSelect = async (address, placeId) => {
    geocodeByAddress(address)
      .then((results) => getLatLng(results[0]))
      .then((latLng) => {
        saveAddress(address, latLng, index);
        setAddress(address);
        setValue("latitude", latLng.lat);
        setValue("longitude", latLng.lng);
      });
    const [place] = await geocodeByPlaceId(placeId);
    const { long_name: postalCode = "" } =
      place.address_components.find((c) => c.types.includes("postal_code")) ||
      "";
    const { long_name: state = "" } =
      place.address_components.find((c) =>
        c.types.includes("administrative_area_level_1")
      ) || "";
    const { long_name: city = "" } =
      place.address_components.find((c) =>
        c.types.includes(
          "locality"
        )
      ) || "";
    const { long_name: street = "" } =
      place.address_components.find((c) => c.types.includes("route")) || "";

    const { long_name: country = "" } =
      place.address_components.find((c) => c.types.includes("country")) || "";

    customOtherLoactionDetailHandler(postalCode, city, state, index);

    setValue(`postalcode`, postalCode ?? "");


    setValue(`city`, city ?? "");


    setValue(`country`, country ?? "");

  };

  return (
    <PlacesAutocomplete
      value={address}
      onChange={handleChange}
      onSelect={handleSelect}
    >
      {({ getInputProps, suggestions, getSuggestionItemProps, loading }) => (
        <div className="col-xl-6">
          <label>{label}</label>
          <input
            {...getInputProps({
              placeholder: "Search Place here ...",
              className:
                "form-control form-control-solid form-control-lg  location-search-input form-control pr-5",
            })}
          />
          <div className="autocomplete-dropdown-container locationDropDown">
            {loading && <div className="mb2">Loading...</div>}
            {suggestions.map((suggestion) => {
              const className = suggestion.active
                ? "suggestion-item--active"
                : "suggestion-item";
              const style = suggestion.active
                ? { backgroundColor: "#fafafa", cursor: "pointer" }
                : { backgroundColor: "#ffffff", cursor: "pointer" };
              return (
                <div
                  {...getSuggestionItemProps(suggestion, {
                    className,
                    style,
                  })}
                  className="autocomDropdown pr-5"
                  key={suggestion.placeId}
                >
                  <span>{suggestion.description}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </PlacesAutocomplete>
  );
};

export default GooglePlace;
