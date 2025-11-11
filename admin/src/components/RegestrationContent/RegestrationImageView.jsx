import React, { useEffect, useState } from "react";
import useRequest from "../../hooks/useRequest";
import { useSelector } from "react-redux";
import { API } from "../../constant/api";
import { useHistory } from "react-router-dom";
import Breadcrumb from "../Breadcrumb/Breadcrumb";

const RegestrationImageView = (props) => {
  const { request, response } = useRequest();
  const { data } = useSelector((state) => state.home);
  const [whyChooseGetdata, setwhyChooseGetdata] = useState(
    data[0]?.whyChooseSection[0]?.options
  );

  const [whyChooseGetHeaddata, setwhyChooseGetHeaddata] = useState(
    data[0]?.whyChooseSection[0]
  );
  const [imagedata, setimagedata] = useState([]);

  useEffect(() => {
    document.title = "All Images - Tasky";
    request(
      "GET",
      `regestration-text/get-section-images-admin?key=${props.match.params.key}&language_Id=en`
    );
  }, [props.match.params.key]);

  useEffect(() => {
    if (response) {
      setimagedata(response.data);
    }
  }, [response]);

  const history = useHistory();

  return (
    <div
    className="content  d-flex flex-column flex-column-fluid"
    id="kt_content"
  >
    <Breadcrumb title="All Images" links={[{ to: "/", name: "Dashboard" }]} />

    <div className="d-flex flex-column-fluid">
      <div className=" container ">
        <div className="row">
          <div className="col-12">
            <div className="card card-custom card-stretch card-shadowless">
              
              <div className="card-body">
                <div
                  className="accordion accordion-solid accordion-toggle-plus"
                  id="accordionExample6"
                >
                </div>
                <div className="px-4 py-4 trending-products__wrapper">
                  <table class="table table-hover">
                    <tbody>
                      {/* {mostViewedProducts && mostViewedProducts.length > 0 ? ( */}
                      {
                        imagedata.length &&
                          imagedata?.map((val, i) => {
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
                                  <p>{val?.key}</p>
                                </td>

                                <td className="text-right">
                                  <button
                                    className="btn btn-danger"
                                    onClick={() => {
                                      history.push(
                                        `/auth-content-images/edit/${val.key}`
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
        </div>
        </div>

        </div>
      </div>
    </div>
  );
};

export default RegestrationImageView;
