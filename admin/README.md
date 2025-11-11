# Tasky Project

## Getting Started

### 1. Clone the Repository

git clone https://{your-repository-url}
cd ./src

### 2. Install Dependencies

npm install

### 3. Environment Variables

Make sure to create a `.env` file in the root of both your frontend and backend directories. Below is a list of environment variables required for each.

#### Frontend (`.env` file in the root of the website folder)

1. REACT_APP_API_URL= https://ns.tasky.ae

### Running the Development Server

For Linux/macOS/Windows:

npm start

This will start the development server on `http://localhost:5174`.
PORT specifies in package.json

## Additional Information

### Prerequisites

- Node.js (v14 or higher recommended)
- npm (v6 or higher recommended)
- React.js (v17)

### Scripts

- **start**: Starts the development server.
- **build**: Builds the production version.

### About Project Folders

In a React.js application, some key files serve special purposes in structuring and bootstrapping the app:

index.html
The index.html file is the main HTML template of your React app. It contains the root <div> (usually with id="root") where the React application is mounted. This file defines the base HTML structure loaded by the browser.

index.js
The index.js file is the entry point of your React application. It is responsible for rendering the root React component (App) into the DOM element inside index.html. It also typically includes global setup like importing stylesheets or registering service workers.

App.js
The App.js file defines the main React component that acts as the root of your component tree. It contains the core UI logic and renders child components. You can think of it as the starting point for your app’s user interface.
