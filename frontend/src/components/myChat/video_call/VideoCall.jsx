import React from "react";
import Streaming from "./Streaming";
import { config } from "./config";

const VideoCall = ({ channelName, data }) => {
  return (
    <>
      <Streaming
        channelName={channelName}
        appId={config.appId}
        data={data}
        uuid={Math.floor(Math.random() * 1000)}
      />
    </>
  );
};

export default VideoCall;
