import { FETCH_HOMEDATA } from "./actionType";

export const fetchHomeData = (data) => {
  return {
    type: FETCH_HOMEDATA,
    data,
  };
};
