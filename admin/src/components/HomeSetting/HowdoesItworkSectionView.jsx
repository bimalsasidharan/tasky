import React, { useEffect, useState } from "react";
import useRequest from "../../hooks/useRequest";
import { useSelector } from "react-redux";
import { API } from "../../constant/api";
import { useHistory } from "react-router-dom";

const HowdoesItworkSection = () => {
  const { request, response } = useRequest();
  const { data } = useSelector((state) => state.home);
  const [howdoesItworkGetdata, sethowdoesItworkGetdata] = useState(
    data[0]?.howDoes_itwork[0]?.work
  );

  const [howDoes_itworkGetHeaddata, sethowDoes_itworkGetHeaddata] = useState(
    data[0]?.howDoes_itwork[0]
  );
  const history = useHistory();

  return (
    <div>
      <div className="bg-white my-4 mx-8 trending-products rounded managemant-table">
        <div className="d-flex align-items-center justify-content-between  px-2 py-2">
          <h6>How Does It Work</h6>
        </div>
        <div className="px-4 py-4 trending-products__wrapper">
          <table class="table table-hover">
            <tbody>
              
              <tr>
                <td className="">
                  <p>{howDoes_itworkGetHeaddata?.title}</p>
                </td>
                <td className="">
                  <p
                    dangerouslySetInnerHTML={{
                      __html: howDoes_itworkGetHeaddata?.description,
                    }}
                  ></p>
                </td>
                <td className="text-right">
                  <button
                    className="btn btn-danger"
                    onClick={() => {
                      history.push(`/how-does/head/edit`);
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
          <h6>How Does It Work Section</h6>
        </div>
        <div className="px-4 py-4 trending-products__wrapper">
          <table class="table table-hover">
            <tbody>
              {
                howdoesItworkGetdata.length &&
                  howdoesItworkGetdata?.map((val, i) => {
                    return (
                      <tr key={val?._id}>
                       
                        <td className="">
                          <p>{val?.worktitle}</p>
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
                              history.push(`/how-does/edit/${i}`);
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

export default HowdoesItworkSection;
