"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";

export default function DynamicTitle() {
  const sitesetting = useSelector((state) => state.site_feature?.siteCommanData?.Site); // adjust to your slice
  const siteTitle =
  sitesetting?.find((item) => item.key === "Site.title")?.value || "Tasky";

 
  useEffect(() => {
    if (siteTitle) {
      document.title = siteTitle;
    }
  }, [siteTitle]);

  return null; 
}
