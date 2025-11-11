import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import JobMediaDisplay from "../jobpost/JobMediaDisplay";
import { useSelector } from "react-redux";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import ChatMediaDisplay from "./ChatMediaDisplay";
import moment from "moment";
import { CUSTOMER_PROFILE_CONTENT } from "@/utils/constant";

const SendMessage = ({
  setMessages,
  user,
  chatHeaderDetails,
  messages,
  handleTyping,
  friendList,
  setFriendList,
  currentFriendconversationId,
  selected_languageCode,
  chatFooter,
}) => {
  const { register, setValue, handleSubmit, getValues } = useForm();
  const [invalidFileTypeError, setinvalidFileTypeError] = useState("");

  const [previousFiles, setPreviousFile] = useState([]);
  const { socket } = useSelector((state) => state.auth);
  const [msg_value, setmsgValue] = useState("");
  const { request, response } = useRequest();
  let chatInner = document.getElementById("chatInner");

  const [removeFiles, setremoveFiles] = useState([]);

  const [uploadFile, setuploadFile] = useState([]);

  const sendMsg = () => {
    const data = getValues();
    if (!invalidFileTypeError) {
      let media = previousFiles.map((it) => {
        return { name: it.name, downloadLink: "" };
      });
      let delete_key = Date.now().toString();
  

      const formdata = new FormData();
      formdata.append("message", data.text);
      formdata.append("job_id", chatHeaderDetails.job_id);
      formdata.append("customer_id", chatHeaderDetails.customer_id);
      formdata.append("receiver", chatHeaderDetails.receiver_id);
      formdata.append("provider_id", chatHeaderDetails.provider_id);
      formdata.append("delete_key", delete_key);
      setValue("text", "");

      previousFiles.map((it) => {
        formdata.append("media", it);
      });
      setuploadFile([]);
      setPreviousFile([]);
      chatInner.style.height = "calc(100% - 140px)";
      request("POST", apis.CREATE_MESSAGE, formdata);
    }
  };

  const removeFile = (fileToRemove) => {
    let { media, alluploadfiles } = getValues();

    const filteredFiles = uploadFile.filter(
      (file) => file.name !== fileToRemove
    );
    const filterfile = previousFiles.filter(
      (file) => file.name !== fileToRemove
    );
    setPreviousFile(filterfile);
    setuploadFile(filteredFiles);
    const newObj = {};
    Object.values(media)?.filter((it) => {
      let count = 0;
      if (it.name != fileToRemove) {
        count += 1;
        newObj[count] = it;
      }
    });
    // fileRef.current.value = newObj;
    setValue("media", newObj);
  };

  useMemo(() => {
    if (response) {
      if (response.status) {
        let res_data = response.data;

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

        // console.log({
        //   userid: res_data.receiver,
        //   ...res_data,
        //   msg_data: messages,
        // },"check the socket payload here")
        socket.emit("send-msg", {
          userid: res_data.receiver,
          ...res_data,
          msg_data: messages,
        });
      }
    }
  }, [response]);

  useEffect(() => {
    setValue("text", "");
    setuploadFile([]);
    setPreviousFile([]);
  }, [chatHeaderDetails]);


  return (
    <>
      <div className="container-xxl">
        <div className="form-row align-items-center">
          <div className="col">
            <div className="input-gr oup position-relative">
              <textarea
                id="chat-id-1-input"
                className="form-control"
                placeholder={
                  CUSTOMER_PROFILE_CONTENT[selected_languageCode]?.WRITE_HERE
                }
                rows={1}
                data-autosize="true"
                defaultValue={""}
                {...register("text", {
                  onChange: (e) => {
                    setValue("text", e.target.value);
                  },
                })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (getValues("text")) {
                      sendMsg();
                    }
                  }
                }}
              />

              <input
                type="file"
                {...register("media", {
                  onChange: (e) => {
                    const files = Array.from(e.target.files);
                    const allowedExtensions =
                      /(\.jpg|\.jpeg|\.png|\.pdf|\.doc|\.docx|\.xls|\.xlsx)$/i;
                    let invalidFiles = [];
                    const validfilename = [];
                    let lastfiles = [];
                    files.forEach((file) => {
                      if (!allowedExtensions.exec(file.name)) {
                        invalidFiles.push(file.name);
                      } else {
                        if (uploadFile?.find((it) => it == file.name)) {
                          return;
                        } else {
                          lastfiles.push(file);
                          validfilename.push({
                            name: file.name,
                            downloadLink: "",
                          });
                        }
                    
                      }
                    });

                    if (invalidFiles.length > 0) {
                      setinvalidFileTypeError(
                        `Unsupported file types! Please upload files with extensions .jpg, .jpeg, .png, .pdf, .doc, .docx, .xls, .xlsx.\nInvalid files: ${invalidFiles.join(
                          ", "
                        )}`
                      );

                    } else {
                      setinvalidFileTypeError("");

                      setuploadFile((pre) => [...pre, ...validfilename]);
                      const { media } = getValues();

                      setPreviousFile((pre) => [...pre, ...lastfiles]);

                    

                      if (chatFooter.current.clientHeight >= 240) {
                        chatInner.style.height = "calc(100% - 360px)";
                      } else if (chatFooter.current.clientHeight >= 173) {
                        chatInner.style.height = "calc(100% - 300px)";
                      } else if (chatFooter.current.clientHeight == 85) {
                        chatInner.style.height = "calc(100% - 250px)";
                      }
                    }
                  },
                })}
                hidden
                accept=".jpg, .doc, .docx, .jpeg, .png, .pdf, .xls, .xlsx"
                multiple
                id="attacment"
              />
              <button type="button" className="file_share_btn">
                <label htmlFor="attacment">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M14.2929 11.7076C14.6834 12.0981 15.3166 12.0981 15.7071 11.7076L17.7071 9.70756C19.7545 7.66018 19.7545 4.34072 17.7071 2.29335C15.6597 0.245969 12.3402 0.245967 10.2929 2.29335L8.29286 4.29335C7.90234 4.68387 7.90234 5.31704 8.29286 5.70756C8.68339 6.09808 9.31655 6.09808 9.70708 5.70756L11.7071 3.70756C12.9734 2.44123 15.0265 2.44123 16.2929 3.70756C17.5592 4.97389 17.5592 7.02701 16.2929 8.29334L14.2929 10.2933C13.9023 10.6839 13.9023 11.317 14.2929 11.7076Z"
                      fill="#1E1E1E"
                    />
                    <path
                      d="M2.29286 17.7076C4.34024 19.755 7.65969 19.755 9.70707 17.7076L11.7071 15.7076C12.0976 15.3171 12.0976 14.6839 11.7071 14.2934C11.3165 13.9029 10.6834 13.9029 10.2929 14.2934L8.29285 16.2934C7.02653 17.5597 4.9734 17.5597 3.70707 16.2934C2.44074 15.0271 2.44074 12.9739 3.70707 11.7076L5.70707 9.70759C6.0976 9.31707 6.0976 8.6839 5.70707 8.29338C5.31655 7.90286 4.68338 7.90286 4.29286 8.29338L2.29286 10.2934C0.245479 12.3408 0.245481 15.6602 2.29286 17.7076Z"
                      fill="#1E1E1E"
                    />
                    <path
                      d="M7.70708 13.7076C7.31655 14.0981 6.68339 14.0981 6.29286 13.7076C5.90234 13.317 5.90234 12.6839 6.29286 12.2933L12.2929 6.29335C12.6834 5.90282 13.3166 5.90282 13.7071 6.29335C14.0976 6.68387 14.0976 7.31704 13.7071 7.70756L7.70708 13.7076Z"
                      fill="#1E1E1E"
                    />
                  </svg>
                </label>
              </button>
              <button type="button" onClick={sendMsg} className="btn-send-msg">
                <svg
                  width={19}
                  height={22}
                  viewBox="0 0 19 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18.7516 10.9885C18.7523 11.2558 18.6815 11.5183 18.5467 11.7491C18.4119 11.9798 18.2179 12.1704 17.9847 12.301L2.24315 21.3019C2.01698 21.4302 1.76158 21.498 1.50159 21.4988C1.26182 21.4983 1.02566 21.4404 0.812907 21.3298C0.600155 21.2192 0.417009 21.0593 0.278821 20.8633C0.140633 20.6674 0.0514302 20.4412 0.0186894 20.2036C-0.0140514 19.9661 0.0106243 19.7242 0.0906477 19.4982L2.65471 12.0029C2.67998 11.9287 2.72783 11.8643 2.79156 11.8188C2.85528 11.7732 2.93168 11.7487 3.01002 11.7488H9.75159C9.8544 11.749 9.95616 11.7281 10.0506 11.6874C10.1449 11.6466 10.23 11.5869 10.3003 11.5119C10.3706 11.4369 10.4248 11.3482 10.4594 11.2514C10.494 11.1546 10.5084 11.0517 10.5016 10.9491C10.4846 10.7563 10.3953 10.577 10.2517 10.4471C10.1082 10.3172 9.9208 10.2464 9.72721 10.2488H3.01659C2.93836 10.249 2.86205 10.2246 2.79833 10.1792C2.73462 10.1338 2.6867 10.0697 2.66127 9.99569L0.0887727 2.49569C-0.0114063 2.2083 -0.0217931 1.89724 0.0589919 1.6038C0.139777 1.31037 0.307911 1.04845 0.541067 0.852834C0.774224 0.657215 1.06137 0.537148 1.36438 0.508578C1.66738 0.480008 1.97191 0.544286 2.23752 0.692877L17.9875 9.68257C18.2192 9.813 18.412 10.0027 18.5463 10.2321C18.6805 10.4616 18.7514 10.7226 18.7516 10.9885Z"
                    fill="currentcolor"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <span className="error_message">
          {invalidFileTypeError && invalidFileTypeError}
        </span>

        {uploadFile?.length ? (
          <div className="jobDetailsOff_pdf upload_data_bx">
            <ChatMediaDisplay
              data={uploadFile}
              removeBtn={true}
              removeFile={removeFile}
            />
          </div>
        ) : null}
      </div>
    </>
  );
};

export default SendMessage;
