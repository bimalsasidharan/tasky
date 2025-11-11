export const BASEURL = process.env.NEXT_PUBLIC_BACKEND_URL;
export const FRONTEND_URL = "http://192.168.235.245:5173";
export const apis = {
  // Auth apis
  LOGIN: `/user/login`,
  SIGNUP: `user/signup`,
  CONTACTVERIFICATION: `user/verify-contact`,
  RESETPASSWORD: `user/reset-password`,
  FORGOTPASSWORD: `user/forgot-password`,
  UPDATEPASSWORD: `user/update-password`,
  VERIFYRESETOTP: `user/verify-reset-otp`,
  EMAIL_EDIT: `user/email-edit`,
  RESENDOTP: `user/resend-otp`,
  GETUSERPROFILE: `user/profile`,
  UPDATEPROFILE: `user/profile`,
  UPDATE_SETTINGS: `user/settings`,
  ACCOUNT_DELETE: "user/account-delete",
  GETUSER_BUSSINESS_INFO: `user/bussiness/get-info`,
  UPDATE_PERSNOL_INFO: `user/bussiness/update-persnol-info`,
  ADD_BUSSINESS_INFO: `user/bussiness/add-bussiness-info`,
  ADD_ABOUT_INFO: `user/bussiness/add-about`,
  ADD_SERVICE_INFO: `user/bussiness/add-service`,
  ADD_CONTACTPERSON_INFO: `user/bussiness/add-contact-person`,
  FETCH_CATEGORY: `user/category/fetchCategoryForSiteUsers`,
  GET_CATEGORY: `user/category/getcategory`,

  FETCH_SUBCATEGORY: `user/category/fetchSubCategoryForSiteUsers`,
  GETFOOTERTEXT: "user/footer/getfooterText",
  //CMS APIS
  FETCH_TERMS: `cms/get-all-frontend`,
  FETCH_TERM_DETAIL: `cms/front`,
  GET_ABOUTCONTENT: `user/about/content`,

  //SOCIAL LOGIN
  SOCIAL_GOOGLE_LOGIN: `/user/oauth/google`,
  SOCIAL_FACEBOOK_LOGIN: `/user/oauth/facebook`,

  //SWITCH PROFILE
  SWITCH_PROFILE: `user/switch-profile`,

  // Get language
  GETLANGUAGE: `user/site/languages`,
  // GETHOMEPAGE_DATA: `user/site/getDynamicData`,
  GETHOMEPAGE_DATA: `user/site/get-site-content`,
  GETAboutPAGE_DATA: `about/get-content`,
  GETTEAM_DATA: `admin/team/get-allteam-forsite`,

  //Home & support
  CONTACT_US: `contact-us/contactus`,
  CONTACT_US_DETAILS: `admin/contact/get-contact-detail`,
  GET_FAQS: `faq/all-frontend`,

  // Regestration Content Apis
  GETAUTHCONTENT: `regestration-text/get-section`,
  GETAUTHIMAGES: `regestration-text/getone-image/front`,

  GET_FOOTER_LINKS: `admin/footer/get-footerlink`,

  // Prefixe
  ALL_SETTINGS: `setting/all/prefix/frontend`,

  // service provider
  GET_SINGLE_CATEGORY: "user/category/get-one",
  GET_ALL_SERVICE_PROVIDER: "user/get-serviceporvider",
  GET_SERVICE_PROVIDER_DETAILS: "user/get-one-serviceporvider",

  // job
  GET_JOB_CATEGORY: `jobs/category`,
  GET_JOB_SUBCATEGORY: `jobs/sub-category`,
  CREATE_JOB_POST: `jobs/create`,
  EDIT_JOB_POST: `jobs/edit`,
  GET_JOBS_SUBMITTED: "jobs/get",
  GET_SINGLE_JOB: `jobs/get-single`,
  GET_SINGLE_JOB_FOR_CHAT: "jobs/get-single/for-chat",

  GET_JOB_DETAILS: `jobs/get-details`,
  DELETE_JOB_POST: `jobs/delete`,
  GET_REFRAL_ACCOUNTS: `user/referal`,
  GET_JOB_FOR_PROVIDER: `jobs/get-job-for-provider`,
  GET_SINGLE_JOB_FOR_PROVIDER: `jobs/get-single-job-for-provider`,
  SUBMIT_BID: `jobs/bid-submit`,
  EDIT_BID: `jobs/bid/edit`,
  REJECT_JOB: `jobs/reject`,
  ACCPECT_REJECT_JOB_BID: `jobs/bid-accept-reject`,
  GET_ALL_SUB_SERVICE_PROVIDER_FOR_JOB: `jobs/sub-service-provider/get-all`,
  ASSING_JOB: `jobs/job-assign`,
  GET_JOB_CATEGORY_FOR_FILTER: `jobs/category-for-filter`,
  GET_JOB_SUB_CATEGORY_FOR_FILTER: `jobs/subcategorycategory-for-filter`,
  JOB_COMPLETE_CANCELED: `jobs/job-cancel-complete`,
  CREATE_REVIEW: `jobs/create-review`,
  CREATE_MILESTONE: `jobs/create-milestone`,
  CHANGE_MILESTONE_STATUS: `jobs/update-milestone-status`,
  ADD_MORE_TASK: `jobs/create-add-more-task`,
  EDIT_MORE_TASK: `jobs/edit-add-more-task`,
  DELETE_MORE_TASK: `jobs/delete-add-more-task`,
  UPDATE_TASK_STATUS: `jobs/update-task-status`,
  // countries
  GET_ALL_COUNTRIES: `country/get-all-countries`,

  // notifications
  GET_ALL_NOTIFICATION: `user/get-all/notification`,

  // api for subscription plan
  SUBSCRIPTION_PLAN: `user/fetch/subscription-plan`,

  // create subription plan api
  CREATE_SUBSCRIPTION_PLAN: `user/create-subscription-plan`,

  // Api for Fetch User Plan
  GET_PROMOTION_PLAN: `user/fetch/promotion-plan`,

  // Amount funding Api

  CREATE_AMOUNT_FUND: "jobs/amount-funded",

  // Api for get all transaction

  GET_ALL_TRANSACTION: `transaction/get-all-transaction`,

  //Api for get all earning
  GET_ALL_EARNING: `transaction/get-all-earnings`,

  // api for Dashboard data

  FETCH_DASHBOARD_DATA: `user/provider/dashboard-details`,

  //api for graph data
  FETCH_GRAPH_DATA: `user/provider/dashboard-graph-details`,

  // api for get friend list
  GET_FRIEND_LIST: `chat/get-friend-list`,
  GET_MESSAGES: `chat/get-messages`,
  CREATE_MESSAGE: `chat/create-message`,
  CHECK_PROCESS_CALL: `chat/check/process-call`,
  BLOCK_USER: "chat/block/user",

  // api for get festure Services
  GET_FEATURES_SERVICE: `user/home/feature-provider`,

  // api for access vedio call
  ACCESS_VEDIO_CALL: `user/video_call/access`,

  REQUEST_TO_FUND_AMOUNT: `jobs/request/fund`,
  PAYMENT_RELEASE: `jobs/payment/release`,
  GET_NOTIFICATION_COUNT: `user/notification/count`,

  //api create / add bank account
  CREATE_BANK_ACCOUNT: `user/create/bank-account`,

  // api for get all bank account
  GET_ALL_BANK_ACCOUNT: `user/all_accounts/bank-account`,

  //api for remove bank account
  REMOVE_BANK_ACCOUNT: `user/remove/bank-account`,

  //api for update BAnk Account
  UPDATE_BANK_ACCOUNT: `user/update/bank-account`,

  // api for set primary account
  SET_PRIMARY_ACCOUNT: `user/primary/bank-account`,

  // api for upcomming payouts
  GET_UPCOMONG_PAYOUTS: `transaction/get-all-upcommint-payouts`,

  // api for get all payouts
  GET_ALL_PAYOUTS: `transaction/all-payouts`,

  // export api for upcoming payouts
  EXPORT_UPCOMING_PAYOUT: `transaction/get-all-upcommint-payouts/export`,
  EXPORT_ALL_TRASACTION_EXPORT: `transaction/get-all-transaction/export`,
  // export api for comnplete payouts
  EXPOR_ALL_EARNINGS_EXPORT: `transaction/get-all-earnings/exports`,

  EXPORT_COMPLETE_PAYOUT: `transaction/all-payouts/export`,
  CREATE_SUB_PROVIDER: `user/sub-servicprovider/add`,
  GET_ALL_SUB_SERVICE_PROVIDER: `user/get-all/sub-servicprovider`,

  UPDATE_SUB_SERVICE_PROVIDER: `user/sub-servicprovider/update`,

  DELETE_SUB_PROVIDER: `user/sub-servicprovider/delete`,

  VIEW_SINGLE_SUB_PROVIDER: `user/sub-servicprovider`,
  CHANGE_STATUS_SUB_PROVIDER: `user/change-status/sub-servicprovider`,

  // Card Add
  CARD_ADD: `user/card/add`,
  GET_CARDS: `user/card/get-all`,
  DELETE_CARD: `user/card/delete`,

  //MEDIA DOWNLOAD
  MEDIA_DOWNLOAD: `user/file/media/download`,

  GET_SINGLE_BIDINSIGHT: `user/provider/get-single/bid-insight`,
  GET_ALL_BIDINSIGHT: `user/provider/get-all/bid-insight`,
  GET_PROFILE_REACH: `user/provider/profile-reach`,
  GET_REVIEW_BY_RATING_NUMBER: `jobs/ger-review/by/rating-number`,

  GET_ALL_CATEGORY: `user/get/all/category-with-subcategory`,
};
