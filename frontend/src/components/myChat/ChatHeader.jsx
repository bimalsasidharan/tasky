import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import { useSelector } from "react-redux";

import { v4 } from "uuid";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import {
  COMMON_MODAL,
  CUSTOMER_PROFILE_CONTENT,
  MILESTONE_FORM,
} from "@/utils/constant";
import useRequest from "@/hooks/useRequest";
import CommanModal from "../Modals/CommanModal";
import toast from "react-hot-toast";

const ChatHeader = ({
  setActiveCls,
  is_online,
  chatHeaderDetails,
  typing,
  socket,
  currentFriendconversationId,
  selected_languageCode,
  setChatHeaderDetails,
  userId,
  setFriendList,
  friendList,
  setMessages,
  messages
}) => {
  const router = useRouter();
  const { user } = useSelector((state) => state.auth);
  const { request, response, loading } = useRequest();
  const { request: requestSendCall, response: responseCall } = useRequest();
  const {
    request: request_block,
    response: response_block,
    loading: loading_block,
  } = useRequest();
  const [room_id, setRoomId] = useState("");
  const [modalShow, setModalShow] = useState(false);



  const check_processCall = () => {
    request(
      "GET",
      `chat/check/process-call?fiendConvertsation_id=${currentFriendconversationId?.current}`
    );
  };

  useEffect(() => {
    if (response) {
      if (response?.status) {
        if (room_id) {
          router.push(`/mychat/${room_id}`);
          send_video_call_request(room_id);
        }
      } else {
        if (room_id) {
          router.push(`/mychat/${room_id}`);
          send_video_call_request(room_id);
        }
      }
    }
  }, [response]);

  const send_video_call_request = (join_room) => {

    let delete_key = Date.now().toString();
    const formdata = new FormData();
      formdata.append("message", "video call");
      formdata.append("job_id", chatHeaderDetails.job_id);
      formdata.append("customer_id", chatHeaderDetails.customer_id);
      formdata.append("receiver", chatHeaderDetails.receiver_id);
      formdata.append("provider_id", chatHeaderDetails.provider_id);
      formdata.append("message_type", "call");
      formdata.append("callType", "video");
      formdata.append("callStatus", "outgoing");
      formdata.append("duration", 0);
      formdata.append("delete_key", delete_key);


      requestSendCall("POST", apis.CREATE_MESSAGE, formdata);


    socket.emit("create-video-call-offer", {
      userid: chatHeaderDetails?.receiver_id,
      call_sender_data: user,
      job_details: chatHeaderDetails,
      friendconversation_id: currentFriendconversationId?.current,
      join_room,
      callLink: `https://${window.location.host}/mychat/${join_room}`,
      caller_id: user?._id,
      room_id: join_room,
    });

  };

  // useEffect(() => {
  //   if(responseCall){

  //   }
  // }, [responseCall])

  useMemo(() => {
    if (responseCall) {
      if (responseCall.status) {

        
        let res_data = responseCall.data;

        const top_data = friendList.filter((it) => {
          if (it._id == res_data?.friendConversationID) {
            it.lastmsg = res_data;
            return it;
          }
        });
        const new_data = friendList.filter(
          (it) => it._id != res_data?.friendConversationID
        );
        setFriendList([...top_data, ...new_data]);

        setMessages((pre) => [
          ...pre,
          {
            message: res_data?.message ?? null,
            media: res_data?.media,
            sender: res_data.sender,
            is_me: true,
            createdAt: res_data.createdAt,
            delete_key: res_data?.delete_key,
          },
        ]);

        console.log({
          userid: res_data.receiver,
          ...res_data,
          msg_data: messages,
        },"check the socket payload here")

        socket.emit("send-msg", {
          userid: res_data.receiver,
          ...res_data,
          msg_data: messages,
        });
      }
    }
  }, [responseCall]);
  

  useEffect(() => {
    if (response_block) {
      toast.success(response_block.message);

      setModalShow(false);

      setChatHeaderDetails((pre) => ({
        ...pre,
        blocker_user: response_block.data.blocker_user,
        block_user: response_block.data.block_user,
      }));
      socket.emit("block-user", {
        user_id: chatHeaderDetails?.receiver_id,
        ...response_block.data,
      });
    }
  }, [response_block]);

  return (
    <>
      <div className="chat-header" id="chatHeader">
        <div className="container-xxl">
          <div className="chat-header-inner-box">
            <div className="row align-items-center pd-5">
              {/* Chat photo */}
              <div className="col-md-10">
                <div className="media text-left">
                  <div className="media-body media-body-right">
                    <div className="chatHeadPadding">
                      <i
                        className="fas fa-arrow-left d-xl-none"
                        id="stepBackwedMsg"
                        onClick={() => {
                          setActiveCls("");
                        }}
                      />
                      <div className="text-truncate profile">
                        <figure>
                          {chatHeaderDetails.online == true ? (
                            <span class="user-online"></span>
                          ) : (
                            ""
                          )}
                          <img
                            src={
                              chatHeaderDetails?.profilePic
                                ? `${BASEURL}/${chatHeaderDetails?.profilePic}`
                                : "/assets/img/userdummy.png"
                            }
                            alt=""
                          />
                        </figure>
                        <div className="users_dataInfo">
                          <span className="user_names">
                            {/* Graphic Design/Logo Design */}
                            {chatHeaderDetails?.category}
                          </span>
                          <div class="d-flex align-items-center chatdesc user_chat_box">
                            <div class="small text-nowrap msg-time user_name_track">
                              <p class=" mb-0 mr-auto">
                                {chatHeaderDetails?.username}
                              </p>

                              <div class="d-flex align-items-center gap-2">
                                {chatHeaderDetails?.exprience_type ==
                                "Common" ? (
                                  <>
                                    {" "}
                                    <Common />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["COMMAN"]
                                    }
                                  </>
                                ) : chatHeaderDetails?.exprience_type ==
                                  "Rare" ? (
                                  <>
                                    <Rare />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["RARE"]
                                    }
                                  </>
                                ) : chatHeaderDetails?.exprience_type ==
                                  "Epic" ? (
                                  <>
                                    <Epic />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["EPIC"]
                                    }
                                  </>
                                ) : chatHeaderDetails?.exprience_type ==
                                  "Legendary" ? (
                                  <>
                                    {" "}
                                    <Legendary />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["LEGENDARY"]
                                    }
                                  </>
                                ) : (
                                  ""
                                )}
                              </div>
                            </div>
                            <div class="small text-nowrap msg-time user_name_track ">
                              <p class=" mb-0 mr-auto">
                                {
                                  MILESTONE_FORM[selected_languageCode][
                                    "JOB_ID"
                                  ]
                                }{" "}
                                : {chatHeaderDetails?.job_no}
                              </p>
                            </div>
                           
                            <span>{typing ? "typing" : ""}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  
                  </div>
                </div>
              </div>
              <div className="col-md-2">
                <div className="chatHeader_right_box">
                  {(!chatHeaderDetails?.blocker_user ||
                    !chatHeaderDetails?.blocker_user?.includes(userId)) &&
                    (!chatHeaderDetails?.block_user ||
                      !chatHeaderDetails?.block_user?.includes(userId)) && (
                      <div className="videoCall_box">
                        <div
                          className="video_call_box"
                          onClick={(e) => {
                            let join_room = v4();
                            setRoomId(join_room);
                            check_processCall();
                           
                          }}
                        >
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <g clip-path="url(#clip0_1151_14155)">
                              <path
                                d="M1.64981 4.5957H15.1811C16.393 4.5957 17.3685 5.54257 17.3685 6.71875V17.2815C17.3685 18.4577 16.393 19.4046 15.1811 19.4046H1.64981C0.43798 19.4046 -0.537598 18.4577 -0.537598 17.2815V6.71875C-0.537598 5.54257 0.43798 4.5957 1.64981 4.5957Z"
                                fill="#1E1E1E"
                              />
                              <path
                                d="M23.6098 6.16172C23.4614 6.16716 23.3164 6.21844 23.1877 6.311L18.8794 9.42371V14.5764L23.1877 17.6891C23.3245 17.7878 23.4797 17.8398 23.6377 17.8397C23.7956 17.8396 23.9507 17.7875 24.0875 17.6886C24.2243 17.5898 24.3379 17.4476 24.417 17.2764C24.496 17.1053 24.5377 16.911 24.5378 16.7133V7.2868C24.5376 7.136 24.5133 6.98682 24.4662 6.84801C24.4191 6.7092 24.3503 6.58362 24.2638 6.47871C24.1772 6.3738 24.0748 6.2917 23.9625 6.23725C23.8501 6.1828 23.7302 6.15712 23.6098 6.16172Z"
                                fill="#1E1E1E"
                              />
                            </g>
                          </svg>
                        </div>
                      </div>
                    )}

                  <div className="chatDropDown_box">
                    <button
                      className="action-filter dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                      style={{ color: "black" }}
                    >
                      <i className="fas fa-ellipsis-v" />
                    </button>
                    <ul className="dropdown-menu">
                      <li
                        onClick={() => {
                          const actionType =
                            chatHeaderDetails?.blocker_user?.includes(user?._id)
                              ? "unblock"
                              : "block";
                          if (!chatHeaderDetails?._id) {
                            return toast.error(
                              "Currently, this person is not in your friend list. please send a message to start a conversation"
                            );
                          }
                          setModalShow({
                            block_user_id: chatHeaderDetails?.receiver_id,
                            id: chatHeaderDetails?._id,
                            type: actionType,
                          });
                        }}
                      >
                        <a className="dropdown-item" href="#">
                          {chatHeaderDetails?.blocker_user?.includes(user?._id)
                            ? COMMON_MODAL[selected_languageCode][
                                "unBLOCK_USER_lable"
                              ]
                            : COMMON_MODAL[selected_languageCode][
                                "BLOCK_USER_lable"
                              ]}
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {modalShow && (
        <CommanModal
          className="popup-wrapper form_modalMax"
          type={modalShow?.type}
          show={modalShow}

          apiType="POST"
          api={apis.BLOCK_USER}
          data={{
            ...modalShow,
          }}
          request={request_block}
          
          loading={loading_block}
          onHide={() => setModalShow(false)}
        />
      )}
    </>
  );
};

export default ChatHeader;