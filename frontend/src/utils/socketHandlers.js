const { AuthActions } = require("@/lib/slice/auth");

exports.receiveMessageHandler = (
  msg_data,
  setFriendList,
  setArrival_msg,
  providerId,
  customerId,
  currentFriendconversationId,
  data,
  socket,
  dispatch,
  user
) => {
  if (currentFriendconversationId.current == msg_data?.friendConversationID) {
    socket.emit("msg-seen", { msg_id: msg_data._id, seen_user: user?._id });
    return setArrival_msg({ type: "send", ...msg_data });
  } else if (
    providerId.current == msg_data.friendConversation.provider_id &&
    customerId.current == msg_data.friendConversation.customer_id
  ) {
    socket.emit("msg-seen", { msg_id: msg_data._id, seen_user: user?._id });
    return setArrival_msg({ type: "send", ...msg_data });
  } else {
    let filtdata = data.map((it) => {
      if (it?._id == msg_data?.friendConversationID) {
        if (it.unseen_msg_count) {
          it.unseen_msg_count.count_unseen_message =
            it.unseen_msg_count.count_unseen_message + 1;
        } else {
          it.unseen_msg_count.count_unseen_message = 1;
        }
        if (it?.lastmsg) {
          it.lastmsg.message = msg_data.message;

          if (it.lastmsg.createdAt) {
            it.lastmsg.createdAt = data.createdAt;
          }
        }
      }
      return it;
    });
    const top_data = data.filter(
      (it) => it._id == msg_data?.friendConversationID
    );
    const new_data = data.filter(
      (it) => it._id != msg_data?.friendConversationID
    );
    setFriendList([...top_data, ...new_data]);
    // setFriendList(filtdata);
  }
};

exports.deleteMessageHandler = (
  msg_data,
  setArrival_msg,
  providerId,
  customerId,
  currentFriendconversationId
) => {
  if (
    currentFriendconversationId.current == msg_data?.friendConversationID?._id
  ) {
    setArrival_msg({ type: "delete", ...msg_data });
  } else if (
    providerId.current == msg_data.friendConversationID.provider_id &&
    customerId.current == msg_data.friendConversationID.customer_id
  ) {
    setArrival_msg({ type: "delete", ...msg_data });
  }
};

exports.handleMessageTyping = (
  msg_data,
  providerId,
  customerId,
  currentFriendconversationId,
  setTyping
) => {
  if (currentFriendconversationId.current == msg_data?.friendConversationID) {
    setTyping(true);
  } else if (
    providerId.current == msg_data.provider_id &&
    customerId.current == msg_data.customer_id
  ) {
    setTyping(true);
  }
  let typingTimeout;
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    setTyping(false);
  }, 5000);
};
