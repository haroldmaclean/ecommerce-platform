# Our Store — Ecommerce Platform

A full-stack ecommerce application providing customers with a convenient online shopping experience across multiple product categories.

## Live Application

- **Storefront:** https://haroldstore.vercel.app
- **Backend API:** https://ecommerce-platform-api-2ze0.onrender.com
- **GitHub Repository:** https://github.com/haroldmaclean/ecommerce-platform

## Features

- Customer registration, login and profile management.
- Product browsing and category navigation.
- Guest and authenticated shopping carts.
- Checkout and Stripe payment integration.
- Order management and reservation-based stock handling.
- Administrative product and category management.
- Product and category image uploads using Cloudinary.

## Technology Stack

**Frontend**

- React
- Vite
- Redux Toolkit
- React Router
- CSS

**Backend**

- Node.js
- Express
- MongoDB and Mongoose
- JWT authentication
- Stripe
- Cloudinary

## Project Structure

```text
ecommerce-platform/
├── client/                 # React frontend
├── server/                 # Express backend
├── product-image-source/   # Source product images
├── PROJECT_OVERVIEW.md     # Detailed technical documentation
└── README.md               # Project introduction and setup
```

## Prerequisites

Install the following before running the application:

- Node.js (project development uses Node.js 22.23.1).
- npm.
- Access to a MongoDB database.
- Stripe account and API credentials.
- Cloudinary account and API credentials.

## Installation

Clone the repository:

```bash
git clone https://github.com/haroldmaclean/ecommerce-platform.git
cd ecommerce-platform
```

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

## Environment Configuration

The frontend and backend use separate environment files:

- `server/.env`
- `client/.env.local`

Configure the required environment variables and service credentials locally before starting the application.

Never commit real environment files, passwords, API secrets, database credentials or Stripe secret keys to Git.

## Running the Application

Start the backend in one terminal:

```bash
cd server
npm run dev
```

The backend runs locally on:

`http://localhost:5000`

Start the frontend in a second terminal:

```bash
cd client
npm run dev
```

The frontend runs locally on:

`http://localhost:5173`

The frontend currently communicates with the hosted Render backend API.

## Frontend Verification

Run these commands from the `client` directory.

Build the production frontend:

```bash
npm run build
```

Run ESLint:

```bash
npm run lint
```

Preview the production build locally:

```bash
npm run preview
```

The Vite preview server normally runs on:

`http://localhost:4173`

## Backend Scripts

Run these commands from the `server` directory:

```bash
npm run dev
npm start
npm run seed:admin
```

The admin seed script requires `MONGO_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` to be configured in the private `server/.env` file.

See [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) for admin seeding instructions and environment configuration details.

The backend also contains standalone diagnostic and migration scripts under `server/scripts/`.

Review their source and understand their database or payment side effects before running them.

## Detailed Documentation

For the full technical explanation of the application, including its architecture, authentication, cart, order reservations, Stripe payment lifecycle, API endpoints, database models and outstanding review items, see:

[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)

## Development Approach

The project is developed incrementally, with an emphasis on:

- Clear separation between frontend and backend responsibilities.
- Maintainable service, controller and API structures.
- Redux Toolkit for frontend state management.
- Secure authentication and authorization.
- Reliable stock reservation and payment processing.
- Verification before committing and deploying changes.
