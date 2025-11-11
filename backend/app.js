require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const CronJob = require("cron").CronJob;

const adminAuthMiddleware = require("./middleware/adminAuth");

const adminRoutes = require("./routes/admin");
const cmsRoutes = require("./routes/cms");
const contactUsRoutes = require("./routes/contactUs");
const customerRoutes = require("./routes/customer");
const emailActionRoutes = require("./routes/emailAction");
const emailLogRoutes = require("./routes/emailLog");
const emailTemplateRoutes = require("./routes/emailTemplate");
const faqRoutes = require("./routes/faq");
const languageRoutes = require("./routes/language");
const masterRoutes = require("./routes/master");
const newsletterRoutes = require("./routes/newsletter");
const notificationTemplatesRoutes = require("./routes/notificationTemplate");
const seoPageRoutes = require("./routes/seoPage");
const settingRoutes = require("./routes/setting");
const subAdminRoutes = require("./routes/subAdmin");
const subAdminRoleRoutes = require("./routes/subAdminRole");
const addressRoutes = require("./routes/address");
const countryRoutes = require("./routes/country");
const userRoutes = require("./routes/user");
const homeRoutes = require("./routes/home");
const testimoinalsRoutes = require("./routes/testimonial");
const categoryRoutes = require("./routes/category");
const subcategoryRoutes = require("./routes/subcategory");
const aboutRoutes = require("./routes/about");
const bussinessRoutes = require("./routes/bussiness");
const teamRoutes = require("./routes/ourTeam");
const regestrationRoutes = require("./routes/regestrationText");
const footerRoutes = require("./routes/footer");
const jobRoutes = require("./routes/job");
const contactDetailRoutes = require("./routes/contactDetail");
const chatRoutes = require("./routes/chat");
const transactionRoutes = require("./routes/transaction");

const { importFileDeleteHandler, syncProductLinks } = require("./utils/helper");
const { defualtCron } = require("./cron/cron");
const Chat = require("./models/chat");
const friendConversation = require("./models/friendConversation");
const user = require("./models/user");
const Call = require("./models/video_call");
const enquiryRoutes = require("./routes/enquiry")
const PORT = process.env.PORT;


const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(
  cors({
    origin: process.env.ACCESS,
  })
);
app.set("trust proxy", true);

app.use("/uploads/images", express.static(path.join("uploads", "images")));

if (process.env.ENABLE_PAID_FEATURES == "false") {
  app.use("/something-very-unique", adminAuthMiddleware, express.static("log"));
}

app.use("/assets", express.static("assets"));
app.use("/admin", adminRoutes);
app.use("/cms", cmsRoutes);
app.use("/email-action", emailActionRoutes);
app.use("/email-log", emailLogRoutes);
app.use("/email-template", emailTemplateRoutes);
app.use("/faq", faqRoutes);
app.use("/master", masterRoutes);
app.use("/setting", settingRoutes);
app.use("/seo-page", seoPageRoutes);
app.use("/user", userRoutes);
app.use("/user/bussiness", bussinessRoutes);
app.use("/admin-role", subAdminRoleRoutes);

app.use("/notification-template", notificationTemplatesRoutes);
app.use("/language", languageRoutes);
app.use("/customer", customerRoutes);
app.use("/sub-admin", subAdminRoutes);
app.use("/newsletter", newsletterRoutes);
app.use("/contact-us", contactUsRoutes);
app.use("/address", addressRoutes);
app.use("/country", countryRoutes);
app.use("/admin/home", homeRoutes);
app.use("/admin/testimonial", testimoinalsRoutes);
app.use("/admin/category", categoryRoutes);
app.use("/admin/subcategory", subcategoryRoutes);
app.use("/admin/team", teamRoutes);
app.use("/admin/footer", footerRoutes);
app.use("/admin/contact", contactDetailRoutes);
app.use("/about", aboutRoutes);
app.use("/admin/enquiry",enquiryRoutes)
app.use("/regestration-text", regestrationRoutes);
app.use("/jobs", jobRoutes);
app.use("/chat", chatRoutes);
app.use("/transaction", transactionRoutes);
app.use((error, req, res, next) => {
  const status = error.code || error.status_code || 500;
  res.status(status);
  res.json({ message: error.message || "Something went wrong #MAIN" });
});


const DB_NAME =
  PORT === "4056" ? process.env.DB_NAME_PROD : process.env.DB_NAME_DEV;


  
const MONGOURI = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.0we30vj.mongodb.net/${DB_NAME}?retryWrites=true&w=majority`;
// const MONGOURI = `mongodb://localhost:27017/${process.env.DB_NAME_PROD}`;

mongoose
  .connect(MONGOURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    autoIndex: true,
  })
  .then(async (...rest) => {
    console.log("MongoDB Connected.!");
 
  })
  .catch((err) => console.log(err));
const server = app.listen(PORT, () => {
  console.log("server started ", PORT);
});

defualtCron();
const io = require("socket.io")(server, {
  cors: {
    origin: "*",
  },
});
const users = new Map();
let onlineusers = [];
const video_call_connected_user = new Map();

io.on("connection", (socket) => {
  socket.on("user-join", async (data) => {
    console.log(data,"join user")
    let finduser_id = users.get(data.userid);
    await user.updateOne({ _id: data.userid }, { $set: { is_online: true } });
    if (finduser_id) {
      users.set(data.userid, [...finduser_id, socket.id]);
    } else {
      users.set(data.userid, [socket.id]);
    }
    users.forEach((user, i) => {
      onlineusers.push(i);
      onlineusers = [...new Set(onlineusers)];
    });
    let pipeline = [];
    if (data?.role == "provider") {
      pipeline = [
        {
          $match: {
            provider_id: new mongoose.Types.ObjectId(data.userid),
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "customer_id",
            foreignField: "_id",
            as: "friend",
          },
        },
        {
          $project: {
            friend: { $arrayElemAt: ["$friend", 0] },
            customer_id: 1,
            provider_id: 1,
          },
        },
      ];
    }
    if (data?.role == "customer") {
      pipeline = [
        {
          $match: {
            customer_id: new mongoose.Types.ObjectId(data.userid),
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "provider_id",
            foreignField: "_id",
            as: "friend",
          },
        },
        {
          $project: {
            friend: { $arrayElemAt: ["$friend", 0] },
            customer_id: 1,
            provider_id: 1,
          },
        },
      ];
    }

    const find_friend = await friendConversation.aggregate(pipeline);

    find_friend?.forEach((it) => {
      const socket_ids = users.get(it?.friend?._id.toString());
     
      if (socket_ids?.length) {
        socket_ids.map((sockt_id) => {
          socket.to(sockt_id).emit("online-users", {
            online_user: data.userid,
            friendConversationID: it?._id,
            provider_id: it?.provider_id,
            customer_id: it?.customer_id,
          });
        });
      }
    });
  
  });


  socket.on("send-msg", async (data) => {
    const find_conversation = await friendConversation.findOne({
      _id: data.friendConversationID,
    });
    if (find_conversation) {
      const find_msg = await Chat.findOne({
        friendConversationID: data.friendConversationID,
      }).sort({ createdAt: -1 });
      if (find_msg.receivers) {
        find_msg.receivers.map(async (it) => {
          const socket_ids = users.get(it.toString());
          const find_unseen_msg = await Chat.countDocuments({
            friendConversationID: data.friendConversationID,
            receiver: it,
          });
          data.unseen_msg_count = find_unseen_msg;
          if (socket_ids?.length) {
            socket_ids.map((it) => {
              socket.to(it).emit("msg-receive", data);
            });
          }
        });
      }
    }
  });

  socket.on("delete-msg", async (data) => {
    let { delete_key, deletetype, fileindex } = data;
    const socket_ids = users.get(data.userid);

    const find_msg = await Chat.findOne({ delete_key: delete_key }).populate(
      "friendConversationID"
    );
    if (find_msg) {
     
      await Chat.deleteOne({ _id: find_msg._id });
    
      if (socket_ids?.length) {
        socket_ids.map((it) => {
          find_msg.toObject();
          find_msg.userid = data.userid;
          socket.to(it).emit("delete-msg-receive", find_msg);
        });
      }
    }
  });

  socket.on("msg-seen", async (data) => {
    try {
      await Chat.updateOne(
        { _id: data?.msg_id },
        { $push: { seen_users: data?.seen_user } }
      );
    } catch (err) {
    }
  });

  socket.on("block-user", async (data) => {
    try {
      const socket_ids = users.get(data.user_id);

      if (socket_ids?.length) {
        socket_ids.map((it) => {
          socket.to(it).emit("block-user-receive", data);
        });
      }
  
    } catch (error) {
    }
  });

  socket.on("unblock-user", async (data) => {
    try {
      const { block_user_id, id, type } = data;
      const socket_ids = users.get(data.block_user_id);
      const find_friend = await friendConversation.findOne({
        _id: id,
      });

      find_friend.block_user = find_friend.block_user.filter(
        (id) => id.toString() !== block_user_id.toString()
      );

      find_friend.blocker_user = find_friend.blocker_user.filter(
        (id) => id.toString() !== req.userId.toString()
      );

      await find_friend.save();

      if (socket_ids?.length) {
        socket_ids.map((it) => {
          find_friend.toObject();

          socket.to(it).emit("block-user-receive", find_friend);
        });
      }
    } catch (error) {
    }
  });

  socket.on("msg-typing", async (data) => {
    const socket_ids = users.get(data.userid);

    if (socket_ids?.length) {
      socket_ids.map((it) => {
        socket.to(it).emit("msg-typing-receive", data);
      });
    }
  });

  let reciverss =[]

  socket.on("create-video-call-offer", async (data) => {
    let { userid, callLink, caller_id, room_id } = data;

    let create_call;
    let socket_ids = [];
    if (userid && callLink && caller_id) {
      try {
   
        const check_vedio_call_active = await Call.findOne({
          friendconversation_id: data?.friendconversation_id,
          callStatus: "in-progress",
        });
        if (check_vedio_call_active) {
          return socket.to(socket.id).emit("auto-join-call", {
            join: true,
            link: check_vedio_call_active?.callLink,
          });
        }
        const findfriendconversation = await friendConversation.findOne({
          _id: data?.friendconversation_id,
        });
        let receivers = [];
        if (findfriendconversation.customer_id?.toString() == caller_id) {
          receivers = [findfriendconversation.provider_id.toString()];
          if (findfriendconversation.sub_provider_id) {
            receivers.push(findfriendconversation.sub_provider_id.toString());
          }
        }
        if (findfriendconversation.provider_id?.toString() == caller_id) {
          receivers = [findfriendconversation.customer_id.toString()];
          if (findfriendconversation.sub_provider_id) {
            receivers.push(findfriendconversation.sub_provider_id.toString());
          }
        }
        if (findfriendconversation.sub_provider_id?.toString() == caller_id) {
          receivers = [
            findfriendconversation.provider_id.toString(),
            findfriendconversation.customer_id.toString(),
          ];
        }
        if (receivers.length) {
          reciverss = receivers
          receivers.map((it) => {
            let ids = users.get(it) ?? [];
            socket_ids = [...socket_ids, ...ids];
          });
        }

        if (!socket_ids.length) {
          const caller_user = users.get(caller_id)
          const call_ended = await Call.create({
            call_receivers: reciverss,
            friendconversation_id: findfriendconversation?._id,
            callLink,
            caller_id,
            room_id,
            callStatus: "ended",
          });
          
          caller_user?.map((it) => {
            io.to(it).emit("call-ended", {
            data: call_ended
           });

          })
        }
      
        create_call = await Call.create({
          call_receivers: receivers,
          friendconversation_id: findfriendconversation?._id,
          callLink,
          caller_id,
          room_id,
        });
      } catch (err) {
      }
    }
    
    if (socket_ids?.length) {
      socket_ids.map((it) => {
        socket.to(it).emit("video-call-offer-receive", {
          ...data,
          call_info: create_call,
        });
      });
    }
  });

  socket.on("video-call-offer-accept", async (data) => {
    let { call_id, status } = data;
    let create_call;
    if (call_id) {
      const find_call = await Call.findOne({ _id: call_id });
      if (find_call) {
        if (status)
          await Call.updateOne(
            { _id: call_id },
            {
              $set: {
                callStatus: "in-progress",
              },
            }
          );
      }
    }
  });

  socket.on("video-call-offer-reject", async (data) => {
    let { call_id, status } = data;
    let create_call;
    if (call_id) {
      const find_call = await Call.findOne({ _id: call_id });
      if (find_call) {
        await Call.updateOne(
          { _id: call_id },
          {
            $set: {
              callStatus: "reject",
            },
          }
        );

        const socket_ids = users.get(find_call?.caller_id.toString());

        if (socket_ids?.length) {
          socket_ids.map((it) => {
            socket.to(it).emit("video-call-reject-other-side", data);
          });
        }
      }
    }
  });

  socket.on("video-call-end", async (data) => {

    let { room_id, call_ended_user, call_end_both_side, duration, auto } = data;

    let finding_user = [];
    if (room_id) {
      const find_call = await Call.findOne({ room_id });
      if (find_call) {
        if (find_call.caller_id == call_ended_user) {
          finding_user = find_call.call_receivers.map((it) => it.toString());
        }
        if (
          find_call.call_receivers.length > 0 &&
          find_call.call_receivers.includes(call_ended_user)
        ) {
          finding_user = [find_call.caller_id.toString()];
        }
        let key = "no";
        if (find_call.callStatus == "in-progress") {
          key = "redirect";
        }
        if (call_end_both_side) {
          if (finding_user.length) {
            finding_user.forEach((val) => {
              const socket_ids = users.get(val);
              if (socket_ids?.length) {
                

                socket_ids.map((it) => {
                  io
                    .to(it)
                    .emit("video-call-end-other-side", { ...data, key });
                });
              }
            });
          }
        }
        await Call.updateOne(
          { room_id },
          {
            $set: {
              callStatus: "ended",
            },
          }
        );
        const updatedChat = await Chat.findOneAndUpdate(
          {
            friendConversationID: find_call.friendconversation_id,
            message_type: "call",
            callStatus: { $in: ["outgoing", "incoming"] },
          },
          {
            $set: {
              callStatus: auto != null && auto === "missed" ? "missed" : "ended",
              duration: duration ?? 0,
            },
          },
          {
            sort: { createdAt: -1 }, 
            new: true,               
          }
        );
        
        if (updatedChat) {
          const participants = [
            find_call.caller_id.toString(),
            ...find_call.call_receivers.map((u) => u.toString()),
          ];
  
          participants.forEach((userId) => {
            const socket_ids = users.get(userId);
            if (socket_ids?.length) {
              socket_ids.forEach((sid) => {
                io.to(sid).emit("chat-message-updated", updatedChat);
              });
            }
          });
        }

        
      }
    }
  });

  socket.on("notification-send", (data) => {
    const socket_ids = users.get(data.userid);
    if (socket_ids?.length) {
      socket_ids.map((it) => {
        socket.to(it).emit("notification-receive", data);
      });
    }
  });

  socket.on("disconnect", async () => {
    let userid;

    for (const [userId, userSocketIds] of users.entries()) {
      if (userSocketIds.includes(socket.id)) {
        userid = userId; 
        if (userSocketIds.length === 1) {
          await user.updateOne({ _id: userId }, { $set: { is_online: false } });
        }
        break; 
      }
    }

    if (!userid) return; 

    const find_user = await user.findOne({ _id: userid });

    let pipeline = [];
    if (find_user) {
      if (find_user.role === "provider") {
        pipeline = [
          {
            $match: { provider_id: new mongoose.Types.ObjectId(find_user._id) },
          },
          {
            $lookup: {
              from: "users",
              localField: "customer_id",
              foreignField: "_id",
              as: "friend",
            },
          },
          {
            $project: {
              friend: { $arrayElemAt: ["$friend", 0] },
              customer_id: 1,
              provider_id: 1,
            },
          },
        ];
      } else if (find_user.role === "customer") {
        pipeline = [
          {
            $match: { customer_id: new mongoose.Types.ObjectId(find_user._id) },
          },
          {
            $lookup: {
              from: "users",
              localField: "provider_id",
              foreignField: "_id",
              as: "friend",
            },
          },
          {
            $project: {
              friend: { $arrayElemAt: ["$friend", 0] },
              customer_id: 1,
              provider_id: 1,
            },
          },
        ];
      }

      users.delete(userid);
      let find_friend;
      if (pipeline.length) {
        find_friend = await friendConversation.aggregate(pipeline);
      }

      find_friend?.forEach((it) => {
        const socket_ids = users.get(it?.friend?._id.toString());

        if (socket_ids?.length) {
          socket_ids.forEach((sockt_id) => {
            socket.to(sockt_id).emit("ofline-users", {
              friendConversationID: it?._id,
              provider_id: it?.provider_id,
              customer_id: it?.customer_id,
              ofline_user: userid,
            });
          });
        }
      });
    }
  });

});

