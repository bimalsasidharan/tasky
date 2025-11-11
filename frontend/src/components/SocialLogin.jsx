import React from "react";
import FacebookLogin from "react-facebook-login/dist/facebook-login-render-props";
import Cookies from "js-cookie";
import { useGoogleLogin } from "@react-oauth/google";
import { Facebook, Google } from "./Svg";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

const request = async (method, url, data) => {
  try {
    const lang_code = Cookies.get("lang_code");
    const response = await fetch(url, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        Language: `${lang_code}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error in request function:", error);
    return null;
  }
};

const SocialLogin = () => {
  const router = useRouter();
  const { socialLoginSettings } = useSelector((state) => state.auth);
  const facebookAppId = process.env.NEXT_PUBLIC_FACEBOOK_CLIENT_SCERET_KEY;

  const onSuccessGoogle = async (tokenResponse) => {
    try {
      const userInfoResponse = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        }
      );

      if (!userInfoResponse.ok) {
        throw new Error("Failed to fetch user info");
      }

      const role = sessionStorage.getItem("role");
      if (!role) {
        toast.error("Please select your role");
        router.push("/role");
        return;
      }

      const userInfo = await userInfoResponse.json();
      userInfo.role = role;

      const apiResponse = await request(
        "POST",
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user/oauth/google`,
        { ...userInfo }
      );

      if (apiResponse && apiResponse.status === true) {
        Cookies.remove("otptoken");
        Cookies.set("token", apiResponse.data?.token);
        sessionStorage.setItem("access_token", tokenResponse.access_token);
        Cookies.set("role", role);
        router.push("/my-profile");
        router.refresh();
      } else {
        throw new Error("Failed to process API request");
      }
    } catch (error) {
      console.error("Error during the Google OAuth process:", error);
      toast.error("An error occurred during the Google OAuth process");
    }
  };

  const onFailureGoogle = (error) => {
    console.error("Google login failed:", error);
  };

  const googleLogin = useGoogleLogin({
    onSuccess: onSuccessGoogle,
    onError: onFailureGoogle,
  });

  const responseFacebook = async (response) => {
    if (response?.accessToken) {
      const apiResponse = await request("POST", "/user/oauth/facebook", {
        name: response.name,
        email: response.email,
        accessToken: response.accessToken,
        id: response.id,
      });

      if (apiResponse && apiResponse.status === true) {
        Cookies.set("token", apiResponse.data?.token);
        router.push("/my-profile");
        router.refresh();
      } else {
        console.error("Failed to process Facebook API request");
      }
    }
  };

  const componentClicked = () => {};

  return (
    <>
      <a className="google_buttons cursor" onClick={googleLogin}>
        <Google />
      </a>
    </>
  );
};

export default SocialLogin;
