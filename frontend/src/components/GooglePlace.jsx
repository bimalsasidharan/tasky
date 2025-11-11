import { MY_PROFILE_CONTENT, JOBCREATE_FORM_CONTENT } from "@/utils/constant";
import React, { useEffect, useState } from "react";

import PlacesAutocomplete, {
  geocodeByAddress,
  getLatLng,
  geocodeByPlaceId,
} from "react-places-autocomplete";
import { useSelector } from "react-redux";

const GooglePlace = ({
  saveAddress,
  defaultAddress,
  index,
  currentCountry,
  setError,
  clearErrors,
  serviceLocation,
  setValue,
  onChange = () => {},
  customOtherLoactionDetailHandler = () => {},
  error_cls,
  typedata = null
}) => {
  const [address, setAddress] = useState("");
  useEffect(() => {
    setAddress(defaultAddress);
  }, [defaultAddress]);

  const handleChange = (address) => {
    onChange(address);

    setAddress(address);
    if (address.trim() === "") {
      setValue("postalcode", "");
      setValue("state", "");
      setValue("city", "");
      setValue("street", "");
      setValue("country", "");
      setValue("address1", "");
    }
  };


  const { selected_languageCode } = useSelector((state) => state.site_feature);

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

    const { long_name: country = "", short_name: country_flag_code = "" } =
      place.address_components.find((c) => c.types.includes("country")) || "";

      if (
        currentCountry !== "" &&
        serviceLocation === "Local" &&
        country &&
        country.toLowerCase() !== currentCountry.toLowerCase()
      ) {
        setError("joblocationn",{
          type: "manual",
          message: `${JOBCREATE_FORM_CONTENT[selected_languageCode]?.VALID_COUNTRY}`,
        });
        return; // stop execution if country mismatched
      }else{
        if(typedata){
          clearErrors("joblocationn")
        }
      }

    customOtherLoactionDetailHandler(postalCode, city, state, index);

    setValue(`postalcode`, postalCode ?? "");

    setValue(`state`, state ?? "");
    setValue(`country_flag_code`, country_flag_code ?? "");
    setValue(`city`, city ?? "");

    setValue(`street`, street ?? "");

    setValue(`country`, country ?? "");
    setValue(`joblocation`, address ?? "");
    setValue("address1", address ?? "");

  };

  return (
    <PlacesAutocomplete
      value={address}
      onChange={handleChange}
      onSelect={handleSelect}
    >
      {({ getInputProps, suggestions, getSuggestionItemProps, loading }) => (
        <div>
          <input
            {...getInputProps({
              placeholder: `${MY_PROFILE_CONTENT[selected_languageCode].SEARCH_PLACE}`,
              className: `location-search-input form-control pr-5 ${error_cls}`,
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
