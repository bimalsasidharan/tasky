import { BASEURL } from "@/apiEndpoints/apis";
import React, { useEffect, useMemo, useRef, useState } from "react";
import ChatMediaDisplay from "./ChatMediaDisplay";
import { useDispatch, useSelector } from "react-redux";
import { formatDateWithTime, formatTimeAgo, renderCallMessage } from "@/utils/helper";
import { AuthActions } from "@/lib/slice/auth";
import NoRecordFound from "../NoRecordFound";

const Messages = ({
  messages,
  setPage,
  setMessages,
  selected_languageCode,
  socket,
  chatHeaderDetails,
  msg_div_ref,
}) => {
  const [loading, setLoading] = useState(false);

  const handleScroll = () => {
    if (
      msg_div_ref?.current?.scrollHeight - 300 <
      msg_div_ref?.current?.scrollTop + msg_div_ref?.current?.clientHeight
    ) {
      setLoading(true);
    }
  };

  function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        func(...args);
      }, delay);
    };
  }

  useEffect(() => {
    const debouncedScroll = debounce(handleScroll, 500);
    window.addEventListener("scroll", debouncedScroll);

    return () => {
      window.removeEventListener("scroll", debouncedScroll);
    };
  }, [loading]);

  const deleteMessageHandler = (data) => {
    const filteredMessages = messages.filter(
      (it) => it?.delete_key !== data?.delete_key
    );
    setMessages(filteredMessages);

    socket.emit("delete-msg", {
      userid: chatHeaderDetails.receiver_id,
      ...data,
    });
  };

  useEffect(() => {
    // Scroll to the bottom when messages change
    if (msg_div_ref.current) {
      msg_div_ref.current.scrollTop = msg_div_ref.current.scrollHeight;
    }
  }, [messages]);

  // Initial scroll to the bottom when component mounts
  useEffect(() => {
    if (msg_div_ref.current) {
      msg_div_ref.current.scrollTop = msg_div_ref.current.scrollHeight;
    }
  }, []);

  console.log(messages,"messagesmessages")

  return (
    <>
      <div ref={msg_div_ref} className="dashChatChattingInner" id="chatInner">
        {messages?.length ? (
          messages?.map((it) => {
            return (
              <div className={`message ${it.is_me ? "message-right" : ""}`}>
                <div className="message-body">
                  <div className="message-row">
                    <div
                      className={`d-flex align-items-center ${
                        it.is_me ? "justify-content-end" : ""
                      }`}
                    >
                      <div className="message-content-block">
                        {!it.is_me ? (
                          <>
                            <p className="chatUserName">{it?.receiverdata?.fullName}</p>
                          <figure>
                            <img
                              src={
                                it?.receiverdata?.profilePic
                                  ? `${BASEURL}/${it?.receiverdata?.profilePic}`
                                  : "/assets/img/userdummy.png"
                              }
                              alt=""
                            />
                          </figure>
                          </>
                        ) : (
                          ""
                        )}
                        <div className="message-content">
                          <div className="btn-meeting">
                            {it.is_me ? (
                              <>
                                <button
                                  className="action-filter dropdown-toggle"
                                  type="button"
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                >
                                  <i className="fas fa-ellipsis-v" />
                                </button>
                                <ul className="dropdown-menu">
                                  <li>
                                    <a
                                      className="dropdown-item"
                                      href="#"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        deleteMessageHandler({
                                          delete_key: it.delete_key,
                                        });
                                      }}
                                    >
                                      Delete
                                    </a>
                                  </li>
                                </ul>
                              </>
                            ) : (
                              ""
                            )}
                          </div>
                          <div>
                            {/* Got it. And what's your take on incorporating
                          animations? I've seen them on many sites lately. */}

                            {/* {it.message ? it.message : ""} */}
                          {it.message_type === "call"
                        ? renderCallMessage(it)   // special rendering for calls
                        : it.message}
                          </div>
                          <div className="jobDetailsOff_pdf">
                            {it.media?.length ? (
                              <ChatMediaDisplay
                                data={it.media}
                                removeBtn={false}
                              />
                            ) : null}
                          </div>
                        </div>
                        <div className="mt-1 text-left">
                          <small className="opacity-65">
                            {/* <span>10:45 AM</span> */}
                            {/* {formatTimeAgo(
                              it?.createdAt,
                              selected_languageCode
                            )} */}
                            {formatDateWithTime(
                              it?.createdAt,
                              selected_languageCode
                            )}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <NoRecordFound />
        )}
     
      </div>
    </>
  );
};

export default Messages;
