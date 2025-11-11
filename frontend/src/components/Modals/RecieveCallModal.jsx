import React, { useEffect } from "react";
import { Spinner } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { COMMON_MODAL, SUBSCRIPTION_PLAN } from "@/utils/constant";
import { BASEURL } from "@/apiEndpoints/apis";
import { v4 } from "uuid";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";

const RecieveCallModal = (props) => {

  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { socket, user } = useSelector((state) => state.auth);
  const router = useRouter();
  const { request, response } = useRequest();

  const accept_video_call_request = (join_room) => {
    socket.emit("video-call-offer-accept", {
      userid: `${props?.callSenderData?.call_info?.call_receivers}`,
      join_room,
      callLink: `${props?.callSenderData?.call_info?.callLink}`,
      call_id: `${props?.callSenderData?.call_info?._id}`,
      status: "in-progress",
    });
  };

  const reject_video_call_request = (join_room) => {
    socket.emit("video-call-offer-reject", {
      callLink: `${process.env.NEXT_PUBLIC_FRONTEND_URL}/mychat/${join_room}`,
      call_id: `${props?.callSenderData?.call_info?._id}`,
    });
  };
  const callEnd = (join_room, auto = null) => {
    socket?.emit("video-call-end", {
      room_id: join_room,
      call_ended_user: user?._id,
      call_end_both_side:
        props?.callSenderData?.call_info?.call_receivers?.length >= 1
          ? true
          : false,
      auto
  
    });

    router.push("/mychat");
  };


  useEffect(() => {
    let timer;
    
    // Only start timer if the call is pending
    if (props?.callSenderData?.call_info?.call_receivers?.length >= 1) {
      timer = setTimeout(() => {
        callEnd(props?.callSenderData?.call_info?.room_id, "missed");
        props?.onHide?.();
      }, 60000);
    }
  
    return () => clearTimeout(timer);
  }, [props?.callSenderData?.call_info?.status]);
  
  return (
    <>
      <div className="deleteAccount-block">
        <figure className="delete-icon">
         
        </figure>
        <div className="post_detailsBox">
          <audio src="/assets/img/thomas_friends_esp.mp3" autoPlay></audio>
          <h3 className="modal-subTitle">
            {props.type == "recieve_call" ? "You have a Call" : ""}
          </h3>
          <div className="text-truncate profile">
            <figure>
              <img
                src={
                  props?.callSenderData?.call_sender_data?.profilePic
                    ? `${props?.callSenderData?.call_sender_data?.profilePic}`
                    : "/assets/img/userdummy.png"
                }
                alt=""
              />
            </figure>
            <div className="users_dataInfo">
              <span className="user_names">
                {/* Graphic Design/Logo Design */}
                {props?.callSenderData?.job_details?.category}
              </span>
              <div class="d-flex align-items-center chatdesc user_chat_box">
                <div class="small text-nowrap msg-time user_name_track">
                  <p class=" mb-0 mr-auto">
                    {props?.callSenderData?.call_sender_data?.fullName}
                  </p>

               
                </div>

                <div class="small text-nowrap msg-time user_name_track ">
                  <p class=" mb-0 mr-auto">
                    Job Id : {props?.callSenderData?.job_details?.job_no}
                    {/* #985623 */}
                  </p>
                </div>
              </div>
            </div>
          </div>

        
        </div>

        <div className="modal-buttonBox">
          <a
            onClick={(e) => {
             
              router.push(
                `/mychat/${props?.callSenderData?.call_info?.room_id}`
              );
              accept_video_call_request(
                props?.callSenderData?.call_info?.room_id
              );

              props?.onHide();
            }}
            style={{ backgroundColor: "#3eb103" }}
            className="video_callEnd"
          >
            <svg
              width={21}
              height={21}
              viewBox="0 0 21 21"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M18.0764 0.0534383C14.9732 0.382926 11.9909 1.43891 9.37193 3.1357V3.1357C6.94629 4.67716 4.88945 6.73378 3.34821 9.15964V9.15964C1.6574 11.7669 0.601628 14.7344 0.265731 17.8237V17.8237C0.260175 17.8868 0.257611 17.9498 0.257825 18.0126V18.0126C0.262312 19.1216 1.16509 20.0171 2.27385 20.0126V20.0126H5.28582C6.30505 20.0378 7.18154 19.2953 7.32385 18.2857V18.2857C7.4512 17.3218 7.68667 16.3752 8.02663 15.4643V15.4643C8.30248 14.7308 8.1262 13.9037 7.57492 13.3462V13.3462L6.29992 12.0712C7.72898 9.5575 9.80996 7.4763 12.3236 6.04724V6.04724L13.5986 7.32224C14.1561 7.87331 14.9833 8.05002 15.717 7.77395V7.77395C16.6281 7.43421 17.5745 7.19831 18.5384 7.07139V7.07139C19.5365 6.93015 20.2751 6.07139 20.2653 5.06348V5.06348V2.0513C20.2653 1.99169 20.2625 1.93207 20.257 1.87246V1.87246C20.163 0.829507 19.2871 0.045105 18.2595 0.045105V0.045105C18.1991 0.045105 18.1377 0.0478828 18.0764 0.0534383"
                fill="white"
              />
            </svg>
          </a>

          <a
            onClick={(e) => {
              // let join_room = "suraj";
              // reject_video_call_request(join_room);
              if (
                props?.callSenderData?.call_info?.call_receivers?.length >= 1
              ) {
                callEnd(props?.callSenderData?.call_info?.room_id);
              }
              props?.onHide();
            }}
            className="video_callEnd"
          >
            <svg
              width={21}
              height={21}
              viewBox="0 0 21 21"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M18.0764 0.0534383C14.9732 0.382926 11.9909 1.43891 9.37193 3.1357V3.1357C6.94629 4.67716 4.88945 6.73378 3.34821 9.15964V9.15964C1.6574 11.7669 0.601628 14.7344 0.265731 17.8237V17.8237C0.260175 17.8868 0.257611 17.9498 0.257825 18.0126V18.0126C0.262312 19.1216 1.16509 20.0171 2.27385 20.0126V20.0126H5.28582C6.30505 20.0378 7.18154 19.2953 7.32385 18.2857V18.2857C7.4512 17.3218 7.68667 16.3752 8.02663 15.4643V15.4643C8.30248 14.7308 8.1262 13.9037 7.57492 13.3462V13.3462L6.29992 12.0712C7.72898 9.5575 9.80996 7.4763 12.3236 6.04724V6.04724L13.5986 7.32224C14.1561 7.87331 14.9833 8.05002 15.717 7.77395V7.77395C16.6281 7.43421 17.5745 7.19831 18.5384 7.07139V7.07139C19.5365 6.93015 20.2751 6.07139 20.2653 5.06348V5.06348V2.0513C20.2653 1.99169 20.2625 1.93207 20.257 1.87246V1.87246C20.163 0.829507 19.2871 0.045105 18.2595 0.045105V0.045105C18.1991 0.045105 18.1377 0.0478828 18.0764 0.0534383"
                fill="white"
              />
            </svg>
          </a>
         
        </div>
      </div>
    </>
  );
};

export default RecieveCallModal;

