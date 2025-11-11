"use client";
import React, { useEffect } from "react";
import $ from "jquery";
const svgStyle = {
  transition: "stroke-dashoffset 10ms linear 0s",
  strokeDasharray: "307.919, 307.919",
  strokeDashoffset: "307.919",
};
const BackToTop = () => {
  useEffect(() => {
    document.body.style.paddingTop = "0";
    const progressPath = document.querySelector(
      ".progress-wrap .progress-circle path"
    );
    const pathLength = progressPath.getTotalLength();

    progressPath.style.transition = progressPath.style.WebkitTransition =
      "none";
    progressPath.style.strokeDasharray = `${pathLength} ${pathLength}`;
    progressPath.style.strokeDashoffset = pathLength;
    progressPath.getBoundingClientRect();
    progressPath.style.transition = progressPath.style.WebkitTransition =
      "stroke-dashoffset 10ms linear";

    const updateProgress = () => {
      const scroll = $(window).scrollTop();
      const height = $(document).height() - $(window).height();
      const progress = pathLength - (scroll * pathLength) / height;
      progressPath.style.strokeDashoffset = progress;
    };

    updateProgress();

    $(window).scroll(updateProgress);

    const offset = 150;
    const duration = 550;

    $(window).on("scroll", function () {
      if ($(this).scrollTop() > offset) {
        $(".progress-wrap").addClass("active-progress");
      } else {
        $(".progress-wrap").removeClass("active-progress");
      }
    });

    $(".progress-wrap").on("click", function (event) {
      event.preventDefault();

      $("html, body").animate(
        {
          scrollTop: 0,
        },
        duration
      );
      return false;
    });

    return () => {
      $(window).off("scroll");
      $(".progress-wrap").off("click");
    };
  }, []);
  return (
    <>
      <div className="progress-wrap cursor-pointer">
        <svg
          className="arrowTop"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8.99996 15.9999H6.99996V3.99991L1.49996 9.49991L0.0799561 8.07991L7.99996 0.159912L15.92 8.07991L14.5 9.49991L8.99996 3.99991V15.9999Z"
            fill="black"
          />
        </svg>

        <svg
          className="progress-circle svg-content"
          width="100%"
          height="100%"
          viewBox="-1 -1 102 102"
        >
          <path
            d="M50,1 a49,49 0 0,1 0,98 a49,49 0 0,1 0,-98"
            style={svgStyle}
          ></path>
        </svg>
      </div>
    </>
  );
};

export default BackToTop;
