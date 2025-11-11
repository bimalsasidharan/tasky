import { getFriendList } from "@/commanServices/chat";
import Chat from "@/components/myChat/Chat";
import { cookies } from "next/headers";
import React from "react";

const page = async ({ searchParams }) => {
  let { search } = searchParams;
  const token = cookies().get("token")?.value;
  const lang_code = cookies().get("lang_code")?.value;
  console.log(searchParams,"searchsearchsearchsearchsearchsearchsearch................................................")
  let data;
  if (token) {
    data = await getFriendList(token, lang_code, search);
  }

  return (
    <>
      <Chat data={data} />
    </>
  );
};

export default page;
