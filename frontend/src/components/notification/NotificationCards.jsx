"use client";
import React, { useEffect, useMemo, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import { useSelector } from "react-redux";
import moment from "moment";
import Link from "next/link";

const NotificationCards = ({ selected_languageCode, data }) => {
  //     const [notificationData,setNotificationData] = useState([]);
  function formatDate(date, lang) {
    const formattedDate = new Intl.DateTimeFormat(lang, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(date));

    // Set the locale based on the passed language
    moment.locale(lang);

    // Format the date according to the desired format
    return lang == "ar"
      ? formattedDate
      : moment(date).format("DD MMM YYYY [at] h:mm A");
  }
  return (
    <>
      <li className="notifi_list">
        <figure className="notifImg">
          <img
            src={`assets/img/${
              data?.isRead ? "notfication.png" : "UnreadNotification.png"
            }`}
            alt=""
          />
        </figure>
        <div className="notifi_infoBox">
          <div className="notifi_info">
            <Link href={data?.action_url} className="notifiTitle">
              {/* Service Successfully uploaded in the system. */}
              {data.body?.title}
            </Link>
            <span className="notifTime">
              {/* 22 dec 2022 at 9:42 AM */}
              {formatDate(data.createdAt, selected_languageCode)}
              {/* {moment(data.createdAt).format("DD MMM YYYY [at] h:mm A")} */}
            </span>
          </div>
          <p className="notifi-subText">
            {/* Lorem Ipsum is simply dummy text of the printing and typesetting
              industry. Lorem Ipsum has been the industrys standard dummy text
              ever since the 1500s, when an unknown printer took a galley of
              type and scrambled it to. */}
            {data.body?.description}
          </p>
        </div>
      </li>
    </>
  );
};

export default NotificationCards;
