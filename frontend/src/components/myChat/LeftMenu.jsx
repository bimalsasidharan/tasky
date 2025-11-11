import { BASEURL } from "@/apiEndpoints/apis";
import { Common, Epic, Legendary, Rare } from "@/icons/svg";
import React, { useEffect, useState } from "react";
import NoRecordFound from "../NoRecordFound";
import useDebounce from "@/hooks/useDebounce";
import { usePathname, useRouter } from "next/navigation";
import { formatTimeAgo } from "../../utils/helper";
import { AuthActions } from "@/lib/slice/auth";
import { useDispatch } from "react-redux";
import {
  CUSTOMER_PROFILE_CONTENT,
  JOB_POST_INPUT_SELECT_LABLE,
} from "@/utils/constant";

const LeftMenu = ({
  data,
  get_messages,
  currentFriendconversationId,
  selected_languageCode,
}) => {
  const [add_active_cls, setadd_active_cls] = useState(0);
  const [search, setSearch] = useState(null);
  const router = useRouter();
  const pathname = usePathname();
  const debouncedSearchTerm = useDebounce(search, 500);
  const dispatch = useDispatch();

  useEffect(() => {
    const query = encodeURIComponent(debouncedSearchTerm);

    if (query != "null") {
      router.push(`/mychat/?search=${query}`);
    }
  }, [debouncedSearchTerm]);



  return (
    <>
      <div className="dashChatSidebar messageChatHeight">
        <div className="left-side-header">
          <div className="row align-items-center">
            <div className="col">
              <div className="messageChatBox sidebar-leftContent">
                <input
                  type="text"
                  className="form-control"
                  onChange={(e) => {
                    setSearch(e.target.value);
                  }}
                  placeholder={
                    JOB_POST_INPUT_SELECT_LABLE[selected_languageCode]
                      .SEARCH_BY_NAME
                  }
                />
              </div>
            </div>
          </div>
        </div>
        {/* left-side-header END */}
        <nav className="nav d-block list-discussions mb-n6">
          {data?.length > 0 ? (
            data?.map((it, index) => {
              return (
                <a
                  className={`text-reset nav-link  p-0 ${
                    pathname == "/mychat" && add_active_cls == index
                      ? "active"
                      : ""
                  }`}
                  href="javascript:void(0);"
                  onClick={(e) => {
                    e.preventDefault();
                    setadd_active_cls(index);

                    let chatHeaderDetails = {
                      username: it?.friend?.fullName,
                      category:
                        it?.jobs?.category?.Name +
                        "/" +
                        it?.jobs?.subcategory?.Name,
                      job_id: it?.jobs?._id,
                      job_no: it?.jobs?.job_id,
                      profilePic: it?.friend?.profilePic,
                      receiver_id: it?.friend?._id,
                      customer_id: it?.customer_id,
                      provider_id: it?.provider_id,
                      online: it?.friend?.is_online,
                      exprience_type:
                        it?.friend?.exprience_type == "Common"
                          ? CUSTOMER_PROFILE_CONTENT[selected_languageCode][
                              "COMMAN"
                            ]
                          : it?.friend?.exprience_type == "Rare"
                          ? CUSTOMER_PROFILE_CONTENT[selected_languageCode][
                              "RARE"
                            ]
                          : it?.friend?.exprience_type == "Legendary"
                          ? CUSTOMER_PROFILE_CONTENT[selected_languageCode][
                              "LEGENDARY"
                            ]
                          : it?.friend?.exprience_type == "Epic"
                          ? CUSTOMER_PROFILE_CONTENT[selected_languageCode][
                              "EPIC"
                            ]
                          : "",
                      _id: it._id,
                      block_user: it?.block_user || [],
                      blocker_user: it?.blocker_user || [],
                    };
                    currentFriendconversationId.current = it._id;
                    get_messages(1, 10, it?._id, chatHeaderDetails);
                    dispatch(AuthActions.resetUnseenMessageCount(0));
                   
                  }}
                >
                  <div className="card card-active-listener">
                    <div className="card-body">
                      <div className="msg-head-check">
                        <div className="form-group custom_checkbox position-relative d-flex check-type2">
                          {/* <label for="check1"></label> */}
                        </div>
                      </div>
                      <div className="media mediaChatdiscover">
                        <div className="media-body overflow-hidden">
                          <figure>
                            {it?.friend?.is_online ? (
                              <span class="user-online"></span>
                            ) : (
                              ""
                            )}
                            <img
                              src={
                                it?.friend?.profilePic
                                  ? `${BASEURL}/${it?.friend?.profilePic}`
                                  : "/assets/img/userdummy.png"
                              }
                              alt=""
                            />
                          </figure>
                          <div className="row no-gutters position-relative no-wrap">
                            <div className="col">
                              <h6 className="text-truncate mb-0 mr-auto">
                                {/* {it?.jobs?.category?.Name} */}
                                {it?.jobs?.job_id}
                                {/* Graphic Design/Logo De */}
                              </h6>
                            </div>
                            <div className="count-col">
                              <span className="last-time">
                                {formatTimeAgo(
                                  it?.lastmsg?.createdAt,
                                  selected_languageCode
                                )}
                                {/* {it?.lastmsg?.createdAt} */}
                                {/* Just Now */}
                              </span>
                            </div>
                          </div>
                          <div className="d-flex align-items-center chatdesc">
                            <div className="small text-nowrap msg-time user_name_track">
                              <p className=" mb-0 mr-auto">
                                {it?.friend?.fullName}
                                {/* James Martin */}
                              </p>
                              <div className="">
                                {it?.friend?.exprience_type == "Common" ? (
                                  <>
                                    {" "}
                                    <Common />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["COMMAN"]
                                    }
                                  </>
                                ) : it?.friend?.exprience_type == "Rare" ? (
                                  <>
                                    <Rare />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["RARE"]
                                    }
                                  </>
                                ) : it?.friend?.exprience_type == "Epic" ? (
                                  <>
                                    <Epic />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["EPIC"]
                                    }
                                  </>
                                ) : it?.friend?.exprience_type ==
                                  "Legendary" ? (
                                  <>
                                    {" "}
                                    <Legendary />{" "}
                                    {
                                      CUSTOMER_PROFILE_CONTENT[
                                        selected_languageCode
                                      ]["LEGENDARY"]
                                    }
                                  </>
                                ) : (
                                  ""
                                )}
                                {/* <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M7 0C5.14348 -2.21377e-08 3.36301 0.737463 2.05025 2.05015C0.737498 3.36285 1.62302e-07 5.14324 0 6.99967C-1.62302e-07 8.85609 0.737497 10.6365 2.05025 11.9492C3.363 13.2619 5.14348 13.9993 6.99999 13.9993L7 6.99967V0Z"
                                fill="#00207D"
                              />
                              <path
                                d="M7 14C8.85652 14 10.637 13.2625 11.9497 11.9498C13.2625 10.6372 14 8.85676 14 7.00033C14 5.14391 13.2625 3.36351 11.9498 2.05082C10.637 0.73813 8.85652 0.000667132 7.00001 0.000666973L7.00001 7.00033L7 14Z"
                                fill="#34A853"
                              />
                            </svg> */}
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center chatdesc">
                            <div className="small text-nowrap msg-time">
                              <p>
                                {it?.lastmsg?.message == "Photo"
                                  ? ""
                                  : it?.lastmsg?.message}
                              </p>
                              <p className="text-truncate mb-0 mr-auto">
                                {/* {it?.jobs?.job_id} */}
                                {/* Job Id : #123659 */}
                              </p>
                              {it?.unseen_msg_count?.count_unseen_message >
                              0 ? (
                                <div className="badge-top-right">
                                  <span>
                                    {it?.unseen_msg_count?.count_unseen_message}
                                  </span>
                                </div>
                              ) : (
                                ""
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </a>
              );
            })
          ) : (
            <NoRecordFound />
          )}

        
        </nav>
      </div>
    </>
  );
};

export default LeftMenu;
