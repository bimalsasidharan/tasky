import { My_profileSvg } from "@/components/Svgs";
import { DASH_SIDE_CONTENT } from "./constant";

export const SIDEBAR_MENU = [
  {
    name: PROFILE,
    path: "/",
    Svg: My_profileSvg,
    subMenu: [],
    highlight: ["/my-profile", "/change-password"],
    subHighlight: [],
    key: "1",
    content: DASH_SIDE_CONTENT,
  },
  {
    name: PROFILE,
    path: "/",
    Svg: My_profileSvg,
    subMenu: [
      {
        name: PROFILE,
        path: "/",
        Svg: My_profileSvg,
        subMenu: [],
        highlight: ["/my-profile", "/change-password"],
        subHighlight: [],
        key: "1",
        content: DASH_SIDE_CONTENT,
      },
    ],
    highlight: ["/my-profile", "/change-password"],
    subHighlight: [],
    key: "1",
    content: DASH_SIDE_CONTENT,
  },
];
