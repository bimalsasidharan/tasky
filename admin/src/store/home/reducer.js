import { FETCH_HOMEDATA } from "./actionType";

const initialState = {
  data: null,
};

const homeReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_HOMEDATA:
      return {
        ...state,
        data: action.data,
      };
    default:
      return state;
  }
};

export default homeReducer;
