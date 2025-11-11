"use client";

import AgoraRTC, {
  AgoraRTCProvider,
  LocalVideoTrack,
  RemoteUser,
  useJoin,
  useLocalCameraTrack,
  useLocalMicrophoneTrack,
  usePublish,
  useRTCClient,
  useRemoteAudioTracks,
  useRemoteUsers,
} from "agora-rtc-react";
const { RtcTokenBuilder, RtcRole } = require("agora-access-token");
import {
  MILESTONE_FORM,
} from "@/utils/constant";
import { config } from "./config";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import LeftMenu from "../LeftMenu";

function Streaming({ appId, channelName, data, uuid }) {
  const client = useRTCClient(
    AgoraRTC.createClient({ mode: "rtc", codec: "vp8" })
  );
  const router = useRouter();

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      const message = "Are you sure you want to leave this Call?";
      event.returnValue = message; // Standard for most browsers.
      return message; // For older browsers.
    };

    // Add event listener for beforeunload
    window.addEventListener("beforeunload", handleBeforeUnload);

    // Cleanup the event listener on component unmount
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    const handlePopState = (event) => {
      // You can execute custom logic here
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return (
    <AgoraRTCProvider client={client}>
      <Videos
        client={client}
        channelName={channelName}
        AppID={appId}
        data={data}
        uuid={uuid}
      />
    </AgoraRTCProvider>
  );
}

function Videos({ client, channelName, AppID, data, uuid }) {
  const [friendList, setFriendList] = useState(data);
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { user, socket } = useSelector((state) => state.auth);

  const { isLoading: isLoadingMic, localMicrophoneTrack } =
    useLocalMicrophoneTrack();
  const { isLoading: isLoadingCam, localCameraTrack } = useLocalCameraTrack();
  const remoteUsers = useRemoteUsers();
  const { audioTracks } = useRemoteAudioTracks(remoteUsers);

  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const currentFriendconversationId = useRef();
  const router = useRouter();
  let uid = 0,
    role = RtcRole?.PUBLISHER;
  const token = RtcTokenBuilder?.buildTokenWithUid(
    AppID,
    config.appCertificate,
    channelName,
    uid,
    role
  );
  const [timeInSeconds, setTimeInSeconds] = useState(0);
  const [check_call_start, setcheck_call_start] = useState(0);
  const [isBlocking, setIsBlocking] = useState(false);

  useEffect(() => {
    const handleWindowClose = (e) => {
      if (!isBlocking) return;
      e.preventDefault();
      e.returnValue = ""; // Show native browser prompt
    };

    const handleRouteChange = (url) => {
      if (
        isBlocking &&
        !confirm("You have unsaved changes. Are you sure you want to leave?")
      ) {
        throw "Route change aborted."; // This prevents the navigation
      }
    };

    window.addEventListener("beforeunload", handleWindowClose);
    router.events?.on("routeChangeStart", handleRouteChange);

    return () => {
      window.removeEventListener("beforeunload", handleWindowClose);
      router.events?.off("routeChangeStart", handleRouteChange);
    };
  }, [isBlocking]);

  useEffect(() => {
    if (remoteUsers?.length) {
      const timer = setInterval(() => {
        setTimeInSeconds((prevTime) => prevTime + 1);
      }, 1000);

    

      return () => clearInterval(timer);
    }
  }, [remoteUsers]);

  const deviceLoading = isLoadingMic || isLoadingCam;


  useEffect(() => {
    if (data) {
      setFriendList(data);
    }
  }, [data]);

  usePublish([localMicrophoneTrack, localCameraTrack]);
  useJoin({
    appid: AppID,
    channel: channelName,
    token: token,
    uid: 0,
  });

  audioTracks.forEach((track) => track.play());

  const toggleCamera = async () => {
    if (isCameraOn) {
      localCameraTrack?.setEnabled(false);
      setIsCameraOn(false);
    } else {
      localCameraTrack?.setEnabled(true);
      setIsCameraOn(true);
    }
  };

  const toggleMic = async () => {
    if (isMicOn) {
      localMicrophoneTrack?.setEnabled(false);
      setIsMicOn(false);
    } else {
      localMicrophoneTrack?.setEnabled(true);
      setIsMicOn(true);
    }
  };

  const handelEndCall = async () => {
    console.log(remoteUsers,"handle end call here")
    if (remoteUsers?.length == 1) {
      socket?.emit("video-call-end", {
        room_id: channelName,
        call_ended_user: user?._id,
        call_end_both_side: remoteUsers?.length >= 1 ? true : false,
        status: "ended",
        duration: timeInSeconds,
      });
    }else{
      socket?.emit("video-call-end", {
        room_id: channelName,
        call_ended_user: user?._id,
        call_end_both_side: true,
        status: "ended",
      });
    }
    await client.leave();

    if (localCameraTrack) {
      localCameraTrack.stop();
      localCameraTrack.close();
    }
    if (localMicrophoneTrack) {
      localMicrophoneTrack.stop();
      localMicrophoneTrack.close();
    }

    router.push("/mychat");
  };

  const gridColumns =
    remoteUsers.length > 9
      ? "repeat(4, 1fr)"
      : remoteUsers.length > 4
      ? "repeat(3, 1fr)"
      : remoteUsers.length > 1
      ? "repeat(2, 1fr)"
      : "1fr";

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes < 10 ? `0${minutes}` : minutes}:${
      seconds < 10 ? `0${seconds}` : seconds
    }`;
  };

  return (
    <section className="chat-section">
      <div className="container">
        <div className="dashCard messageCard videoCall_main_box">
          <div className="dashChatInner" id="dashChatInner">
            <LeftMenu
              data={friendList}
              get_messages={() => {}}
              currentFriendconversationId={currentFriendconversationId}
              selected_languageCode={selected_languageCode}
            />
          </div>
          <div className={`dashChatChatting chat_right_box`}>
            <div className="video_callContetn">
              {deviceLoading ? (
                <div
                  style={{
                    textAlign: "center",
                    fontSize: "18px",
                    color: "#555",
                    padding: "20px",
                  }}
                >
                  <p>Loading devices, please wait...</p>
                </div>
              ) : (
                <>
                  <div className="back_videoBox">
                    <i
                      className="fas fa-arrow-left d-lg-none"
                      id="stepBackwedMsg"
                    />
                  </div>
                  <div className="row">
                    <div className="col-12">
                      <div className="video_userCall">
                        {remoteUsers.map((user, i) => (
                          <RemoteUser key={i} user={user} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="video_call_me">
                    {localCameraTrack ? (
                      <LocalVideoTrack track={localCameraTrack} play={true} />
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          height: "100vh",
                        }}
                      >
                        <p
                          style={{
                            color: "red",
                            fontSize: "18px",
                            textAlign: "center",
                          }}
                        >
                          Camera is not found
                        </p>
                      </div>
                    )}
                  </div>
                  <ul className="video_menuList video_bottomBox">
                    <li>
                      <a
                        href="#!"
                        onClick={(e) => {
                          e.preventDefault();
                          toggleCamera();
                        }}
                        className="video_call_menu"
                      >
                        {isCameraOn == true ? (
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M6.75992 22H17.2399C19.9999 22 21.0999 20.31 21.2299 18.25L21.7499 9.99C21.8899 7.83 20.1699 6 17.9999 6C17.3899 6 16.8299 5.65 16.5499 5.11L15.8299 3.66C15.3699 2.75 14.1699 2 13.1499 2H10.8599C9.82992 2 8.62992 2.75 8.16992 3.66L7.44992 5.11C7.16992 5.65 6.60992 6 5.99992 6C3.82992 6 2.10992 7.83 2.24992 9.99L2.76992 18.25C2.88992 20.31 3.99992 22 6.75992 22Z"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M10.5 8H13.5"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M12 18C13.79 18 15.25 16.54 15.25 14.75C15.25 12.96 13.79 11.5 12 11.5C10.21 11.5 8.75 12.96 8.75 14.75C8.75 16.54 10.21 18 12 18Z"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                        ) : (
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M6 10H9"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M6.76001 22H17.24C20 22 21.1 20.31 21.23 18.25L21.75 9.99001C21.81 9.06001 21.52 8.19001 21.01 7.51001"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M17.9999 6C17.3899 6 16.8299 5.65 16.5499 5.11L15.8299 3.66C15.3699 2.75 14.1699 2 13.1499 2H10.8599C9.82992 2 8.62992 2.75 8.16992 3.66L7.44992 5.11C7.16992 5.65 6.60992 6 5.99992 6C3.82992 6 2.10992 7.83 2.24992 9.99L2.76992 18.25C2.81992 19.07 3.02992 19.84 3.43992 20.46"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M10 17.31C10.55 17.74 11.25 18 12 18C13.79 18 15.25 16.54 15.25 14.75C15.25 14.11 15.07 13.52 14.75 13.02"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M22 2L2 22"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                        )}
                      </a>
                    </li>
                    <li>
                      <a
                        href="#!"
                        onClick={(e) => {
                          e.preventDefault();
                          handelEndCall();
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
                    </li>
                    <li>
                      <a
                        href="#!"
                        onClick={(e) => {
                          e.preventDefault();
                          toggleMic();
                        }}
                        className="video_call_menu"
                      >
                        {isMicOn == true ? (
                          <svg
                            width={24}
                            height={24}
                            viewBox="0 0 20 30"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M10.0346 1.23224C7.94876 1.23224 6.25781 2.90575 6.25781 4.9698V14.9369C6.25781 17.0013 7.94876 18.6748 10.0346 18.6748C12.1204 18.6748 13.8114 17.0013 13.8114 14.9369V4.9698C13.8114 2.90575 12.1204 1.23224 10.0346 1.23224Z"
                              stroke="#000"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M18.843 12.4452V14.9369C18.843 19.7535 14.8976 23.6581 10.0309 23.6581C5.1641 23.6581 1.21875 19.7535 1.21875 14.9369V12.4452"
                              stroke="#000"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M10.0312 23.6581V28.6418"
                              stroke="#000"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M5.00781 28.7053H15.0785"
                              stroke="#000"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M16 6.3V6C16 3.79 14.21 2 12 2C9.79 2 8 3.79 8 6V11"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M9.04004 14.19C9.77004 15 10.83 15.5 12 15.5C14.21 15.5 16 13.71 16 11.5V11"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M6.78003 16.95C8.15003 18.22 9.98003 19 12 19C16.22 19 19.65 15.57 19.65 11.35V9.65002"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M4.3501 9.65002V11.35C4.3501 12.41 4.5601 13.41 4.9501 14.33"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M20.0699 2.83997L3.92993 18.99"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M11 3V6"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M12 19V22"
                              stroke="#000"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                        )}
                      </a>
                    </li>
                  </ul>

                  <div className="timer">
                    <p>
                      {remoteUsers.length == 0
                        ? MILESTONE_FORM[selected_languageCode]["Waiting"]
                        : ""}
                    
                    </p>
                    <p>
                 
                      {MILESTONE_FORM[selected_languageCode]["Call Duration"]}:{" "}
                      {formatTime(timeInSeconds)}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Streaming;
