"use client";
import { BASEURL, FRONTEND_URL, apis } from "@/apiEndpoints/apis";
import useRequest from "@/hooks/useRequest";
import {
  FOOTERCONTENT,
  FOOTER_CONTENT,
  USER_DROPDWON_CONTENT,
} from "@/utils/constant";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { Fragment, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

const Footer = () => {
  const { selected_languageCode, homedata, cmspage, siteCommanData } =
    useSelector((state) => state.site_feature);
  const { request, response } = useRequest();
  const token = Cookies.get("token");
  const [slug, setSlug] = useState("");
  const [findCredential, setFindCredential] = useState("");

  const router = useRouter();

  const pageidSet = (id) => {
    sessionStorage.setItem("cmspageid", id);
  };

  const content = useMemo(() => {
    if (cmspage) {
      return cmspage?.map((it) => {
        return {
          name: it?.data?.name,
          title: it?.languageData?.find(
            (val) => val?.languageCode == selected_languageCode
          )?.title,

          slug: it?.data?.slug,
          _id: it?._id,
        };
      });
    }
  }, [cmspage, selected_languageCode]);
  const copyrightText = useMemo(() => {
    if (siteCommanData) {
      return siteCommanData?.Site?.find(
        (item) => item.key === "Site.copyright"
      );
    }
  }, [siteCommanData]);
  const socialLink = useMemo(() => {
    if (siteCommanData && Array.isArray(siteCommanData.Social)) {
      return siteCommanData.Social;
    }

    return [];
  }, [siteCommanData]);

  const makeATasker = () => {
    sessionStorage.setItem("role", "provider");
    document.body.style.paddingTop = "0";
    if (token) {
      router.push("/my-profile");
    } else {
      router.push("/signup");
    }
  };

  useEffect(() => {
    if (selected_languageCode) {
      request("GET", `${apis.GETFOOTERTEXT}?language=${selected_languageCode}`);
    }
  }, [selected_languageCode]);

  const FooterTextcontent = useMemo(() => {
    if (response) {
      if (response.status) {
        return response.data;
      }
    }
  }, [selected_languageCode, response]);



  return (
    <>
      <footer className="footer_wrapper">
        <div className="container">
          <div className="row">
            <div className="col-md-12 col-lg-4 col-xl-4">
              <div className="footer-block">
                <figure>
                  <Link href="/">
                    <img
                      src={`${BASEURL}/${FooterTextcontent?.image}`}
                      alt=""
                    />
                  </Link>
                </figure>
                <div className="footer-para">
                  <p
                    dangerouslySetInnerHTML={{
                      __html: FooterTextcontent?.text,
                    }}
                  ></p>
                </div>
              </div>
            </div>
            <div className="col-md-12 col-lg-8 col-xl-8">
              <div className="row">
                <div className="col-6 col-md-4  mb-4 mb-md-0">
                  <h6>{FOOTER_CONTENT[selected_languageCode]?.DISCOVER}</h6>
                  <ul className="footer-links">
                    <li>
                      <a href="/become-tasker" onClick={makeATasker}>
                        {FOOTER_CONTENT[selected_languageCode]?.BECOME_A_TASKER}
                      </a>
                    </li>
                    <li>
                      <Link href="/services">
                        {FOOTER_CONTENT[selected_languageCode]?.ALL_SERVICES}
                      </Link>
                    </li>
                  </ul>
                </div>
                <div className="col-6 col-md-4  mb-4 mb-md-0">
                  <h6>{FOOTER_CONTENT[selected_languageCode]?.COMPANY}</h6>
                  <ul className="footer-links">
                    <li>
                      <Link href="/about">
                        {FOOTER_CONTENT[selected_languageCode]?.ABOUT_US}
                      </Link>
                    </li>
                    <li>
                      <Link href="/help-support">
                        {
                          FOOTER_CONTENT[selected_languageCode]
                            ?.HELP_AND_SUPPORT
                        }
                      </Link>
                    </li>
                    {content &&
                      content.length &&
                      content.map((it, idx) => {
                        return (
                          <li key={idx}>
                            <Link
                              href={`/cms/${it.slug}`}
                              onClick={() => {
                                pageidSet(it._id);
                                document.body.style.paddingTop = 0;
                              }}
                            >
                              {it.title}
                            </Link>
                          </li>
                        );
                      })}
                  </ul>
                </div>
                <div className="col-6 col-md-4 mb-4 mb-md-0">
                  <h6>
                    {FOOTER_CONTENT[selected_languageCode]["How It's Work"]}
                  </h6>
                  <ul className="footer-links">
                    <li>
                      <Link href="/how-it-work/customer">
                        {
                          USER_DROPDWON_CONTENT[selected_languageCode]
                            ?.ROLE_CUSTOMER
                        }
                      </Link>
                    </li>
                    <li>
                      <Link href="/how-it-work/service-provider">
                        {
                          USER_DROPDWON_CONTENT[selected_languageCode]
                            ?.ROLE_PROVIDER
                        }
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="copyright">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-6 col-md-6 order-md-2 order-lg-2">
                <div className="social-links">
                  {socialLink.length &&
                    socialLink?.map((item, idx) => {
                      return (
                        <Fragment key={idx}>
                          {item.key.split(".").includes("facebook") &&
                          item.value ? (
                            <a href={item.value} target="_blank" key={""}>
                              <img src={"/assets/img/facebook.png"} alt={""} />
                            </a>
                          ) : (
                            ""
                          )}
                          {item.key.split(".").includes("instagram") &&
                          item.value ? (
                            <a href={item.value} target="_blank" key={""}>
                              <img src={"/assets/img/insta.png"} alt={""} />
                            </a>
                          ) : (
                            ""
                          )}
                          {item.key.split(".").includes("twitter") &&
                          item.value ? (
                            <a href={item.value} target="_blank" key={""}>
                              <img src={"/assets/img/tiwiter.png"} alt={""} />
                            </a>
                          ) : (
                            ""
                          )}
                          {item.key.split(".").includes("linkedin") &&
                          item.value ? (
                            <a href={item.value} target="_blank" key={""}>
                              <img src={"/assets/img/linkdin.png"} alt={""} />
                            </a>
                          ) : null}
                        </Fragment>
                      );
                    })}
                </div>
              </div>

              <div className="col-lg-6 col-md-6">
                <div className="copyright-text">{copyrightText?.value}</div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
