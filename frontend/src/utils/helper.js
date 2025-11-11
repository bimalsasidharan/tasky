import jwt from "jsonwebtoken";
import moment from "moment";
// import "moment/locale/en";
export const DecodeToken = (token) => {
  return jwt.decode(token);
};

export const convertImageToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result);
    };
    reader.onerror = (error) => {
      reject("Error converting image to base64: " + error);
    };
  });
};

export const removeElement = (obj, key) => {
  delete obj[key];
  let keyobj = Object.keys(obj).filter((it) => {
    if (key < it) {
      return it;
    }
  });

  for (let a = 0; a < keyobj.length; a++) {
    // if(a+1==keyobj.length){

    // }else{
    obj[keyobj[a] - 1] = obj[keyobj[a]];
    delete obj[keyobj[a]];
    // }
  }
  return obj;
};

export const SetServices = async (obj, key) => {
  delete obj[key];
  let keyobj = Object.keys(obj).filter((it) => {
    if (key < it) {
      return it;
    }
  });

  for (let a = 0; a < keyobj.length; a++) {
    if (a + 1 == keyobj.length) {
      delete obj[keyobj[a]];
    } else {
      obj[keyobj[a] - 1] = obj[keyobj[a]];
    }
  }
};

export function getDataByTerm(data, term) {
  const matches = [];

  data?.forEach((item) => {
    if (item.data.name.toLowerCase().includes(term.toLowerCase())) {
      matches.push(item);
    } else {
      item.languageData.forEach((langData) => {
        if (langData.title.toLowerCase().includes(term.toLowerCase())) {
          matches.push(item);
        }
      });
    }
  });

  return matches;
}

export function capitalizeWords(str) {
  str = str.replace(/_/g, " ");

  let words = str.split(" ");

  words = words.map(
    (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );

  return words.join(" ");
}

export function formatTimeAgo(date, lang_code) {
  // Parse the input date using Moment.js
  const dateTime = moment(date);

  // Get the current time
  const currentTime = moment();

  // Calculate the difference in various units
  const hourDiff = currentTime.diff(dateTime, "hours");
  const minuteDiff = currentTime.diff(dateTime, "minutes");
  const secondDiff = currentTime.diff(dateTime, "seconds");
  const monthDiff = currentTime.diff(dateTime, "months");
  const weekDiff = currentTime.diff(dateTime, "weeks");
  const yearDiff = currentTime.diff(dateTime, "years");

  // Determine the appropriate format based on the difference
  if (yearDiff > 0) {
    if (lang_code == "en") {
      return moment.duration(yearDiff, "years").humanize() + " ago";
    }
    if (lang_code == "ar") {
      return "منذ عام" + yearDiff;
    }
  } else if (monthDiff > 0) {
    if (lang_code == "en") {
      return moment.duration(monthDiff, "months").humanize() + " ago";
    }
    if (lang_code == "ar") {
      return "منذ أشهر" + monthDiff;
    }
  } else if (weekDiff > 0) {
    if (lang_code == "en") {
      return moment.duration(weekDiff, "weeks").humanize() + " ago";
    }
    if (lang_code == "ar") {
      return "منذ أسابيع" + weekDiff;
    }
  } else if (hourDiff > 0) {
    if (lang_code == "en") {
      return moment.duration(hourDiff, "hours").humanize() + " ago";
    }
    if (lang_code == "ar") {
      return "منذ ساعات" + hourDiff;
    }
  } else if (minuteDiff > 0) {
    if (lang_code == "en") {
      return moment.duration(minuteDiff, "minutes").humanize() + " ago";
    }
    if (lang_code == "ar") {
      return "دقائق مضت" + minuteDiff;
    }
  } else {
    if (lang_code == "en") {
      return moment.duration(secondDiff, "seconds").humanize() + " ago";
    }
    if (lang_code == "ar") {
      return "منذ ثوانى" + secondDiff;
    }
  }
}

export const Yearly = ({ count }) => {
  return Array.from({ length: count }, (_, i) => {
    const month = moment()
      .startOf("year")
      .subtract(i + 1, "months")
      .format("MMMM");
    return month;
  }).reverse();
};

export const Monthy = () => {
  const countdays = moment().daysInMonth();
  const days = Array.from({ length: countdays }, (_, i) =>
    String(i + 1).padStart(1, "0")
  );

  return days;
};

export const Weekly = () => {
  const weekdays = [];
  for (let i = 0; i < 7; i++) {
    weekdays.push(moment().day(i).format("dddd"));
  }
  return weekdays;
};

export const Todays = () => {
  const today = moment().format("DD");
  return [today];
};

export const customDate = (start, end, month_diff) => {
  const date = Array.from({ length: month_diff }, () =>
    String(i + 1).padStart(1, `${moment(start).get("year")}-${mo}`)
  );
};

export function generateDateData(startDate, endDate, key) {
  const start = moment(startDate);
  const end = moment(endDate);

  const dayWise = [];
  const monthWise = [];
  const yearWise = [];

  while (start.isSameOrBefore(end)) {
    const day = start.format("D MMM"); // Format day as "1 Jan"
    dayWise.push({ day, date: start.format("YYYY-MM-DD") });

    const monthYear = start.format("MMMM YYYY"); // Get month name and year (e.g., "January 2024")
    if (!monthWise.some((item) => item.monthYear === monthYear)) {
      monthWise.push({ monthYear, count: 1, month: start.get("month") });
    } else {
      monthWise.find((item) => item.monthYear === monthYear).count++;
    }

    const year = start.year();
    if (!yearWise.some((item) => item.year === year)) {
      yearWise.push({ year, count: 1 });
    } else {
      yearWise.find((item) => item.year === year).count++;
    }

    start.add(1, "days");
  }

  if (key === "days") {
    return dayWise;
  } else if (key === "month") {
    return monthWise;
  } else if (key === "year") {
    return yearWise;
  } else {
    return [];
  }
}

export function formatNumber(amount) {
  if (amount >= 1e9) {
    return (amount / 1e9).toFixed(1) + "B"; // Billion
  } else if (amount >= 1e6) {
    return (amount / 1e6).toFixed(1) + "M"; // Million
  } else if (amount >= 1e3) {
    return (amount / 1e3).toFixed(1) + "K"; // Thousand
  } else {
    return amount.toString(); // No suffix for smaller values
  }
}

export function formatDateWithTime(timestamp, languageCode) {
  moment.locale(languageCode); // Set the locale based on the language code
  const date = moment(timestamp);
  return date.format("LLL"); // Format the date and time according to the locale
}


export function renderCallMessage(it) {

  console.log(it,'check message latest data')
 let icon = it.callType === "video" ? 
<svg width="20" height="20" viewBox="0 0 22 22" fill="none">
  <path d="M15.3376 8.92216L18.0146 7.31595C18.8385 6.82156 19.2506 6.57436 19.5896 6.60597C19.8851 6.63352 20.1548 6.7862 20.3305 7.02549C20.532 7.29991 20.532 7.78037 20.532 8.74129V13.2586C20.532 14.2195 20.532 14.6999 20.3305 14.9744C20.1548 15.2137 19.8851 15.3664 19.5896 15.3939C19.2506 15.4255 18.8385 15.1783 18.0146 14.6839L15.3376 13.0777M5.15648 17.2333H12.0131C13.1768 17.2333 13.7587 17.2333 14.2031 17.0068C14.5941 16.8076 14.912 16.4897 15.1111 16.0988C15.3376 15.6544 15.3376 15.0725 15.3376 13.9088V8.09105C15.3376 6.92739 15.3376 6.34555 15.1111 5.90109C14.912 5.51012 14.5941 5.19227 14.2031 4.99307C13.7587 4.7666 13.1768 4.7666 12.0131 4.7666H5.15648C3.99282 4.7666 3.41098 4.7666 2.96652 4.99307C2.57555 5.19227 2.2577 5.51012 2.0585 5.90109C1.83203 6.34555 1.83203 6.92738 1.83203 8.09105V13.9088C1.83203 15.0725 1.83203 15.6544 2.0585 16.0988C2.2577 16.4897 2.57555 16.8076 2.96652 17.0068C3.41098 17.2333 3.99281 17.2333 5.15648 17.2333Z" 
    stroke="currentcolor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
 : "📞";

  let statusText = "";

  if (it.callStatus === "outgoing") {
    statusText = it.is_me ? "Outgoing call" : "Incoming call";
  } else if (it.callStatus === "incoming") {
    statusText = it.is_me ? "Incoming call" : "Outgoing call";
  } else if (it.callStatus === "missed") {
    statusText = it.is_me ? "Outgoing call" : "Missed call";
  } else if (it.callStatus === "rejected") {
    statusText = "Rejected call";
  } else if (it.callStatus === "ended") {
    statusText = "Call ended";
  }

  // duration formatting (seconds → mm:ss)
  const duration =
    it.duration && it.duration > 0
      ? new Date(it.duration * 1000).toISOString().substr(14, 5) // mm:ss
      : null;

  return (
    <div
      className={`call-message ${it.callType === "video" ? "video-highlight" : "audio-highlight"}`}
      style={{
        // color: it.callStatus === "missed" ? "green" : "red",
        color:
  it.callStatus === "missed"
    ? it.is_me
      ? "green"
      : "red"
    : "red",

        display: "flex",
        alignItems: "center",
        gap: "6px",
        lineHeight: 'normal'
      }}
    >
      <span>{icon}</span>
      <span>
        {statusText}  
        <small> {duration ? ` (${duration})` : ""} </small>
      </span>
    </div>
  );
}
