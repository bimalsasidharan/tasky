import React from "react";

const MobileHeader = () => {
  return (
    <>
      <div className="extra_nav for_mobile">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item langugae_filter">
            <div className="dropdown">
              <button
                className="dropdown-toggle nav-link dropdown-toggle lang_drop"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span className="flag_ico">
                  <img src="assets/img/en.png" alt="img" />
                </span>{" "}
                En
                <i className="far fa-chevron-down"></i>
              </button>
              <ul className="dropdown-menu lang_dropdown">
                <li>
                  <a
                    className="dropdown-item lang_country"
                    href="javascript:void(0)"
                  >
                    <span className="flag_ico">
                      <img src="assets/img/en.png" alt="English" />
                    </span>{" "}
                    English
                  </a>
                </li>
                <li>
                  <a
                    className="dropdown-item lang_country"
                    href="javascript:void(0)"
                  >
                    <span className="flag_ico">
                      <img src="assets/img/ar.png" alt="Arabic" />
                    </span>{" "}
                    Arabic
                  </a>
                </li>
              </ul>
            </div>
          </li>
        </ul>
      </div>
    </>
  );
};

export default MobileHeader;
