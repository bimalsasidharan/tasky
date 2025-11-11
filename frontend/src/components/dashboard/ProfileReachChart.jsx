import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Yearly } from "@/utils/helper";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const StackedBarChart = ({ bid_awarded, bid_placed }) => {
  const data = {
    labels: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "Octobar",
      "November",
      "December",
    ], 
    datasets: [
      {
        label: "Bids Awarded to you",
        data: bid_awarded ?? [], 
        backgroundColor: "#00207D", 
      },
      {
        label: "Total Bids Placed",
        data: bid_placed ?? [], 
        backgroundColor: "#34A853", 
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
      },
    },
    scales: {
      x: {
        stacked: true, 
      },
      y: {
        stacked: true, 
      },
    },
  };

  return <Bar data={data} options={options} />;
};

const ProfileReachChart = ({ data }) => {
  let bid_awarded = [];
  let bid_placed = [];
  data?.totalBidsAwarded?.map((it) => {
    const month = Yearly({ count: 12 });
    month.map((mon, i) => {
      if (!bid_awarded[i]) {
        bid_awarded[i] = 0;
      }

      if (i + 1 == it._id.month) {
        bid_awarded[i] = it.total_bids_awarded;
      }
    });
  });

  data?.totalBidsAwarded?.map((it) => {
    const month = Yearly({ count: 12 });
    month.map((mon, i) => {
      if (!bid_placed[i]) {
        bid_placed[i] = 0;
      }

      if (i + 1 == it._id.month) {
        bid_placed[i] = it.total_bids_awarded;
      }
    });
  });
  return (
    <>
      <div className="col-md-6 col-lg-12 col-xl-6 col-xxl-6">
        <div className="heading-style2">Bid Conversion</div>
        <div className="white-box">
          <div className="graphss">
            <StackedBarChart
              bid_placed={bid_placed}
              bid_awarded={bid_awarded}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileReachChart;
