export const API = {
  PORT:
    process.env.NODE_ENV === "development"
      ? process.env.REACT_APP_DEVELOPMENT_API_URL
      : process.env.REACT_APP_PRODUCTION_API_URL,
};

export const BASEURL = {
  PORT:
    process.env.NODE_ENV === "development"
      ? process.env.REACT_APP_DEVELOPMENT_API_URL
      : process.env.REACT_APP_PRODUCTION_API_URL,
};

export const FRONTENDURL =
  process.env.NODE_ENV === "development"
    ? process.env.REACT_APP_DEVELOPMENT_FRONTEND_URL
    : process.env.REACT_APP_PRODUCTION_FRONTEND_URL;
