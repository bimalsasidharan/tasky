import { accessCall } from "@/commanServices/chat";
import Login from "@/components/auth/Login";
import Referal from "@/components/auth/Referal";
import Bidsubmitted from "@/components/jobpost/Bidsubmitted";
import JobCompleted from "@/components/jobpost/JobCompleted";
import JobCompletedDetails from "@/components/jobpost/JobCompletedDetails";
import JobInProcess from "@/components/jobpost/JobInProcess";
import JobInprocessDetails from "@/components/jobpost/JobInprocessDetails";
import JobSearch from "@/components/jobpost/JobSearch";
import NewJobs from "@/components/jobpost/NewJobs";
import Chat from "@/components/myChat/Chat";
import Call from "@/components/myChat/video_call/Call";
import VideoCall from "@/components/myChat/video_call/VideoCall";
import { cookies } from "next/headers";

import Image from "next/image";
import React from "react";

const page = async() => {

  const token = cookies().get("token")?.value;
  const lang_code = cookies().get("lang_code")?.value;

  let data;
  if (token) {
    data = await accessCall(token, lang_code);
  }


  return (
    <>
      {/* <Referal /> */}
      {/* <NewJobs /> */}
      {/* <Bidsubmitted /> */}
      {/* <JobSearch /> */}
      {/* <JobInProcess /> */}

      {/* working */}

      {/* <JobInprocessDetails /> */}
      {/* <JobCompleted /> */}
      {/* <JobCompletedDetails /> */}

      {/* working end */}

      {/* <div className="no-recorad">
        <Image
          src={"/assets/img/no_recoards.png"}
          width={400}
          height={300}
          className="no-recoard"
        />
        <h2 className="no-record-title">No Record Found</h2>
      </div> */}
      {/* <Chat /> */}
      {/* <Call /> */}
      <VideoCall channelName={"suraj"} data={data}/>
    </>
  );
};

export default page;
