import React, { useEffect, useState } from "react";
import useRequest from "../../hooks/useRequest";
import { useSelector } from "react-redux";
import { API } from "../../constant/api";
import { useHistory } from "react-router-dom";

const GetAll_How_itworks = (props) => {
  const { key } = props.match.params;
  const { request, response } = useRequest();
  const { data } = useSelector((state) => state.home);
  const [whyChooseGetdata, setwhyChooseGetdata] = useState([]);

  useEffect(() => {
    request("GET", `admin/how_it_works/getall?key=${key}`);
  }, [key]);

  useEffect(() => {
    if (response) {
      setwhyChooseGetdata(response?.data);
    }
  }, [response]);

  const history = useHistory();

  return (
    <div>
      <div className="bg-white my-4 mx-8 trending-products rounded managemant-table">
        <div className="d-flex align-items-center justify-content-between  px-2 py-2">
          <h6>
            How It's Work{" "}
            {key.slice(0, 1).toUpperCase() + key.slice(1, key.length)}
          </h6>
          {/* <button className="btn btn-primary">Import</button> */}
        </div>
        <div className="px-4 py-4 trending-products__wrapper">
          <table class="table table-hover">
            <tbody>
              {/* {mostViewedProducts && mostViewedProducts.length > 0 ? ( */}
              {
                whyChooseGetdata.length > 0 &&
                  whyChooseGetdata?.map((val, i) => {
                    return (
                      <tr key={val?._id}>
                        <td className="">
                          {val?.image ? (
                            <img
                              src={`${API.PORT}/${val?.image}`}
                              height={50}
                              width={80}
                              alt="coverImage"
                            />
                          ) : (
                            "No Image"
                          )}
                        </td>
                        <td className="">
                          <p>{val?.content?.title}</p>
                        </td>
                        <td className="">
                          <p
                            dangerouslySetInnerHTML={{
                              __html: val?.content?.description,
                            }}
                          ></p>
                        </td>
                        <td className="text-right">
                          <button
                            className="btn btn-danger"
                            onClick={() => {
                              history.push(
                                `/how-works/edit/${val._id}?external=${
                                  val?.content.external_main_title
                                    ? true
                                    : false
                                }`
                              );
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

export default GetAll_How_itworks;
