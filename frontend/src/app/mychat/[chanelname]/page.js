import React from "react";
import VideoCall from "@/components/myChat/video_call/VideoCall";
import { cookies } from "next/headers";
import { getFriendList } from "@/commanServices/chat";

const page = async ({ params, searchParams }) => {
  let { search } = searchParams;
  const token = cookies().get("token")?.value;
  const lang_code = cookies().get("lang_code")?.value;

  let data;
  if (token) {
    data = await getFriendList(token, lang_code, search);
  }
  return (
    <>
      <VideoCall channelName={params.chanelname} data={data} />
    </>
  );
};

export default page;
