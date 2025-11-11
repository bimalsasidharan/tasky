# Tasky Project

## Getting Started

### 1. Clone the Repository

git clone https://{your-repository-url}
cd ./tasky/frontend

### 2. Install Dependencies

npm install

### 3. Environment Variables

Make sure to create a `.env` file in the root of both your frontend and backend directories. Below is a list of environment variables required for each.

#### Frontend (`.env` file in the root of the website folder)

NEXT_PUBLIC_BACKEND_URL=https://ns.tasky.ae
NEXT_PUBLIC_FRONTEND_URL=https://www.tasky.ae
NEXT_PUBLIC_STRIPE_PUB_KEY=pk_test_51PuT1O2M02ZyNA6jKGQIUzXIF6jyWwqEcNJ0z0EM6c3NmSLxftG7Dop01fsHKnnneasHra6rNylOZy1uKhuSd4S300Yhxt94Uw
NEXT_PUBLIC_RECAPTCHA_SECRET_KEY = 6LduRKYlAAAAAG3MKjf_AUQJkW_QrCdqBVkLKygb
NEXT_PUBLIC_GOOGLE_CLIENT_SCERET_KEY=352969745495-tl33k1adgs8v4q9gosnrrmpoutrkakiv.apps.googleusercontent.com
NEXT_PUBLIC_AGHORA_APPID=ff4e8a49aaa54340969c133f79988181
NEXT_PUBLIC_AGHORA_CERTIFICATE=048a5c848a6545f4b5da61c5d5ea4c28
NEXT_PUBLIC_GOOGLE_KEY=AIzaSyDSz07Iv5ScB5_LwXbBaSAtxW6igLfcOgU


### Running the Development Server

For Linux/macOS/Windows:

npm run dev

This will start the development server on `http://localhost:5173`.
PORT specifies in package.json

## Additional Information

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (v9 or higher recommended)
- Next.js (v13+)

### Scripts

- **dev**: Starts the development server.
- **build**: Builds the production version.
- **start**: Starts the application in production mode.

### Important Notes

- Do not commit your `.env` file to version control. These files contain sensitive information like API keys and secrets.
- Ensure that the `.env` file is up-to-date with any new variables or configurations added during development.
-

### About Project Folders

This project uses **Next.js App Router** (introduced in Next.js 13) for routing and organizing application structure. Below is an overview of the main folders in the project:

#### `/app`

The heart of the App Router. Each folder inside `/app` represents a route. Nested routes, layouts, templates, and loading/error states are handled here.

- `/app/page.js`: The entry point for the root route (`/`)
- `/app/layout.js`: Shared layout for all routes under `/app`

#### `/components`

Reusable UI components used across different routes and pages.

#### `/utils`

Helper functions, API wrappers, and utility code used throughout the project.

### `/lib` – Redux and Utility Logic

The `lib` folder contains shared logic and configurations that are used across the application, including Redux store setup and reusable utilities.

#### `/public`

Static files like images, fonts, and favicons.

#### `/styles`

Global CSS or SCSS files, often including Tailwind or module-based styles.

#### `/env` (not a folder, but `.env` file)

Stores environment variables used across the frontend and backend.

#### `/middleware.ts` (optional)

Used for advanced routing, authentication, or analytics logic with Next.js middleware.

---

This structure ensures modular, scalable development while leveraging the power of the Next.js App Router.
