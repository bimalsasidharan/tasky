# Tasky

## Description

**Tasky** is a dynamic and feature-rich freelancing platform designed to seamlessly connect service providers with clients in need of various tasks and projects. Whether you're a professional offering your services or someone looking to get a job done, Tasky provides a streamlined and secure environment to post, browse, and manage freelance opportunities.

### 🔑 Key Features:

- **Multi-Role System**: Supports both client and provider roles with tailored dashboards.
- **Job Posting and Bidding**: Clients can post jobs, while providers can browse and apply for them.
- **Secure Authentication**: OAuth integration with Google, JWT-based access tokens.
- **Email Integration**: Uses Mailtrap and SMTP services for notifications and alerts.
- **Admin Panel**: Admins can manage users, jobs, and platform activities via a dedicated interface.
- **Stripe Integration**: Handles secure payments and transaction tracking.
- **Environment Configurations**: Easily switch between development and production via `.env` settings.

## Installation

1. Clone the repository:
   git clone <repository-url>
2. Navigate into the project directory:
   cd <project-directory>
3. Install dependencies:
   npm install
4. Configure the environment variables:
   - Create a `.env` file in the project root directory.
   - Add the following environment variables and their corresponding values:
      PORT = 3001
      DB_USER = taskyuser
      DB_PASS = Zy9$h3J78@dslfig0by0jd$Sh
      DB_NAME_DEV = tasky
      DB_NAME_PROD = tasky 
      ACCESS = *
      JWT = SomeRandomStringOweBest
      MAILTRAP_USER = 96740be6caf43f
      MAILTRAP_PASS = 8337dec7759e3a
      AWS_REGION=eu-north-1
      AWS_ACCESS_KEY_ID=AKIA4WJPWEWUU4HJ2GUU
      AWS_SECRET_ACCESS_KEY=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
      AWS_SES_SENDER=info@tasky.ae
      FRONTEND_ADMIN_URL = https://admin.tasky.ae
      BACKEND_URL = https://ns.tasky.ae
      ADMIN_URL = https://admin.tasky.ae
      PAYMENT_GATEWAY_KEY="ZWI2ODlmMTMtZTM0YS00MWYwLWE2MWMtM2JkMmVmOWRlZmRjOmI2OTlmNjdmLWI4MDEtNDJhMC05NzdiLTNiYTFkNTI0Mzc5MQ==",
      PAYMENT_GATEWAY_API_BASEURL= "https://api.stripe.com"
      CUSTOMER_JOB_DETAILS_PATH= /jobpost/jobdetails
      PROVIDER_JOB_DETAILS_PATH= /jobpost/jobdetails
      STRIPE_SECRET_KEY=sk_test_51PuT1O2M02ZyNA6j338z4pgoWl4kxjVehAueOxpKuszXFqOnTOvEvzxa1FtUJaiO5AaTXq9um9V6TSc7lx3TjKuD00PrBh2nP2
   -
5. Start the development server:
   npm run server

## Database Information

- **Database Name**: tasky
- **Collection Scope**: All collections related to the project are stored within the tasky database of the MongoDB instance.

## Usage

Describe how to use your Tasky project, including any necessary configurations or setup. Provide examples if applicable.

## Contributing

If you'd like to contribute to this project, please follow these steps:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Commit your changes (`git commit -am 'Add some feature'`)
5. Push to the branch (`git push origin feature/your-feature`)
6. Create a new Pull Request
