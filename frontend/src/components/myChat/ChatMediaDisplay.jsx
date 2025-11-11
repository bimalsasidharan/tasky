"use client";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import React, { useMemo } from "react";
const svgStyle = {
  fill: "none",
  stroke: "rgb(44, 169, 188)",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2,
};

const ChatMediaDisplay = ({ data, removeFile, name_display, removeBtn }) => {
  return (
    <>
      {data?.length
        ? data?.map((it, i) => {
            return (
              <>
                {" "}
                {it?.name?.split(".").pop().toLowerCase() === "pdf" ? (
                  <div className="pdfDesignBox">
                    <a
                      href={`${BASEURL}/${it?.downloadLink}`}
                      download={`${BASEURL}/${it.downloadLink}`}
                      target="_blank"
                    >
                      <img src="/assets/img/pdf_image.png" alt="" />
                      sdfdsf
                    </a>
                    {name_display == false ? "" : it.name}
                    {removeBtn ? (
                      <button type="button" className="documentPdfCut">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 13 13"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          onClick={() => {
                            removeFile(it.name);
                          }}
                        >
                          <path
                            d="M1.6 12.625L0.375 11.4L5.275 6.5L0.375 1.6L1.6 0.375L6.5 5.275L11.4 0.375L12.625 1.6L7.725 6.5L12.625 11.4L11.4 12.625L6.5 7.725L1.6 12.625Z"
                            fill="#8C8C8C"
                          />
                        </svg>
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                ) : it?.name?.split(".").pop().toLowerCase() === "xls" ||
                  it?.name?.split(".").pop().toLowerCase() === "xlsx" ? (
                  <div className="pdfDesignBox">
                    <a href={`${BASEURL}/${it.downloadLink}`} target="_blank">
                      <svg
                        width="40"
                        height="40"
                        viewBox="-4 0 64 64"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M5.112.006c-2.802 0-5.073 2.273-5.073 5.074v53.841c0 2.803 2.271 5.074 5.073 5.074h45.774c2.801 0 5.074-2.271 5.074-5.074v-38.605l-18.902-20.31h-31.946z"
                          fillRule="evenodd"
                          clipRule="evenodd"
                          fill="#45B058"
                        />
                        <path
                          d="M19.429 53.938c-.216 0-.415-.09-.54-.27l-3.728-4.97-3.745 4.97c-.126.18-.324.27-.54.27-.396 0-.72-.306-.72-.72 0-.144.035-.306.144-.432l3.89-5.131-3.619-4.826c-.09-.126-.145-.27-.145-.414 0-.342.288-.72.721-.72.216 0 .432.108.576.288l3.438 4.628 3.438-4.646c.127-.18.324-.27.541-.27.378 0 .738.306.738.72 0 .144-.036.288-.127.414l-3.619 4.808 3.891 5.149c.09.126.125.27.125.414 0 .396-.324.738-.719.738zm9.989-.126h-5.455c-.595 0-1.081-.486-1.081-1.08v-10.317c0-.396.324-.72.774-.72.396 0 .721.324.721.72v10.065h5.041c.359 0 .648.288.648.648 0 .396-.289.684-.648.684zm6.982.216c-1.782 0-3.188-.594-4.213-1.495-.162-.144-.234-.342-.234-.54 0-.36.27-.756.702-.756.144 0 .306.036.433.144.828.738 1.98 1.314 3.367 1.314 2.143 0 2.826-1.152 2.826-2.071 0-3.097-7.111-1.386-7.111-5.672 0-1.98 1.764-3.331 4.123-3.331 1.548 0 2.881.468 3.853 1.278.162.144.253.342.253.54 0 .36-.307.72-.703.72-.145 0-.307-.054-.432-.162-.883-.72-1.98-1.044-3.079-1.044-1.44 0-2.467.774-2.467 1.909 0 2.701 7.112 1.152 7.112 5.636 0 1.748-1.188 3.53-4.43 3.53z"
                          fill="#ffffff"
                        />
                        <path
                          d="M55.953 20.352v1h-12.801s-6.312-1.26-6.127-6.707c0 0 .207 5.707 6.002 5.707h12.926z"
                          fillRule="evenodd"
                          clipRule="evenodd"
                          fill="#349C42"
                        />
                        <path
                          d="M37.049 0v14.561c0 1.656 1.104 5.791 6.104 5.791h12.801l-18.905-20.352z"
                          opacity=".5"
                          fillRule="evenodd"
                          clipRule="evenodd"
                          fill="#ffffff"
                        />
                      </svg>
                    </a>
                    {name_display == false ? "" : it.name}
                    {removeBtn ? (
                      <button type="button" className="documentPdfCut">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 13 13"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          onClick={() => {
                            removeFile(it.name);
                          }}
                        >
                          <path
                            d="M1.6 12.625L0.375 11.4L5.275 6.5L0.375 1.6L1.6 0.375L6.5 5.275L11.4 0.375L12.625 1.6L7.725 6.5L12.625 11.4L11.4 12.625L6.5 7.725L1.6 12.625Z"
                            fill="#8C8C8C"
                          />
                        </svg>
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                ) : it?.name?.split(".").pop().toLowerCase() === "doc" ||
                  it?.name?.split(".").pop().toLowerCase() === "docx" ? (
                  <div className="pdfDesignBox">
                    <a href={`${BASEURL}/${it.downloadLink}`} target="_blank">
                      <svg
                        width="40px"
                        height="40px"
                        viewBox="0 0 1024 1024"
                        className="icon"
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M719.8 651.8m-10 0a10 10 0 1 0 20 0 10 10 0 1 0-20 0Z"
                          fill="#E73B37"
                        />
                        <path
                          d="M512.1 64H172v896h680V385.6L512.1 64z m278.8 324.3h-280v-265l280 265zM808 916H216V108h278.6l0.2 0.2v296.2h312.9l0.2 0.2V916z"
                          fill="#39393A"
                        />
                        <path d="M280.5 530h325.9v16H280.5z" fill="#39393A" />
                        <path d="M639.5 530h90.2v16h-90.2z" fill="#E73B37" />
                        <path d="M403.5 641.8h277v16h-277z" fill="#39393A" />
                        <path d="M280.6 641.8h91.2v16h-91.2z" fill="#E73B37" />
                        <path d="M279.9 753.7h326.5v16H279.9z" fill="#39393A" />
                        <path d="M655.8 753.7h73.9v16h-73.9z" fill="#E73B37" />
                      </svg>
                    </a>
                    {name_display == false ? "" : it.name}
                    {removeBtn ? (
                      <button type="button" className="documentPdfCut">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 13 13"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          onClick={() => {
                            removeFile(it.name);
                          }}
                        >
                          <path
                            d="M1.6 12.625L0.375 11.4L5.275 6.5L0.375 1.6L1.6 0.375L6.5 5.275L11.4 0.375L12.625 1.6L7.725 6.5L12.625 11.4L11.4 12.625L6.5 7.725L1.6 12.625Z"
                            fill="#8C8C8C"
                          />
                        </svg>
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                ) : it?.name?.split(".").pop().toLowerCase() === "png" ||
                  it?.name?.split(".").pop().toLowerCase() === "jpeg" ||
                  it?.name?.split(".").pop().toLowerCase() === "jpg" ? (
                  <div className="pdfDesignBox">
                    <a
                      href={`${BASEURL}/${apis.MEDIA_DOWNLOAD}?filePath=${it.downloadLink}`}
                      target="_blank"
                    >
                      <svg
                        fill="#000000"
                        width="40px"
                        height="40px"
                        viewBox="0 0 24 24"
                        id="image-frame"
                        data-name="Line Color"
                        xmlns="http://www.w3.org/2000/svg"
                        className="icon line-color"
                      >
                        <line
                          id="secondary-upstroke"
                          x1="10.08"
                          y1="8.29"
                          x2="10.18"
                          y2="8.29"
                          style={svgStyle}
                        ></line>
                        <path
                          id="secondary"
                          d="M10.51,14.8l5.2,5.2H20a1,1,0,0,0,1-1V15.73L15.29,10ZM3,16.71V19a1,1,0,0,0,1,1H15.71l-8-8Z"
                          style={svgStyle}
                        ></path>
                        <rect
                          id="primary"
                          x="3"
                          y="4"
                          width="18"
                          height="16"
                          rx="1"
                          style={{
                            ...svgStyle,
                            stroke: "rgb(0, 0, 0)",
                          }}
                        ></rect>
                      </svg>
                    </a>
                    {name_display == false ? "" : it.name}
                    {removeBtn ? (
                      <button type="button" className="documentPdfCut">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 13 13"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          onClick={() => {
                            removeFile(it.name);
                          }}
                        >
                          <path
                            d="M1.6 12.625L0.375 11.4L5.275 6.5L0.375 1.6L1.6 0.375L6.5 5.275L11.4 0.375L12.625 1.6L7.725 6.5L12.625 11.4L11.4 12.625L6.5 7.725L1.6 12.625Z"
                            fill="#8C8C8C"
                          />
                        </svg>
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                ) : (
                  ""
                )}
              </>
            );
          })
        : ""}
    </>
  );
};

export default ChatMediaDisplay;
