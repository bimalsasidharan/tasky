import { apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import { JOB_POST_INPUT_SELECT_LABLE } from "@/utils/constant";
import moment from "moment";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { DateRangePicker } from "rsuite";
import "rsuite/DateRangePicker/styles/index.css";

const TransactionFilter = ({
  register,
  setValue,
  handleSubmit,
  itemPerpage,
  request,
  selected_languageCode,
  setTransactionData,
  searchData,
  showComponent,
  resetData,
  exportUpcomingPayout,
}) => {
 

  const [datepic_val, setdatepic_val] = useState("");
  const { request: requestSubcategory, response: responseSubcategory } =
    useRequest();
  const { request: requestcategory, response: responsecategory } = useRequest();

  useEffect(() => {
    if (selected_languageCode) {
      requestcategory(
        "GET",
        `${apis.GET_JOB_CATEGORY}?language=${selected_languageCode}`
      );
      requestSubcategory(
        "GET",
        `${apis.GET_JOB_SUBCATEGORY}?language=${selected_languageCode}&filter=true`
      );
    }
  }, [selected_languageCode]);

  const category = useMemo(() => {
    if (responsecategory) {
      if (responsecategory.status == true) {
        return responsecategory.data;
      }
    }
  }, [responsecategory]);

  const subcategory = useMemo(() => {
    if (responseSubcategory) {
      if (responseSubcategory.status == true) {
        return responseSubcategory.data;
      }
    }
  }, [responseSubcategory]);

  const sendFilter = (data) => {
    setTransactionData([]);

    searchData(
      data.job_no,
      data.category,
      data.subcategory,
      data.start_date,
      data.end_date
    );
    // request(
    //   "GET",
    //   `${
    //     apis.GET_ALL_TRANSACTION
    //   }?page=${1}&limit=${itemPerpage}&language=${selected_languageCode}&job_no=${encodeURIComponent(
    //     data.job_no
    //   )}&category=${data.category}&subcategory=${data.subcategory}&start_date=${
    //     data.start_date
    //   }&end_date=${data.end_date}`
    // );
  };

  return (
    <>
      <form onSubmit={handleSubmit(sendFilter)}>
        <div className="filter_box">
          <h2 class="filter_title mb-2 w-100">
            {
              JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                .TRANSACTION_FILTER
            }
          </h2>
          <div className="filter_track ">
            <label className="filter_label">
              {
                JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                  .TRANSACTION_FILTER_DATE
              }
            </label>
            <DateRangePicker
              value={datepic_val}
              showOneCalendar={true}
              className="form-control p-0 datepicker_section"
              onChange={(value) => {
                if (value && value.length) {
                  let startdate = moment(value[0])
                    .startOf("day")
                    .format("DD-MM-YYYY");
                  setdatepic_val(value);
                  let enddate = moment(value[1])
                    .endOf("day")
                    .format("DD-MM-YYYY");
                  //   setDate({ start_date: startdate, end_date: enddate });
                
                  setValue("start_date", startdate);
                  setValue("end_date", enddate);
                }
              }}
            />
          </div>
          <div className="filter_track">
            <label className="filter_label">
              {
                JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                  .TRANSACTION_FILTER_JOB_NO
              }
            </label>
            <input
              // onChange={(e) => "job_no", e.target.value)}
              {...register("job_no")}
              className="form-control"
              placeholder=""
            />
          </div>
          <div className="filter_track">
            <label className="filter_label">
              {" "}
              {
                JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                  .TRANSACTION_FILTER_CATEGORY
              }
            </label>
            <select className="form-control" {...register("category")}>
              <option value={""}>
                {" "}
                {
                  JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                    .TRANSACTION_FILTER_SELECT_CATEGORY
                }
              </option>
              {category &&
                category.map((it, i) => {
                  return (
                    <option key={i} value={it._id}>
                      {" "}
                      {it.contents[0].name}
                    </option>
                  );
                })}
            </select>
          </div>
          <div className="filter_track ">
            <label className="filter_label">
              {
                JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                  .TRANSACTION_FILTER_SUBCATEGORY
              }
            </label>
            <select className="form-control pe-5" {...register("subcategory")}>
              <option value={""}>
                {" "}
                {
                  JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                    .TRANSACTION_FILTER_SELECT_SUBCATEGORY
                }
              </option>
              {subcategory &&
                subcategory.map((it, i) => {
                  return (
                    <option key={i} value={it._id}>
                      {" "}
                      {it.contents[0].name}
                    </option>
                  );
                })}
            </select>
          </div>

          <div className="filter_track filter_btn_box ">
            <div className="offcanvas-footer">
              <div className="offcanvas_buttonBox">
                <button
                  type="button"
                  onClick={() => {
                    resetData();

                    setdatepic_val("");
                  }}
                  className="offcanvas_borderBtn flex-none"
                  data-bs-dismiss="offcanvas"
                  aria-label="Close"
                >
                  {JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].RESET}
                </button>
                <button
                  type="submit"
                  className="offcanvas_solidBtn flex-none"
                  data-bs-dismiss="offcanvas"
                  aria-label="Close"
                >
                  {JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].APPLY}
                </button>
                {/* {showComponent == "UpcomingPayout" && ( */}
                <a
                  className="offcanvas_solidBtn flex-none"
                  target="_blank"
                  href={exportUpcomingPayout}
                >
                  {JOB_POST_INPUT_SELECT_LABLE[selected_languageCode].EXPORT}
                </a>
                {/* )} */}
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default TransactionFilter;
