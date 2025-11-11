import React, { use, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import moment from "moment";
import useRequest from "@/hooks/useRequest";
import { apis } from "@/apiEndpoints/apis";
import Loader from "../Loader";
import { JOB_DETAILS_CONTENT, MILESTONE_FORM } from "@/utils/constant";
import { useSelector } from "react-redux";

const ViewSubServiceProvider = (props) => {
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const { loading, request, response } = useRequest();
  const [data, setData] = useState([]);

  useEffect(() => {
    if (selected_languageCode) {
      request("GET", `${apis.VIEW_SINGLE_SUB_PROVIDER}/${props.show?.id}`);
    }
  }, [selected_languageCode]);

  useEffect(() => {
    if (response) {
      setData(response?.data);
    }
  });

  return (
    <>
      <ul className="viewMilestoneList mt-0">
        <li className="viewMilesItem">
          <h4> Name : </h4>
          <h6> {data?.fullName} </h6>
        </li>
        <li className="viewMilesItem">
          <h4> Email : </h4>
          <h6> {data?.email} </h6>
        </li>
        <li className="viewMilesItem">
          <h4> Contact </h4>
          <h6> {data?.contact} </h6>
        </li>
      </ul>
    </>
  );
};

export default ViewSubServiceProvider;
