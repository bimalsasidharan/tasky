"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import LeftMenu from "./LeftMenu";
import ChatHeader from "./ChatHeader";
import Messages from "./Messages";
import SendMessage from "./SendMessage";
import BannerSection from "../BannerSection";
import { MY_PROFILE_CONTENT, SERVICES_CONTENT } from "@/utils/constant";
import { useDispatch, useSelector } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation"; 
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import {
  deleteMessageHandler,
  handleMessageTyping,
  receiveMessageHandler,
} from "@/utils/socketHandlers";
import VideoCall from "./video_call/VideoCall";
import { AuthActions } from "@/lib/slice/auth";

const Chat = ({ data }) => {

  console.log(data,"check data data here")
  const [friendList, setFriendList] = useState(data);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const dispatch = useDispatch();
  const [activecls, setActiveCls] = useState("");
  const { user, socket } = useSelector((state) => state.auth);
  const [userId, setUserid] = useState(
    user?.sub_service_provider_parent_id
      ? user?.sub_service_provider_parent_id
      : user?._id
  );
  const [arrival_msg, setArrival_msg] = useState();
  const { request, response, loading, clear } = useRequest();
  const queryparam = useSearchParams();
  const chatFooter = useRef();
  const msg_div_ref = useRef();

  const {
    request: requestGetjobdata,
    response: responseGetjobdata,
    loading: loadingGetjobdata,
  } = useRequest();

  const router = useRouter();
  const [chatHeaderDetails, setChatHeaderDetails] = useState(null);
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(1);
  const currentFriendconversationId = useRef();
  const customerId = useRef();
  const providerId = useRef();
  const [typing, setTyping] = useState(false);

  const get_messages = (
    page,
    limit,
    friendConversationID,
    chatHeaderDetails
  ) => {
    setPage(page);

    setChatHeaderDetails(chatHeaderDetails);

    data.forEach((it) => {
      if (it?._id === friendConversationID && it.unseen_msg_count) {
        it.unseen_msg_count.count_unseen_message = 0;
      }
    });

    if (window.innerWidth <= 1200) {
      setActiveCls("active");
    }

    request(
      "GET",
      `${apis.GET_MESSAGES}?page=${page}&limit=${limit}&friendConversationID=${friendConversationID}`
    );
  };

  useEffect(() => {
    if (data) {
      setFriendList(data);
    }
  }, [data]);

  useEffect(() => {
    if (user && !userId) {
     
      setUserid(
        user?.sub_service_provider_parent_id
          ? user?.sub_service_provider_parent_id
          : user?._id
      );
    }
  }, [user]);


  useEffect(() => {
    if (data?.length) {
      dispatch(AuthActions.resetUnseenMessageCount(0));
      currentFriendconversationId.current = data?.[0]._id;
      let chatHeaderDetails = {
        username: data?.[0]?.friend?.fullName,
        category:
          data?.[0]?.jobs?.category?.Name +
          "/" +
          data?.[0]?.jobs?.subcategory?.Name,
        job_id: data?.[0]?.jobs?._id,
        job_no: data?.[0]?.jobs?.job_id,
        profilePic: data?.[0]?.friend?.profilePic,
        receiver_id: data?.[0]?.friend?._id,
        customer_id: data?.[0]?.customer_id,
        provider_id: data?.[0]?.provider_id,
        online: data?.[0]?.friend?.is_online,
        exprience_type: data?.[0]?.friend?.exprience_type,
        _id: data?.[0]?._id,
        block_user: data?.[0]?.block_user || [],
        blocker_user: data?.[0]?.blocker_user || [],
      };

      get_messages("", "", data?.[0]?._id, chatHeaderDetails);
    }
  }, []);

  useEffect(() => {
    if (response?.status) {
      setMessages(response.data);

      if (response?.check_receiver_online) {
        setChatHeaderDetails((pre) => ({
          ...pre,
          online: response?.check_receiver_online?.is_online,
        }));
      }

      if (queryparam.get("provider_id") && queryparam.get("job_id")) {
        let obj = {
          ...chatHeaderDetails,
          _id: response.friendConversationID,
        };
        setChatHeaderDetails(obj);
      }
      clear();
    }
  }, [response]);

  useEffect(() => {
    if (queryparam.get("provider_id") && queryparam.get("job_id") && user) {
     
      requestGetjobdata(
        "GET",
        `${apis.GET_SINGLE_JOB_FOR_CHAT}?id=${queryparam.get(
          "job_id"
        )}&provider_id=${queryparam.get("provider_id")}&sender_id=${user?._id}`
      );
    }
  }, [queryparam.get("provider_id"), queryparam.get("job_id"), user]);

  useEffect(() => {
    if (responseGetjobdata) {
      if (responseGetjobdata.status === true) {
        let jobpostdata = responseGetjobdata.data;
        customerId.current = jobpostdata?.user?._id;
        providerId.current = jobpostdata?.bid_submitted_users?._id;
        setChatHeaderDetails({
          username:
            jobpostdata?.bid_submitted_users?._id == user?._id
              ? jobpostdata?.user?.fullName
              : jobpostdata?.bid_submitted_users?.fullName,
          category:
            jobpostdata.category.content?.name +
            "/" +
            jobpostdata.subcategory.content?.name,
          job_id: jobpostdata._id,
          job_no: jobpostdata?.job_id,
          profilePic:
            jobpostdata?.bid_submitted_users?._id == user?._id
              ? jobpostdata?.user?.profilePic
              : jobpostdata?.bid_submitted_users?.profilePic,
          provider_id: jobpostdata.bid_submitted_users._id,
          receiver_id: responseGetjobdata?.receiver_id,
          customer_id: jobpostdata.user._id,
          exprience_type:
            jobpostdata?.bid_submitted_users?._id == user?._id
              ? jobpostdata?.user?.exprience_type
              : jobpostdata?.bid_submitted_users?.exprience_type,
        });

        request(
          "GET",
          `${apis.GET_MESSAGES}?page=${page}&limit=10&customer_id=${customerId.current}&provider_id=${providerId.current}&job_id=${jobpostdata?._id}&receiver_id=${responseGetjobdata?.receiver_id}`
        );
      }
    }
  }, [responseGetjobdata]);

  useEffect(() => {
    if (arrival_msg) {
      if (arrival_msg.type === "send") {
        if (!messages.some((it) => it._id === arrival_msg._id)) {
          setMessages((prev) => [...prev, arrival_msg]);
        }
      } else if (arrival_msg.type === "delete") {
        setMessages((prev) =>
          prev.filter((it) => it.delete_key !== arrival_msg?.delete_key)
        );
      }
    }
  }, [arrival_msg]);

  useEffect(() => {
    if (socket) {
      const handleMsgReceive = (msg_data) => {

        console.log(msg_data,"msg_datareciverhandler")
        receiveMessageHandler(
          msg_data,
          setFriendList,
          setArrival_msg,
          providerId,
          customerId,
          currentFriendconversationId,
          data,
          socket,
          dispatch,
          user
        );
      };

      const handleDeleteMsgReceive = (data) => {
        deleteMessageHandler(
          data,
          setArrival_msg,
          providerId,
          customerId,
          currentFriendconversationId
        );
      };

      // const handleCallEnd = (data) => {
      //   console.log(data, "video-call-end-other-side");
      //   // if (data?.key == "redirect") {
      //   //   router.push("/mychat");
      //   // } else {
      //   //   router.push("/mychat");
      //   //   setCallSenderData(null);
      //   //   setModalShow(false);
      //   // }
      // };


      socket.on("msg-receive", handleMsgReceive);
      socket.on("delete-msg-receive", handleDeleteMsgReceive);
      // socket.on("video-call-end-other-side", handleCallEnd);
      socket.on("online-users", (msgdata) => {
       
        let filtdata = data?.map((it) => {
          if (it.friend._id == msgdata.online_user) {
            it.friend.is_online = true;
          }
          return it;
        });
        if (
          currentFriendconversationId.current == msgdata?.friendConversationID
        ) {
          return setChatHeaderDetails((pre) => ({ ...pre, online: true }));
        } else if (
          providerId.current == msgdata.provider_id &&
          customerId.current == msgdata.customer_id
        ) {
          return setChatHeaderDetails((pre) => ({ ...pre, online: true }));
        }
        setFriendList(filtdata);
      });

      socket.on("ofline-users", (msgdata) => {
       
        let filtdata = data?.map((it) => {
          if (it.friend._id == msgdata.ofline_user) {
            it.friend.is_online = false;
          }
          return it;
        });
        if (
          currentFriendconversationId.current == msgdata?.friendConversationID
        ) {
          return setChatHeaderDetails((pre) => ({ ...pre, online: false }));
        } else if (
          providerId.current == msgdata.provider_id &&
          customerId.current == msgdata.customer_id
        ) {
          return setChatHeaderDetails((pre) => ({ ...pre, online: false }));
        }
        setFriendList(filtdata);
      });

      socket.on("msg-typing-receive", (data) => {
        handleMessageTyping(
          data,
          providerId,
          customerId,
          currentFriendconversationId,
          setTyping
        );
      });

      socket.on("block-user-receive", (data) => {
        setChatHeaderDetails((pre) => ({
          ...pre,
          block_user: data.block_user,
          blocker_user: data.blocker_user,
        }));
      });

      const handleCallEnd = (data) => {
        console.log(data, "video-call-end-other-side");
        if (data?.key == "redirect") {
          router.push("/mychat");
        } else {
          router.push("/mychat");
          // setCallSenderData(null);
          // setModalShow(false);
        }
      };

      socket.on("chat-message-updated", (updatedMsg) => {
        const withIsMe = {
          ...updatedMsg,
          is_me: updatedMsg?.sender === user?._id, 
        };
      
        setMessages((prevMessages) =>
          prevMessages?.map((msg) =>
            msg?._id === withIsMe?._id ? { ...msg, ...withIsMe } : msg
          )
        );
    
        // setMessages((prevMessages) =>
        // prevMessages.map((msg) =>
        //   msg._id === updatedMsg._id && msg.is_me === true
        //     ? {
        //         ...msg,
        //         callStatus: updatedMsg.callStatus, // ✅ update only callStatus
        //         // duration: updatedMsg.duration,     // optional if duration is updated
        //       }
        //     : msg
        // )
      // );
      });

      // socket.on("video-call-end-other-side", handleCallEnd);

      return () => {
        socket.off("msg-receive", handleMsgReceive);
        socket.off("delete-msg-receive", handleDeleteMsgReceive);
        socket.off("online-users", (data) => {
        });
        socket.off("msg-typing-receive", () => handleMessageTyping);
        // socket.off("video-call-end-other-side", handleCallEnd);
        socket.off("chat-message-updated");
      };
    }
  }, [socket]);

  const handleTyping = () => {
    if (!typing) {
      socket.emit("msg-typing", {
        userid: chatHeaderDetails?.receiver_id,
        friendConversationID: currentFriendconversationId.current,
        provider_id: providerId.current,
        customer_id: customerId.current,
      });
    }
  };


console.log(messages,"messagesmessages")
  return (
    <>
      <BannerSection
        heading={SERVICES_CONTENT[selected_languageCode]?.MY_CHAT}
        page={SERVICES_CONTENT[selected_languageCode]?.MY_CHAT}
        home={
          user?.role == "customer"
            ? MY_PROFILE_CONTENT[selected_languageCode]?.HOME
            : MY_PROFILE_CONTENT[selected_languageCode]?.DASHBOARD
        }
      />
      <section className="chat-section">
        <div className="container">
          <div className="dashCard messageCard">
            <div className="dashChatInner " id="dashChatInner">
              {!queryparam.get("provider_id") || !queryparam.get("job_id") ? (
                <LeftMenu
                  data={friendList}
                  get_messages={get_messages}
                  currentFriendconversationId={currentFriendconversationId}
                  selected_languageCode={selected_languageCode}
                />
              ) : null}

              <div className={`dashChatChatting ${activecls}`}>
                {chatHeaderDetails && (
                  <ChatHeader
                    setActiveCls={setActiveCls}
                    typing={typing}
                    chatHeaderDetails={chatHeaderDetails}
                    socket={socket}
                    currentFriendconversationId={currentFriendconversationId}
                    selected_languageCode={selected_languageCode}
                    setChatHeaderDetails={setChatHeaderDetails}
                    userId={userId}
                    setFriendList={setFriendList}
                    friendList={data}
                    setMessages={setMessages}
                    messages={messages}
                  />
                )}

                <Messages
                  socket={socket}
                  messages={messages}
                  setMessages={setMessages}
                  selected_languageCode={selected_languageCode}
                  chatHeaderDetails={chatHeaderDetails}
                  typing={typing}
                  msg_div_ref={msg_div_ref}
                />
                {chatHeaderDetails &&
                  (!chatHeaderDetails?.blocker_user ||
                    !chatHeaderDetails?.blocker_user?.includes(userId)) &&
                  (!chatHeaderDetails?.block_user ||
                    !chatHeaderDetails?.block_user?.includes(userId)) && (
                    <div
                      className="chat-footer"
                      id="chatFooter"
                      ref={chatFooter}
                    >
                      <SendMessage
                        setFriendList={setFriendList}
                        friendList={data}
                        setMessages={setMessages}
                        user={user}
                        chatHeaderDetails={chatHeaderDetails}
                        currentFriendconversationId={
                          currentFriendconversationId
                        }
                        messages={messages}
                        handleTyping={handleTyping}
                        selected_languageCode={selected_languageCode}
                        chatFooter={chatFooter}
                        chatInner={msg_div_ref}
                      />
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Chat;
