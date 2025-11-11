import React from "react";

const JobSearchInput = ({ debounce, search, handleSearch }) => {
  return (
    <>
      <div className="jobSearchInputBox">
        <div className="forn-control position-relative">
          <button className="inputSearchIcon">
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10.5413 19.25C15.3508 19.25 19.2497 15.3511 19.2497 10.5417C19.2497 5.73218 15.3508 1.83333 10.5413 1.83333C5.73186 1.83333 1.83301 5.73218 1.83301 10.5417C1.83301 15.3511 5.73186 19.25 10.5413 19.25Z"
                stroke="#0B0967"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M20.1663 20.1667L18.333 18.3333"
                stroke="#0B0967"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          <input
            value={search}
            onChange={(e) => {
              handleSearch(e);
            }}
            type="text"
            className="form-control border-input"
            placeholder="Search here..."
          />
        </div>
      </div>
    </>
  );
};

export default JobSearchInput;
