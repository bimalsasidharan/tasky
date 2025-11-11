import React from "react";
import { cookies } from "next/headers";
import BackToTop from "@/components/BackToTop";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
const layout = ({ children }) => {
  let token = cookies().get("token")?.value;
  return (
    <>
      <BackToTop />
      <Header token={token} />
      {children}
      <Footer />
    </>
  );
};

export default layout;
