"use client";
import React, { useMemo, useState, useEffect } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { BASEURL, apis } from "@/apiEndpoints/apis";
import Image from "next/image";
import Link from "next/link";
import { useSelector } from "react-redux";
import { HEADER_CONTENT, JOB_POST_INPUT_SELECT_LABLE } from "@/utils/constant";
import Dropdown from "react-multilevel-dropdown";
import useRequest from "@/hooks/useRequest";
import { useRouter } from "next/navigation";

const debounce = (func, delay) => {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
};

const HeroSection = ({ data, languageId, language }) => {
  const [inputText, setInputText] = useState("");
  const { selected_languageCode } = useSelector((state) => state.site_feature);
  const [dropdownTitle, setdropdownTitle] = useState({
    id: null,
    lable:
      JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]["SELECT_CATEGORY"],
  });
  const router = useRouter();

  const { request, response, loading } = useRequest();
  const [searchResults, setSearchResults] = useState({
    service: [],
    serviceProvider: [],
  });
  const [content, setContent] = useState(data?.content);


  useEffect(() => {
    request("GET", `${apis.GET_ALL_CATEGORY}?language=${language}`);
  }, []);

  useEffect(() => {
    if (data) {
      setContent(data.content);
    }
  }, [data]);

  const handleInputChange = (event) => {
    setInputText(event.target.value);
    debouncedSearch(event.target.value);
  };

  const fetchSearchResults = async (query) => {
    try {
      if (query === undefined || query === "") {
        setSearchResults({ service: [], serviceProvider: [] });
        return;
      }

      const response = await axios.get(`${BASEURL}/user/search-home-options`, {
        params: { language: language, value: query },
      });
      setSearchResults(response.data);
    } catch (error) {
      console.error("Error fetching search results:", error);
    }
  };

  const debouncedSearch = useMemo(() => debounce(fetchSearchResults, 500), []);

  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = () => {

    router.push(
      `/services/${dropdownTitle.slug}?key=map&search=${searchQuery}`
    );

  };

  const categorydata = useMemo(() => {
    if (response) {
      return response.data;
    }
  }, [response]);

  return (
    <section className="hero-banner">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-12 col-lg-6">
            <div className="hero-title">{content?.title}</div>
            <div className="hero-subtitle">{content?.description}</div>
            <form action="">
              <div className="search-layout">
                <div className="box searchDrop">
                  <Dropdown
                    title={dropdownTitle.lable}
                    menuClassName="custom-dropdown-menu"
                    buttonClassName="custom-dropdown-button"
                    position="left"
                  >
                    {categorydata?.map((it) => {
                      return (
                        <>
                          <Dropdown.Item>
                            {it?.categoryContent?.name}
                            <Dropdown.Submenu position="right">
                              {it.subcategory.map((val) => {
                                return (
                                  <Dropdown.Item
                                    onClick={() => {
                                      setdropdownTitle({
                                        slug: `${it?.categoryContent?.slug}/${val?.content?.slug}`,
                                        lable: val?.content?.name,
                                      });
                                    }}
                                  >
                                    {val?.content?.name}
                                  </Dropdown.Item>
                                );
                              })}
                            </Dropdown.Submenu>
                          </Dropdown.Item>
                        </>
                      );
                    })}
                  </Dropdown>
                </div>

                {/* Second Box: Search Input */}
                <div className="box inputSecondBox">
                  <input
                    type="text"
                    className="search-input"
                    placeholder={
                      HEADER_CONTENT[selected_languageCode]["SEARCH_HERE"]
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Third Box: Search Button */}
                <div className="box">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleSearch}
                  >
                    {HEADER_CONTENT[selected_languageCode]["Search"]}
                  </button>
                </div>
              </div>
            </form>
          
          </div>
          <div className="col-md-12 col-lg-6">
            <div className="hero-imgs dotsImg">
              {data && (
                <>
                  <figure className={`h-img1 xs-img`}>
                    <Image
                      width={200}
                      height={200}
                      src={BASEURL + "/" + data?.image1}
                      alt=""
                    />
                  </figure>
                  <figure className={`h-img2 xs-img`}>
                    <Image
                      width={200}
                      height={200}
                      src={BASEURL + "/" + data?.image2}
                      alt=""
                    />
                  </figure>
                  <figure className={`h-img3 xs-img`}>
                    <Image
                      width={200}
                      height={200}
                      src={BASEURL + "/" + data?.image3}
                      alt=""
                    />
                  </figure>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

HeroSection.propTypes = {
  data: PropTypes.object,
  languageId: PropTypes.number,
};

HeroSection.defaultProps = {
  data: {},
  languageId: null,
};

export default HeroSection;
