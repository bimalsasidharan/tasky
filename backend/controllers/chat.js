const mongoose = require("mongoose");
const Chat = require("../models/chat");
const friendConversation = require("../models/friendConversation");
const user = require("../models/user");
const JobModel = require("../models/job");

exports.createChat = async (req, res) => {
  try {
    const { customer_id, provider_id, receiver, message, job_id, delete_key,
      message_type,       
      callType,    
      callStatus,  
      duration, 
    } =
      req.body;
    let media, media_name;
    media = req?.files?.map((it) => it.path);
    media_name = req?.files?.map((it) => it.filename);
    const find_job = await JobModel.findOne({ _id: job_id });

    if (find_job) {
    }

    let find_conversation = await friendConversation.findOne({
      customer_id,
      provider_id,
      job_id,
    });
    if (!find_conversation) {
      let create_cht = {
        customer_id,
        provider_id,
        job_id,
      };
      if (find_job?.assign_sub_provider) {
        create_cht = {
          ...create_cht,
          sub_provider_id: find_job?.assign_sub_provider,
          sub_provider_assign_date: new Date(Date.now()),
        };
      }
      const createFriendConversation = await friendConversation.create(
        create_cht
      );
      find_conversation = createFriendConversation;
    }

    let receivers = [];
    if (find_conversation.customer_id?.toString() == req.userId?.toString()) {
      receivers = [find_conversation.provider_id];
      if (find_conversation?.sub_provider_id) {
        receivers.push(find_conversation?.sub_provider_id);
      }
    }
    if (find_conversation.provider_id?.toString() == req.userId?.toString()) {
      receivers = [find_conversation.customer_id];
      if (find_conversation?.sub_provider_id) {
        receivers.push(find_conversation?.sub_provider_id);
      }
    }
    if (
      find_conversation?.sub_provider_id?.toString() == req.userId?.toString()
    ) {
      receivers = [
        find_conversation.customer_id,
        find_conversation?.provider_id,
      ];
    }


    const createChatMessage = await Chat.create({
      sender: req.userId,
      receivers: receivers,
      message,
      media,
      media_name,
      friendConversationID: find_conversation._id,
      delete_key,
      message_type: message_type || "text", 
      callType: message_type === "call" ? callType : undefined,
      callStatus: message_type === "call" ? callStatus : undefined,
      duration: message_type === "call" ? duration : undefined,
    });

    const find_chat = await Chat.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(createChatMessage._id),
        },
      },

      {
        $lookup: {
          from: "users",
          localField: "sender",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
                profilePic: 1,
                is_online: 1,
              },
            },
          ],
          as: "receiverdata",
        },
      },
      {
        $lookup: {
          from: "friendconversations",
          localField: "friendConversationID",
          foreignField: "_id",
          as: "friendConversation",
        },
      },
      {
        $project: {
         
          is_me: {
            $in: [new mongoose.Types.ObjectId(req.userId), "$receivers"],
          },
          message: 1,
          media: {
            $map: {
              input: { $range: [0, { $size: "$media" }] },
              as: "index",
              in: {
                name: { $arrayElemAt: ["$media_name", "$$index"] },

                downloadLink: { $arrayElemAt: ["$media", "$$index"] },
              },
            },
          },
          delete_key: 1,
          message_type:1,
          callType:1,
          callStatus:1,
          friendConversationID: 1,
          friendConversation: { $arrayElemAt: ["$friendConversation", 0] },
          receiver: 1,
          sender: 1,
          createdAt: 1,
          receiverdata: { $arrayElemAt: ["$receiverdata", 0] },
        },
      },
    ]);
    res.status(201).send({
      status: true,
      message: "message create successfully",
      data: find_chat.length ? find_chat[0] : {},
    });
  } catch (err) {
    res.status(501).send({
      message: err.message,
      status: false,
    });
  }
};

exports.getChatUserList = async (req, res) => {
  try {
    const { search } = req.query;
    const language = req.get("Language");

    const filter = {};
    let searchFilter = {},
      pipeline = [
        {
          $match: filter,
        },
        {
          $lookup: {
            from: "jobs",
            localField: "job_id",
            foreignField: "_id",
            pipeline: [
              {
                $lookup: {
                  from: "subcategories",
                  localField: "subcategory",
                  foreignField: "_id",
                  pipeline: [
                    {
                      $unwind: "$content",
                    },
                    {
                      $match: {
                        "content.language_Id": language,
                      },
                    },
                    {
                      $project: {
                        Name: "$content.name",
                      },
                    },
                  ],
                  as: "subcategory",
                },
              },
              {
                $unwind: "$subcategory",
              },
              {
                $lookup: {
                  from: "categories",
                  localField: "category",
                  foreignField: "_id",
                  pipeline: [
                    {
                      $unwind: "$content",
                    },
                    {
                      $match: {
                        "content.language_Id": language,
                      },
                    },
                    {
                      $project: {
                        Name: "$content.name",
                      },
                    },
                  ],
                  as: "category",
                },
              },
              {
                $unwind: "$category",
              },
              {
                $project: {
                  category: 1,
                  subcategory: 1,
                  job_id: 1,
                },
              },
            ],
            as: "jobs",
          },
        },
        {
          $lookup: {
            from: "chats",
            localField: "_id",
            foreignField: "friendConversationID",
            pipeline: [
              {
                $sort: {
                  createdAt: -1,
                },
              },
              {
                $limit: 1,
              },

              {
                $project: {
                  message: {
                    $cond: {
                      if: {
                        $and: [
                          { $eq: ["$message", ""] },
                          { $gt: [{ $size: "$media" }, 0] },
                        ],
                      },
                      then: "Photo",
                      else: "$message",
                    },
                  },
                  is_Seen: 1,
                  createdAt: 1,
                
                },
              },
            ],
            as: "lastmsg",
          },
        },
        {
          $addFields: {
            lastmsg_date: { $arrayElemAt: ["$lastmsg.createdAt", 0] },
          },
        },
        {
          $addFields: {
            msg_seen: {
              $not: {
                $in: [
                  new mongoose.Types.ObjectId(req.userId),
                  {
                    $cond: {
                      if: { $eq: [{ $type: "$seen_users" }, "array"] },
                      then: "$seen_users",
                      else: [],
                    },
                  },
                ],
              },
            },
          },
        },
        {
          $lookup: {
            from: "chats",
            localField: "_id",
            foreignField: "friendConversationID",
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      {
                        $in: [
                          new mongoose.Types.ObjectId(req.userId),
                          "$receivers",
                        ],
                      },
                 
                      {
                        $not: {
                          $in: [
                            new mongoose.Types.ObjectId(req.userId),
                            {
                              $cond: {
                                if: {
                                  $eq: [{ $type: "$seen_users" }, "array"],
                                },
                                then: "$seen_users",
                                else: [],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              },
              {
                $count: "count_unseen_message",
              },
            ],
            as: "unseen_msg_count",
          },
        },
        {
          $sort: {
            lastmsg_date: -1,
          },
        },
     
      ];

    if (
      req.userdata.sub_role == "sub-provider" &&
      req.userdata.role == "provider"
    ) {
      filter.sub_provider_id = new mongoose.Types.ObjectId(req.userId);
      pipeline.push({
        $lookup: {
          from: "users",
          localField: "customer_id",
          foreignField: "_id",

          pipeline: [
            {
              $project: {
                fullName: 1,
                profilePic: 1,
                exprience_level: 1,
                exprience_type: 1,
                is_online: 1,
              },
            },
          ],
          as: "friend",
        },
      });
    }

    if (
      req.userdata.sub_role != "sub-provider" &&
      req.userdata.role == "provider"
    ) {
      filter.provider_id = new mongoose.Types.ObjectId(req.userId);
      pipeline.push({
        $lookup: {
          from: "users",
          localField: "customer_id",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
                profilePic: 1,
                exprience_level: 1,
                exprience_type: 1,
                is_online: 1,
              },
            },
          ],
          as: "friend",
        },
      });
    }
    if (req.userdata.role == "customer") {
      filter.customer_id = new mongoose.Types.ObjectId(req.userId);
      pipeline.push(
        {
          $lookup: {
            from: "users",
            localField: "provider_id",
            foreignField: "_id",
            pipeline: [
              {
                $project: {
                  fullName: 1,
                  profilePic: 1,
                  exprience_level: 1,
                  exprience_type: 1,
                  is_online: 1,
                },
              },
            ],
            as: "friend",
          },
        }
     
      );
    }
    if (search !== "undefined" && search !== "") {
      searchFilter["friend.fullName"] = { $regex: search, $options: "i" };
      pipeline.push({
        $match: searchFilter,
      });
    }

    pipeline.push({
      $project: {
        friend: {
          $arrayElemAt: ["$friend", 0],
        },
        jobs: {
          $arrayElemAt: ["$jobs", 0],
        },
        lastmsg: { $arrayElemAt: ["$lastmsg", 0] },
        customer_id: 1,
        provider_id: 1,
        unseen_msg_count: {
          $cond: {
            if: {
              $gt: [{ $size: ["$unseen_msg_count"] }, 0],
            },
            then: { $arrayElemAt: ["$unseen_msg_count", 0] },
            else: { count_unseen_message: 0 },
          },
        },
        block_user: 1,
        blocker_user: 1,
      },
    });

    const fetch_friendList = await friendConversation.aggregate(pipeline);


    res.status(201).send({
      status: true,
      message: "data fetch successfully",
      data: fetch_friendList,
    });
  } catch (err) {
    res.status(501).send({
      message: err.message,
      status: false,
    });
  }
};

exports.get_messages = async (req, res) => {
  try {
    const {
      page,
      limit,
      customer_id,
      provider_id,
      job_id,
      friendConversationID, 
      receiver_id,
    } = req.query;
    const skip = (page - 1) * limit;
    let find_conversation = await friendConversation.findOne({
      customer_id,
      provider_id,
      job_id,
    });

    const find_message = await Chat.aggregate([
      {
        $match: {
          friendConversationID: new mongoose.Types.ObjectId(
            friendConversationID ? friendConversationID : find_conversation?._id
          ),
        },
      },
      {
        $addFields: {
          receiver_id: {
            $cond: {
              if: { $eq: ["$sender", new mongoose.Types.ObjectId(req.userId)] },
              then: "$receivers",
              else: {
                $cond: {
                  if: {
                    $in: [
                      new mongoose.Types.ObjectId(req.userId),
                      { $ifNull: ["$receivers", []] },
                    ],
                  },
                  then: "$sender",
                  else: "",
                },
               
              },
            },
          },
        },
      },

      {
        $lookup: {
          from: "users",
          localField: "receiver_id",
          foreignField: "_id",
          pipeline: [
            {
              $project: {
                fullName: 1,
                profilePic: 1,
                is_online: 1,
              },
            },
          ],
          as: "receiverdata",
        },
      },
   
      {
        $sort: {
          createdAt: 1,
        },
      },
      {
        $project: {
          is_me: {
            $eq: ["$sender", new mongoose.Types.ObjectId(req.userId)],
          },
          message: 1,
          media: {
            $map: {
              input: { $range: [0, { $size: "$media" }] },
              as: "index",
              in: {
                name: { $arrayElemAt: ["$media_name", "$$index"] },

                downloadLink: { $arrayElemAt: ["$media", "$$index"] },
              },
            },
          },
          delete_key: 1,
          receiverdata: { $arrayElemAt: ["$receiverdata", 0] },
          friendConversationID: 1,
          receiver_id: 1,
          friendConversation: 1,
          createdAt: 1,
          download_links: 1,
          message_type:1,
          callType:1,
          callStatus:1,
          duration: 1
        },
      },
    ]);

    await Chat.updateMany(
      {
        friendConversationID: friendConversationID
          ? friendConversationID
          : find_conversation?._id,
        receivers: { $in: [req.userId] },
      },
      {
        $push: { seen_users: req.userId },
      }
    );
    let check_receiver_online;
    if (receiver_id) {
      check_receiver_online = await user
        .findOne({ _id: new mongoose.Types.ObjectId(receiver_id) })
        .select("is_online");
    }

    let conversationUser = await friendConversation.findOne({
      _id: friendConversationID 
    }).select("block_user blocker_user");
    

    res.status(201).send({
      status: true,
      data: find_message,
      check_receiver_online,
      friendConversationID:  find_conversation?._id || "",
      // block_user: find_conversation ?? conversationUser?.block_user || [],
      // blocker_user: find_conversation ?? conversationUser?.blocker_user || [],
      block_user: find_conversation?.block_user || conversationUser?.block_user || [],
      blocker_user: find_conversation?.blocker_user || conversationUser?.blocker_user || [],
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.getOnlineuser = async (req, res) => {
  try {
    let pipeline = [];
    if (req.query?.role == "provider") {
      pipeline = [
        {
          $match: {
            provider_id: new mongoose.Types.ObjectId(req.query.userid),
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
    if (req.query?.role == "customer") {
      pipeline = [
        {
          $match: {
            customer_id: new mongoose.Types.ObjectId(req.query.userid),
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
    res.send({
      data: find_friend,
    });
  } catch (error) {
    res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};

exports.blockUser = async (req, res) => {
  try {
    const { block_user_id, id, type } = req.body;

    const find_friend = await friendConversation.findOne({
      _id: id,
    });

    if (!find_friend) {
      return res.status(404).send({
        status: false,
        message: "Conversation not found",
      });
    }

    if (type === "block") {
      if (!find_friend.block_user.includes(block_user_id)) {
        find_friend.block_user.push(block_user_id);
      }

      if (!find_friend.blocker_user.includes(req.userId)) {
        find_friend.blocker_user.push(req.userId);
      }

      await find_friend.save();

      return res.send({
        data: find_friend,
        message: "Chat blocked successfully",
      });
    } else if (type === "unblock") {
      find_friend.block_user = find_friend.block_user.filter(
        (id) => id.toString() !== block_user_id.toString()
      );

      find_friend.blocker_user = find_friend.blocker_user.filter(
        (id) => id.toString() !== req.userId.toString()
      );

      await find_friend.save();

      return res.send({
        data: find_friend,
        message: "Chat unblocked successfully",
      });
    } else {
      return res.status(400).send({
        status: false,
        message: 'Invalid action type. Use "block" or "unblock".',
      });
    }
  } catch (error) {
    return res.status(501).send({
      status: false,
      message: error.message,
    });
  }
};
