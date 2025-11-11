const cron = require("node-cron");
const SubscriptionHistory = require("../models/SubscriptionHistory");
const moment = require("moment");
const user = require("../models/user");
const Transactions = require("../models/transaction");
const {
  generateCustomInvoiceId,
  createStripCharge,
} = require("../utils/helper");
const payout = require("../models/payout");
const Bank_account = require("../models/bank_account");
const SubscriptinoPlan = require("../models/subscription_Plan");
exports.defualtCron = () => {
  cron.schedule("0 0 * * *", async () => {
    const currentDate = moment();
    const expiredSubscriptions = await SubscriptionHistory.find({
      status: "active",
      expiry_date: { $lt: currentDate.format("YYYY-MM-DD") },
      history_key: "subscription",
    });
    if (expiredSubscriptions.length) {
      for (let subscription of expiredSubscriptions) {
        const finduser = await user.findOne({ _id: subscription.user_id });
        if (finduser) {
          let transactiondata = {};
          const find_subscription = await SubscriptinoPlan.findOne({
            _id: subscription?.plan_id,
          });
          if (find_subscription) {
            subscription.status = "expire";

            await subscription.save();

            finduser.total_exp_points +=
              finduser?.afterSubscriptionEarn_exp_point;
            let amount;
            if (find_subscription.plan_type == "monthly") {
              amount = find_subscription.amount.monthly;
            }
            if (find_subscription.plan_type == "yearly") {
              amount = find_subscription.amount.yearly;
            }

            transactiondata.subscription_plan_id = subscription?.plan_id;

            transactiondata.description = {
              en: "Subscripton plan Renueve",
              ar: "تم شراء خطة الاشتراك",
            };

            const charge = await createStripCharge(
              amount,
              finduser?.stripe_customer_id,
              card_id
            );

            if (!charge) {
              return;
            }
            const transaction_id = charge?.id || "mock_transaction_id";

            transactiondata = {
              key: "subscription",
              status: charge?.status == "succeeded" ? "completed" : "canceled",
              sender: subscription.user_id,
              payment_method: charge?.source?.object || "card",
              amount,
              transaction_id,

              ...transactiondata,
            };
            subscription.status = "active";
            await subscription.save();
            const create_Transaction_history = await Transactions.create(
              transactiondata
            );

            const find_level = await ExpriencePointSetting.findOne({
              point: { $gte: finduser?.afterSubscriptionEarn_exp_point },
            }).sort({ point: 1 });
            finduser.total_exp_points =
              finduser?.afterSubscriptionEarn_exp_point;
            finduser.exprience_level = find_level?.level;
            finduser.exprience_type = find_level?.account_type;
            finduser.is_subscription = false;
            await finduser.save();
          }
        }
      }
    }
  });

  cron.schedule("0 0 * * *", async () => {
    const currentDate = moment();
    const expiredSubscriptions = await SubscriptionHistory.find({
      status: "active",
      expiry_date: { $lt: currentDate.format("YYYY-MM-DD") },
      history_key: "promotion",
    });
    if (expiredSubscriptions.length) {
      for (let subscription of expiredSubscriptions) {
        subscription.status = "expire";
        await subscription.save();
      }
    }
  });
};
cron.schedule("0 0 * * 1", async () => {
  createPayouts();
});
const createPayouts = async () => {
  try {
    const find_user = await user.find({
      role: "provider",
      isActive: true,
      isDeleted: false,
    });
    const yesterdayEvening = moment().subtract(1, "days");

    if (find_user.length) {
      const payload = await Promise.all(
        find_user.map(async (it) => {
          const find_bank_account = await Bank_account.findOne({
            user_id: it?._id,
            status: "approved",
            is_primary: true,
          });
          if (find_bank_account) {
            const find_transaction = await Transactions.find({
              status: "completed",
              key: "other_transaction",
              release_date: { $exists: true },
              receiver: it._id,
              receiver_payout: false,
            });
            if (find_transaction.length) {
              const order_ids = find_transaction.map((val) => val._id);
              const total_amount = find_transaction.reduce((acum, val) => {
                return acum + val.total_earning_amount_to_provider;
              }, 0);

              const payout_to = yesterdayEvening.format("YYYY-MM-DD");
              const payout_from = find_transaction[0].release_date;
              await Transactions.updateMany(
                {
                  status: "completed",
                  key: "other_transaction",
                  release_date: { $exists: true },
                  receiver: it._id,
                  receiver_payout: false,
                },
                { $set: { receiver_payout: true } }
              );
              return {
                in_voice_id: generateCustomInvoiceId(),
                provider_id: it._id,
                total_orders: find_transaction.length,
                order_ids,
                total_amount,
                payout_to,
                payout_from,
                bank_id: find_bank_account?._id,
              };
            }
          }
        })
      );

      const validPayload = payload.filter(Boolean);

      if (validPayload.length) {
        await payout.insertMany(validPayload);
      }
    }
  } catch (error) {
    console.error("Error creating payouts:", error);
  }
};
