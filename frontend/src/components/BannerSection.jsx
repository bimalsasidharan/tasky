"use client";
import React from "react";
import { useSelector } from "react-redux";
import Link from "next/link";

const BannerSection = ({ img, heading, page, home, breadcums }) => {
  const { user } = useSelector((state) => state.auth);


  if (img === undefined) {
    img = `/assets/img/banner-bgImg.png`;
  }

  return (
    <>
      <section
        className="banner-sectoin"
        style={{
          background: `linear-gradient(to right, rgba(4, 2, 115, 0.7), rgba(52, 168, 83, 0.7)), url(${img})`,
        }}
      >
        <div className="container">
          <div className="breadcrumb-box">
            <nav aria-label="breadcrumb">
              <div className="page_banner_heading">{heading}</div>
              <ol className="breadcrumb">
                {breadcums?.length ? (
                  breadcums?.map((it, i) => {
                    return (
                      <li key={isFinite} className="breadcrumb-item">
                        <Link href={`${it.path}`}>{it.name}</Link>
                      </li>
                    );
                  })
                ) : (
                  <li className="breadcrumb-item">
                    <Link href={user?.role == "provider" ? "/dashboard" : "/"}>
                      {home}
                    </Link>
                  </li>
                )}
                <li className="breadcrumb-item" aria-current="page">
                  {page}
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
};

export default BannerSection;
