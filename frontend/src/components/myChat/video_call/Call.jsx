import React from "react";

const Call = () => {
  return (
    <>
      <section className="chat-section">
        <div className="container">
          <div className="dashCard messageCard">
            <div className="dashChatInner " id="dashChatInner">
              <div className="dashChatSidebar messageChatHeight">
                <div className="left-side-header">
                  <div className="row align-items-center">
                    <div className="col">
                      <div className="messageChatBox sidebar-leftContent">
                        <input type="text" className="form-control" />
                      </div>
                    </div>
                  </div>
                </div>
                {/* left-side-header END */}
                <nav className="nav d-block list-discussions mb-n6">
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check2"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img2.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Graphic Design/Logo De...
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>{" "}
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check3"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img3.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Home Cleaning/Roof Cle...
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>{" "}
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check4"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img4.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Graphic Design/Logo De...
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>{" "}
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check5"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img5.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  English Classes
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>{" "}
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check6"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img6.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Automotive Service/Car
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>{" "}
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check7"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img7.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Graphic Design/Logo De
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>{" "}
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check3"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img3.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Home Cleaning/Roof Cle...
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>{" "}
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check4"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img4.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Graphic Design/Logo De...
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check5"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img5.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  English Classes
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                  <a
                    className="text-reset nav-link p-0"
                    href="javascript:void(0);"
                  >
                    <div className="card card-active-listener">
                      <div className="card-body">
                        <div className="msg-head-check">
                          <div className="form-group custom_checkbox position-relative d-flex check-type2">
                            <label for="check6"></label>
                          </div>
                        </div>
                        <div className="media mediaChatdiscover">
                          <div className="media-body overflow-hidden">
                            <figure>
                              <span class="user-online"></span>
                              <img src="/assets/img/user-img6.png" alt="" />
                            </figure>
                            <div className="row no-gutters position-relative no-wrap">
                              <div className="col">
                                <h6 className="text-truncate mb-0 mr-auto">
                                  Automotive Service/Car
                                </h6>
                              </div>
                              <div className="count-col">
                                <span className="last-time">Just Now</span>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time user_name_track">
                                <p className=" mb-0 mr-auto">James Martin</p>
                                <div className="">
                                  <svg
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
                                  </svg>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center chatdesc">
                              <div className="small text-nowrap msg-time">
                                <p className="text-truncate mb-0 mr-auto">
                                  Job Id : #123659
                                </p>
                                <div className="badge-top-right">
                                  <span>1</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </nav>
              </div>
            </div>
            <div className={`dashChatChatting `}>
             

              <div className="video_callContetn">
                  <div className="back_videoBox">
                    <i className="fas fa-arrow-left d-lg-none" id="stepBackwedMsg" />
                  </div>
                  <div className="row ">
                    <div className="col-12">
                      <div className="video_userCall">
                          <img src="https://i.ibb.co/FHbhnGv/Mask-group.png" alt="video-bg" border="0" />
                      </div>
                    </div>
                  </div>
                  <div className="video_call_me">
                    <img src="https://i.ibb.co/M1WGSQy/image-1751.png" alt="image" border="0" />
                  </div>
                  <ul className="video_menuList video_bottomBox">
                    <li>
                      <a href="#!" className="video_call_menu">
                        <svg
                          width={31}
                          height={26}
                          viewBox="0 0 31 26"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M16.1104 1.28906L8.76474 7.10517C8.57893 7.25221 8.34771 7.33232 8.10965 7.33232H2.05705C1.47744 7.33232 1.00781 7.79711 1.00781 8.37041V17.3833C1.00781 17.9565 1.47744 18.4213 2.05705 18.4213H8.10965C8.34771 18.4213 8.57893 18.5014 8.76474 18.6488L16.1104 24.4646C16.7973 25.0085 17.8144 24.5244 17.8144 23.654V2.09965C17.8144 1.22923 16.7973 0.745507 16.1104 1.28906Z"
                            stroke="currentcolor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M26.2969 6.33466C29.9419 9.94311 29.9419 15.7923 26.2969 19.4011"
                            stroke="currentcolor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </a>
                    </li>
                    <li>
                      <a href="#!" className="video_callEnd">
                        <svg
                          width={21}
                          height={21}
                          viewBox="0 0 21 21"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M18.0764 0.0534383C14.9732 0.382926 11.9909 1.43891 9.37193 3.1357V3.1357C6.94629 4.67716 4.88945 6.73378 3.34821 9.15964V9.15964C1.6574 11.7669 0.601628 14.7344 0.265731 17.8237V17.8237C0.260175 17.8868 0.257611 17.9498 0.257825 18.0126V18.0126C0.262312 19.1216 1.16509 20.0171 2.27385 20.0126V20.0126H5.28582C6.30505 20.0378 7.18154 19.2953 7.32385 18.2857V18.2857C7.4512 17.3218 7.68667 16.3752 8.02663 15.4643V15.4643C8.30248 14.7308 8.1262 13.9037 7.57492 13.3462V13.3462L6.29992 12.0712C7.72898 9.5575 9.80996 7.4763 12.3236 6.04724V6.04724L13.5986 7.32224C14.1561 7.87331 14.9833 8.05002 15.717 7.77395V7.77395C16.6281 7.43421 17.5745 7.19831 18.5384 7.07139V7.07139C19.5365 6.93015 20.2751 6.07139 20.2653 5.06348V5.06348V2.0513C20.2653 1.99169 20.2625 1.93207 20.257 1.87246V1.87246C20.163 0.829507 19.2871 0.045105 18.2595 0.045105V0.045105C18.1991 0.045105 18.1377 0.0478828 18.0764 0.0534383"
                            fill="white"
                          />
                        </svg>
                      </a>
                    </li>
                    <li>
                      <a href="#!" className="video_call_menu">
                        <svg
                          width={20}
                          height={30}
                          viewBox="0 0 20 30"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M10.0346 1.23224C7.94876 1.23224 6.25781 2.90575 6.25781 4.9698V14.9369C6.25781 17.0013 7.94876 18.6748 10.0346 18.6748C12.1204 18.6748 13.8114 17.0013 13.8114 14.9369V4.9698C13.8114 2.90575 12.1204 1.23224 10.0346 1.23224Z"
                            stroke="currentcolor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M18.843 12.4452V14.9369C18.843 19.7535 14.8976 23.6581 10.0309 23.6581C5.1641 23.6581 1.21875 19.7535 1.21875 14.9369V12.4452"
                            stroke="currentcolor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M10.0312 23.6581V28.6418"
                            stroke="currentcolor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M5.00781 28.7053H15.0785"
                            stroke="currentcolor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </a>
                    </li>
                  </ul>
              </div>




              

            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Call;
