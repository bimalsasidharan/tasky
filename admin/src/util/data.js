import ViewAllSubscription from "../components/subscription_plan/ViewAllSubscription";
import {
  Dashboard,
  Settings,
  SystemManagement,
  Seeker,
  Users,
  CustomerManagement,
  VendorManagement,
  SubAdminManagement,
  ProductManagement,
  WarehouseManagement,
  Taxes,
  Groups,
  GroupTesting,
  Rating,
  Category,
  Job,
  Transactions,
  Enquiry
} from "./Svg";

export const menu = [
  {
    name: "Dashboard",
    path: "/",
    Svg: Dashboard,
    subMenu: [],
    highlight: ["/my-profile", "/change-password"],
    subHighlight: [],
    key: "1",
  },

  {
    name: "Users",
    Svg: Users,
    subMenu: [
      {
        name: "Customers",
        path: "/customers",
        highlight: ["/customer/add"],
        subHighlight: [
          "/customer/view",
          "/customer/edit",
          "/customer/changepassword",
        ],
        key: "2",
        subMenu: [],
      },
      {
        name: "Service Providers",
        path: "/serviceprovider",
        highlight: ["/serviceprovider/add", "/serviceprovider/sub-provider/"],
        subHighlight: [
          "/serviceprovider/edit",
          "/serviceprovider/sub-provider/",
        ],
        key: "3",
        subMenu: [],
      },
   
    ],
    highlight: [
      "/setting/prefix/Payment",
      "/system-images/add",
      "/country/add",
    ],
    subHighlight: [
      "/system-images/edit",
      "/seo-page/edit",
      "/country/edit",
      "/cities",
      "/taxes",
    ],
  },



  {
    name: "System Management",
    Svg: SystemManagement,
    subMenu: [
      {
        name: "Cms Pages",
        path: "/cms",
        highlight: ["/cms/add"],
        subHighlight: ["/cms/view", "/cms/edit"],
        key: "12_1",
        subMenu: [],
      },

      {
        name: "Email Templates",
        path: "/email-template",
        highlight: ["/email-template/add"],
        subHighlight: ["/email-template/edit"],
        key: "12_20",
        subMenu: [],
      },
      {
        name: "Email Logs",
        path: "/email-logs",
        highlight: [],
        subHighlight: [],
        key: "12_30",
        subMenu: [],
      },
    
      {
        name: "Notification Templates",
        path: "/notification-template",
        highlight: ["/notification-template/add"],
        subHighlight: ["/notification-template/edit"],
        key: "12_20",
        subMenu: [],
      },
      {
        name: "Experience Point Setting",
        Svg: Job,
        path: "/exprience-point-setting",
        subMenu: [],
        highlight: ["/exprience-point-setting", "/exprience-point-setting"],
        subHighlight: ["/exprience-point-setting", "/exprience-point-setting"],
      },

      {
        name: "XP Point Setting",
        Svg: Job,
        path: "/xp-point-setting",
        subMenu: [],
        highlight: ["/xp-point-setting", "/xp-point-setting"],
        subHighlight: ["/xp-point-setting", "/xp-point-setting"],
      },

    

      {
        name: "FAQs",
        path: "/faq",
        highlight: ["/faq/add"],
        subHighlight: ["/faq/edit", "/faq/view"],
        key: "12_40",
        subMenu: [],
      },
    

      {
        name: "About Us",
        path: "/about",
        highlight: [],
        subHighlight: [],
        key: "12_201",
        subMenu: [
          {
            name: "About Management",
            path: "/about",
            highlight: ["/about/add"],
            subHighlight: ["/about/edit", "/about/view"],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "Our Team",
            path: "/our-team",
            highlight: ["/our-team/add", "/add-team"],
            subHighlight: ["/our-team/edit", "/our-team/view"],
            key: "12_40",
            subMenu: [],
          },
        ],
      },

      {
        name: "How It's Work",
        path: "/how",
        highlight: [],
        subHighlight: [],
        key: "12_201",
        subMenu: [
          {
            name: "Customer",
            path: "/how-works/get/customer",
            highlight: ["/how-works/get/customer"],
            subHighlight: [],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "Provider",
            path: "/how-works/get/provider",
            highlight: [],
            subHighlight: [],
            key: "12_41",
            subMenu: [],
          },
        ],
      },
      {
        name: "Become a Tasker",
        path: "/how",
        highlight: [],
        subHighlight: [],
        key: "12_201",
        subMenu: [
          {
            name: "Become a Tasker",
            path: "/become-tasker",
            highlight: ["/become-tasker"],
            subHighlight: [],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "Flexible work",
            path: "/become-task/flexible-work",
            highlight: [],
            subHighlight: [],
            key: "12_41",
            subMenu: [],
          },
          {
            name: "What is Tasky",
            path: "/become-task/what_tasky",
            highlight: [],
            subHighlight: [],
            key: "12_41",
            subMenu: [],
          },
          {
            name: "Getting Started",
            path: "/become-task/getting-started",
            highlight: [],
            subHighlight: [],
            key: "12_41",
            subMenu: [],
          },
        ],
      },
      {
        name: "Registration Content",
        path: "/auth-content",
        highlight: [],
        subHighlight: [],
        key: "12_201",
        subMenu: [
          {
            name: "Login Content",
            path: "/auth-content-view/login",
            highlight: ["/auth-content", "/auth-content-add/login"],
            subHighlight: [
              "/auth-content-view/login",
              "/auth-content-view/login",
            ],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "Signup Content",
            path: "/auth-content-view/signup",
            highlight: ["/auth-content"],
            subHighlight: [
              "/auth-content-view/signup",
              "/auth-content-view/signup",
            ],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "Role Content",
            path: "/auth-content-view/role",
            highlight: ["/auth-content"],
            subHighlight: [
              "/auth-content-view/role",
              "/auth-content-view/role",
            ],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "OTP Content",
            path: "/auth-content-view/otp",
            highlight: ["/auth-content"],
            subHighlight: ["/auth-content-view/otp", "/auth-content-view/otp"],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "Reset Password Content",
            path: "/auth-content-view/resetpassword",
            highlight: ["/auth-content"],
            subHighlight: [
              "/auth-content-view/resetpassword",
              "/auth-content-view/resetpassword",
            ],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "Forgot Password Content",
            path: "/auth-content-view/forgotpassword",
            highlight: ["/auth-content"],
            subHighlight: [
              "/auth-content-view/forgotpassword",
              "/auth-content-view/forgotpassword",
            ],
            key: "12_40",
            subMenu: [],
          },
          {
            name: "All Images",
            path: "/auth-content-images/view",
            highlight: ["/auth-content", "/auth-content-images/edit/login"],
            subHighlight: [
              "/auth-content-images/view",
              "/auth-content-images/view",
            ],
            key: "12_40",
            subMenu: [],
          },
        ],
      },

     
    ],
    highlight: [
      "/setting/prefix/Payment",
      "/system-images/add",
      "/country/add",
    ],
    subHighlight: [
      "/system-images/edit",
      "/seo-page/edit",
      "/country/edit",
      "/cities",
      "/taxes",
    ],
    key: "12",
  },

  {
    name: "Home Page Management",
    Svg: SystemManagement,
    subMenu: [
      {
        name: "Home Introduction",
        path: "/home-intro",
        highlight: ["/home-intro"],
        subHighlight: ["/cms/view", "/cms/edit"],
        key: "12_1",
        subMenu: [],
      },

      {
        name: "Popular Services",
        path: "/popular-service-head",
        highlight: ["/popular-service-head"],
        subHighlight: ["/popular-service-head"],
        key: "12_20",
        subMenu: [],
      },
      {
        name: "Services",
        path: "/service-head",
        highlight: ["/service-head"],
        subHighlight: ["/service-head"],
        key: "12_20",
        subMenu: [],
      },
      {
        name: "Featured Service Provider",
        path: "/featured-service-provider",
        highlight: ["/service-head"],
        subHighlight: ["/service-head"],
        key: "12_20",
        subMenu: [],
      },
      {
        name: "Why Choose Us",
        path: "/why-choose",
        highlight: [],
        subHighlight: [],
        key: "12_30",
        subMenu: [],
      },
      {
        name: "How Does it Work",
        path: "/how-does",
        highlight: ["/how-does"],
        subHighlight: ["/how-does/edit", "/how-does/view"],
        key: "12_40",
        subMenu: [],
      },
      {
        name: "Refer Earn",
        path: "/refer-earn",
        highlight: ["/refer-earn"],
        subHighlight: ["/refer-earn/edit", "/refer-earn/view"],
        key: "12_40",
        subMenu: [],
      },

      {
        name: "Our Client Headings",
        path: "/our-client-headings",
        highlight: ["/our-client-headings"],
        subHighlight: ["/our-client-headings"],
        key: "12_40",
        subMenu: [],
      },

      {
        name: "Testimonials",
        path: "/testimonial",
        highlight: ["/testimonial"],
        subHighlight: ["/testimonial/edit"],
        key: "12_40",
        subMenu: [],
      },

 
    ],
    highlight: [
      "/setting/prefix/Payment",
      "/system-images/add",
      "/country/add",
    ],
    subHighlight: [
      "/system-images/edit",
      "/seo-page/edit",
      "/country/edit",
      "/cities",
      "/taxes",
    ],
    key: "12",
  },

  {
    name: "Category",
    Svg: Category,
    path: "/category",
    subMenu: [],
    highlight: ["/category", "/category/add"],
    subHighlight: ["/category/add", "/category/edit"],
  },

  {
    name: "Settings",
    Svg: Settings,
    subMenu: [
      {
        name: "Site Setting",
        path: "/setting/prefix/Site",
        highlight: [],
        subHighlight: [],
        subMenu: [],
        key: "13_2",
      },
      {
        name: "Reading Setting",
        path: "/setting/prefix/Reading",
        key: "13_3",
        highlight: [],
        subHighlight: [],
        subMenu: [],
      },
      {
        name: "Social Setting",
        path: "/setting/prefix/Social",
        key: "13_4",
        highlight: [],
        subHighlight: [],
        subMenu: [],
      },
      {
        name: "Contact Setting",
        path: "/setting/prefix/Contact",
        key: "13_5",
        highlight: [],
        subHighlight: [],
        subMenu: [],
      },
     
      {
        name: "Filter Setting",
        path: "/setting/prefix/Filter",
        key: "13_5",
        highlight: [],
        subHighlight: [],
        subMenu: [],
      },
      {
        name: "Miles Setting",
        path: "/setting/prefix/Miles",
        key: "13_5",
        highlight: [],
        subHighlight: [],
        subMenu: [],
      },
      {
        name: "Commission Setting",
        path: "/setting/prefix/Commission",
        key: "13_5",
        highlight: [],
        subHighlight: [],
        subMenu: [],
      },
      {
        name: "FooterText",
        path: "/footer-text",
        highlight: ["/footer-text/add"],
        subHighlight: ["/footer-text/edit", "/footer-text/view"],
        key: "12_40",
        subMenu: [],
      },
      {
        name: "NDA Description",
        path: "/nda-text/NDA",
        highlight: ["/nda-text"],
        subHighlight: ["/nda-text", "/nda-text"],
        key: "12_40",
        subMenu: [],
      },
      {
        name: "Additional Task Discount",
        path: "/setting/prefix/Additional_Task",
        highlight: ["/nda-text"],
        subHighlight: ["/nda-text", "/nda-text"],
        key: "12_40",
        subMenu: [],
      },
    ],
    highlight: ["/setting", "/setting/add", "/employee-count/add"],
    subHighlight: ["/setting/edit", "/employee-count/edit"],
    key: "13",
  },

  {
    name: "Rating & Reviews",
    Svg: Rating,
    path: "/rating-reviews",
    subMenu: [],
    highlight: ["/rating-reviews", "/rating-reviews"],
    subHighlight: ["/rating-reviews", "/rating-reviews"],
  },
  {
    name: "Jobs",
    Svg: Job,
    path: "/jobs",
    subMenu: [],
    highlight: ["/jobs", "/jobs"],
    subHighlight: ["/jobs", "/jobs"],
  },
  {
    name: "Enquiry",
    Svg: Enquiry,
    path: "/enquiry",
    subMenu: [],
    highlight: ["/enquiry", "/enquiry/view"],
    subHighlight: ["/enquiry/view"],
  },

  {
    name: "Manage Subscription",
    Svg: SystemManagement,
    subMenu: [
      {
        name: "Subscription Plans",
        Svg: Job,
        path: "/view-subscription-plan",
        subMenu: [],
        highlight: ["/view-subscription-plan", "/view-subscription-plan"],
        subHighlight: ["/view-subscription-plan", "/view-subscription-plan"],
      },
      {
        name: "Promotion Plans",
        Svg: Job,
        path: "/view-promotion-plan",
        subMenu: [],
        highlight: ["/view-subscription-plan", "/view-subscription-plan"],
        subHighlight: ["/view-subscription-plan", "/view-subscription-plan"],
      },
    ],
  },

  {
    name: "Transactions",
    Svg: Transactions,
    path: "/transaction",
    subMenu: [],
    highlight: ["/transaction/refund", "/transaction/refund"],
    subHighlight: ["/transaction/refund", "/transaction/refund"],
  },

  {
    name: "Payouts",
    Svg: SystemManagement,
    subMenu: [
      {
        name: "Bank Accounts",
        Svg: Job,
        path: "/view-bank-accounts",
        subMenu: [],
        highlight: ["/view-bank-accounts", "/view-bank-accounts"],
        subHighlight: ["/view-bank-accounts", "/view-bank-accounts"],
      },
      {
        name: "Payouts",
        Svg: Job,
        path: "/view-payouts",
        subMenu: [],
        highlight: ["/view-payouts", "/view-payouts"],
        subHighlight: ["/view-payouts", "/view-payouts"],
      },
    ],
  },
];
