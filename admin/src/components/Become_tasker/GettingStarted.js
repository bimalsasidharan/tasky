import React, { useEffect, useState } from "react";
import useRequest from "../../hooks/useRequest";
import { useSelector } from "react-redux";
import { API } from "../../constant/api";
import { useHistory } from "react-router-dom";

const GettingStarted = () => {
  const { request, response } = useRequest();
  const { data } = useSelector((state) => state.home);
  const [whyChooseGetdata, setwhyChooseGetdata] = useState([]);

  const [whyChooseGetHeaddata, setwhyChooseGetHeaddata] = useState([]);

  useEffect(() => {
    request("GET", "admin/become_tasker/get_all");
  }, []);

  useEffect(() => {
    if (response) {
      setwhyChooseGetdata(response.data?.getting_started[0]?.options);
      setwhyChooseGetHeaddata(response.data?.getting_started[0]);
    }
  }, [response]);

  const history = useHistory();

  return (
    <div>
      <div className="bg-white my-4 mx-8 trending-products rounded managemant-table">
        <div className="d-flex align-items-center justify-content-between  px-2 py-2">
          <h6>Getting Started Section</h6>
          {/* <button className="btn btn-primary">Import</button> */}
        </div>
        <div className="px-4 py-4 trending-products__wrapper">
          <table class="table table-hover">
            <tbody>
              {/* {mostViewedProducts && mostViewedProducts.length > 0 ? ( */}
              {/* {
                whyChooseGetHeaddata.length &&
                  whyChooseGetHeaddata?.map((val, i) => {
                    return ( */}
              <tr>
                <td className="">
                  <p>{whyChooseGetHeaddata?.title}</p>
                </td>
                <td className="">
                  <p
                    dangerouslySetInnerHTML={{
                      __html: whyChooseGetHeaddata?.description,
                    }}
                  ></p>
                </td>
                <td className="text-right">
                  <button
                    className="btn btn-danger"
                    onClick={() => {
                      history.push(`/become-task/getting-started/head/edit`);
                    }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
             
            </tbody>
          </table>
        </div>
      </div>
      <div className="bg-white my-4 mx-8 trending-products rounded managemant-table">
        <div className="d-flex align-items-center justify-content-between  px-2 py-2">
          <h6>Getting Started Section</h6>
        </div>
        <div className="px-4 py-4 trending-products__wrapper">
          <table class="table table-hover">
            <tbody>
              {
                whyChooseGetdata.length &&
                  whyChooseGetdata?.map((val, i) => {
                    return (
                      <tr key={val?._id}>
                        <td className="">
                          <img
                            src={`${API.PORT}/${val?.image}`}
                            height={50}
                            width={80}
                            alt="coverImage"
                          />
                        </td>
                        <td className="">
                          <p>{val?.name}</p>
                        </td>
                        <td className="">
                          <p
                            dangerouslySetInnerHTML={{
                              __html: val?.description,
                            }}
                          ></p>
                        </td>
                        <td className="text-right">
                          <button
                            className="btn btn-danger"
                            onClick={() => {
                              history.push(`/become-task/getting-started/${i}`);
                            }}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })
              
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GettingStarted;
