import { NextResponse } from "next/server";
import {
  With_AuthAccessRoute,
  Without_AuthAccessRoute,
  route,
} from "./RoutePath";
import { cookies } from "next/headers";

export function middleware(request) {

  const token = cookies().get("token")?.value;
  const reset_otpVerify = cookies().get("forgotPassword_otpverify")?.value;
  if (token && Without_AuthAccessRoute.includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!token && With_AuthAccessRoute.includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/role", request.url));
  }

  if (
    !token &&
    !reset_otpVerify &&
    request.nextUrl.pathname === "/resetpassword"
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

