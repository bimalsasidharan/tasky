import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { SubTab } from "../Cms/TabNInput.js";
import useRequest from "../../hooks/useRequest";

import moment from "moment";
import Reply from "./Reply.js";
import Breadcrumb from "../Breadcrumb/Breadcrumb.js";

const ViewOne = (props) => {
  const { id: candidateId } = props.match.params;
  const [tabIndex, setTabIndex] = useState(0);
  const [userData, setUserData] = useState([]);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(false);

  const { response: responseUserData, request: requestUserData } = useRequest();
  const { response: responseReplies, request: requestReplies } = useRequest();
  const { date_format } = useSelector((state) => state.setting);

  // Fetch enquiry details and replies when component mounts
  useEffect(() => {
    requestUserData("GET", `admin/enquiry/${candidateId}`);
    fetchReplies();
    document.title = "View Enquiry - Tasky";
  }, []);

  // Fetch replies for the enquiry
  const fetchReplies = async () => {
    try {
      setLoadingReplies(true);
      requestReplies("GET", `admin/enquiry/replies/${candidateId}`);
    } catch (err) {
      console.error("Failed to fetch replies:", err);
    } finally {
      setLoadingReplies(false);
    }
  };

  // Update replies state when response comes
  useEffect(() => {
    if (responseReplies?.data?.replies) {
      setReplies(responseReplies.data.replies);
    }
  }, [responseReplies]);

  // Update user data when response comes
  useEffect(() => {
    if (responseUserData) {
      const {
        name,
        subject,
        email,
        isActive,
        message,
        createdAt,
      } = responseUserData.user;

      setUserData([
        { title: "Name", value: name },
        { title: "Email", value: email },
        { title: "Subject", value: subject },
        {
          title: "Registered On",
          value: createdAt 
            ? moment(createdAt).utc().format(date_format ?? "DD-MM-YYYY") 
            : "N/A",
        },
        { title: "Message", value: message },
      ]);
    }
  }, [responseUserData]);

  const currentTabIndexHandler = (idx) => {
    setTabIndex(idx);
  };

  // Function to handle after a new reply is added
  const handleReplyAdded = () => {
    fetchReplies(); // Refresh the replies list
  };

  return (
    <div className="content d-flex flex-column flex-column-fluid" id="kt_content">
      <Breadcrumb
        title="View Enquiry"
        links={[
          { to: "/", name: "Dashboard" },
          { to: "/enquiry", name: "Back To Enquiry" },
        ]}
      />
    
      <div className="d-flex flex-column-fluid">
        <div className="container">
          <div className="innerPage">
            <div className="card card-custom gutter-b">
              <div className="card-header card-header-tabs-line">
                <div className="card-toolbar">
                  <ul
                    className="nav nav-tabs nav-tabs-space-lg nav-tabs-line nav-bold nav-tabs-line-3x"
                    role="tablist"
                  >
                    {["Enquiry Information", "Reply"].map((data, index) => (
                      <SubTab
                        key={index}
                        name={data}
                        index={index}
                        onClick={() => currentTabIndexHandler(index)}
                      />
                    ))}
                  </ul>
                </div>
              </div>
    
              <div className="card-body px-0">
                <div className="tab-content px-10">
                  <div
                    className={`tab-pane ${tabIndex === 0 ? "active show" : ""}`}
                    id="enquiryTab"
                    role="tabpanel"
                  >
                    {userData.length > 0 &&
                      userData.map((user, index) => (
                        <div key={index} className="form-group row my-2">
                          <label className="col-4 col-form-label">{user.title}</label>
                          <div className="col-8">
                            <span className="form-control-plaintext font-weight-bolder">
                              {user.value}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
    
                  <div
                    className={`tab-pane ${tabIndex === 1 ? "active show" : ""}`}
                    id="replyTab"
                    role="tabpanel"
                  >
                  
                    
                    <Reply 
                      enquiryId={candidateId} 
                      onReplyAdded={handleReplyAdded} 
                    />
                      <div className="mb-5">
                      <h4>Replies History</h4>
                      {loadingReplies ? (
                        <div className="text-center py-5">
                          <div className="spinner spinner-primary"></div>
                        </div>
                      ) : replies.length > 0 ? (
                        <div className="replies-list">
                          {replies.map((reply, index) => (
                            <div key={index} className="reply-item mb-3 p-3 bg-light rounded">
                              <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted small">
                                 Enquiry Date: {moment(reply.created_at).format(date_format ?? "DD-MM-YYYY hh:mm A")}
                                </span>
                              </div>
                              <p className="mb-0 p-2 bg-white rounded">
                              Enquiry Message :  {reply.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="alert alert-info ">
                          No replies yet.
                        </div>
                      )}
                    </div>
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

export default ViewOne;