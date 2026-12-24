# Our Store — Ecommerce Platform

## 1. Project Overview

Our Store is a full-stack ecommerce platform designed to provide customers with a convenient shopping experience across multiple product categories, including electronics, fashion, home essentials, beauty and sports.

The platform supports customer authentication, product browsing, shopping carts, checkout, Stripe payments, order management and administrative product/category management.

**Repository:** `haroldmaclean/ecommerce-platform`

**Frontend:** https://haroldstore.vercel.app

**Backend API:** https://ecommerce-platform-api-2ze0.onrender.com

**Local repository:** `/c/project/ecommerce-platform`

**Git branch:** `main`

## 2. Technology Stack

### Frontend

- React 19
- Vite 8
- Redux Toolkit
- React Redux
- React Router
- Modular CSS
- Lucide React
- Stripe React SDK
- Stripe.js

### Backend

- Node.js
- Express 5
- MongoDB Atlas
- Mongoose
- JWT authentication
- bcryptjs
- Joi validation
- Stripe
- Cloudinary
- Multer

### Hosting and external services

- Vercel — frontend hosting
- Render — backend hosting
- MongoDB Atlas — database
- Stripe — payment processing
- Cloudinary — image storage

## 3. Repository Structure

```text
ecommerce-platform/
├── client/
│   ├── public/
│   │   ├── images/
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   └── our-store-logo.png
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── storage/
│   │   ├── store/
│   │   ├── workflows/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── product-image-source/
│   ├── gaming-laptop-1.jpg
│   ├── gaming-laptop-2.jpg
│   ├── gaming-laptop-3.jpg
│   ├── gaming-laptop-4.jpg
│   ├── gaming-laptop-5.jpg
│   └── wireless-gaming-mouse.jpg
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── seed/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── workers/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── PROJECT_OVERVIEW.md
└── README.md
```

The root `README.md` contains the project introduction, backend commands and links to the detailed technical documentation in this file.

## 4. Frontend Architecture

The frontend uses React with Redux Toolkit for centralized application state management.

React Router handles navigation.

The application is mounted through `client/src/main.jsx`.

Provider hierarchy:

```text
StrictMode
└── Redux Provider
    └── BrowserRouter
        └── App
```

### Redux store

Location: `client/src/store/store.js`

Two main reducers:

**Authentication**

- `authSlice.js`
- Token
- User information
- Authentication initialization state

**Cart**

- `cartSlice.js`
- Cart items
- Loading status
- Error status

Redux is the preferred state-management approach for this project.

### Frontend API modules

Location: `client/src/api/`

| Module         | Responsibility                        |
| -------------- | ------------------------------------- |
| authApi.js     | Registration, login and profiles      |
| cartApi.js     | Shopping cart operations              |
| categoryApi.js | Category retrieval and administration |
| orderApi.js    | Order operations                      |
| paymentApi.js  | Payment creation and retrieval        |
| productApi.js  | Product retrieval and administration  |

The API modules currently use the hosted Render API base URL.

### Frontend components

- `Navbar.jsx` — main navigation and cart access.
- `ProductCard.jsx` — reusable product display.
- `PaymentForm.jsx` — Stripe payment confirmation.
- `ProtectedRoute.jsx` — authenticated customer routes.
- `AdminRoute.jsx` — frontend administrator route guard.

### Frontend pages

- HomePage
- ProductsPage
- ProductDetailsPage
- CartPage
- CheckoutPage
- LoginPage
- RegisterPage
- LogoutPage
- ForgotPasswordPage
- ResetPasswordPage
- ProfilePage
- OrdersPage
- OrderDetailsPage
- AdminOrdersPage
- AdminProductsPage
- AdminCategoriesPage

### Application routes

| Route                  | Access        |
| ---------------------- | ------------- |
| `/`                    | Public        |
| `/products`            | Public        |
| `/products/:productId` | Public        |
| `/cart`                | Public        |
| `/register`            | Public        |
| `/login`               | Public        |
| `/logout`              | Public        |
| `/profile`             | Authenticated |
| `/checkout`            | Authenticated |
| `/orders`              | Authenticated |
| `/orders/:orderId`     | Authenticated |
| `/admin/orders`        | Admin         |
| `/admin/products`      | Admin         |
| `/admin/categories`    | Admin         |

The backend must independently enforce all authorization rules. Frontend route guards are not a security boundary.

## 5. Backend Architecture

The backend follows a modular Express architecture.

Typical request flow:

```text
HTTP Request
    |
    v
Express Middleware
    |
    v
Route
    |
    v
Authentication / Authorization
    |
    v
Validation
    |
    v
Controller
    |
    v
Service
    |
    v
Mongoose Model
    |
    v
MongoDB
```

Controllers handle HTTP requests and responses.

Services contain business logic.

Models define database schemas.

Validators enforce request data requirements.

### Backend directory responsibilities

| Directory   | Responsibility                                       |
| ----------- | ---------------------------------------------------- |
| config      | Database and Cloudinary configuration                |
| controllers | HTTP request handling                                |
| middlewares | Authentication, authorization, validation and errors |
| models      | Mongoose schemas                                     |
| routes      | API endpoint definitions                             |
| scripts     | Testing and migrations                               |
| seed        | Initial administrator setup                          |
| services    | Business logic                                       |
| utils       | Shared utilities                                     |
| validators  | Joi validation schemas                               |
| workers     | Background reservation processing                    |

### Important middleware

- `authMiddleware.js` — JWT authentication.
- `authorizationMiddleware.js` — role-based authorization.
- `validationMiddleware.js` — Joi request-body validation.
- `asyncHandler.js` — asynchronous error forwarding.
- `errorHandler.js` — centralized error responses.
- `uploadMiddleware.js` — image upload validation and memory storage.

## 6. Database Models

The backend includes the following main models:

| Model    | Purpose                             |
| -------- | ----------------------------------- |
| User     | Customer and administrator accounts |
| Product  | Product catalogue and inventory     |
| Category | Product categories                  |
| Cart     | Customer shopping carts             |
| Order    | Order records and reservations      |
| Payment  | Stripe payment records              |

### Product inventory

Products contain:

- `stock` — physical available inventory.
- `reservedStock` — inventory reserved for pending orders.

Available stock is calculated as:

`stock - reservedStock`

The reservation system prevents concurrent orders from reserving more stock than is available.

### Order records

Orders contain item snapshots, including product name, price and quantity.

This protects historical order information from later catalogue changes.

Orders also track:

- Order status.
- Reservation status.
- Reservation expiry timestamp.
- Customer ownership.
- Total amount.

### Payment records

Payments track:

- Associated order.
- Customer.
- Amount.
- Currency.
- Payment status.
- Stripe PaymentIntent ID.
- Refund status.

One payment record per order is enforced through a unique order index.

## 7. Authentication Workflow

Authentication uses JWT.

The backend:

1. Receives registration or login credentials.
2. Hashes passwords using bcryptjs.
3. Verifies credentials during login.
4. Generates a JWT containing user identity and role.
5. Uses authentication middleware to verify protected requests.

The frontend restores authentication through the profile endpoint when the application starts.

Authentication state is maintained in Redux.

### Password Reset Workflow

The platform supports password recovery through email-based password reset links.

**Backend**

- Password reset requests use a secure, randomly generated token.
- Only the SHA-256 hash of the token is stored in MongoDB.
- Reset tokens expire after 15 minutes.
- Password reset credentials are cleared after successful use.
- Passwords are hashed using bcryptjs.
- `tokenVersion` is incremented after a successful password reset, invalidating previously issued JWTs.
- Password reset endpoints use rate limiting.
- Email delivery is handled through Resend.

**Frontend**

- `ForgotPasswordPage.jsx` allows customers to request a reset link.
- `ResetPasswordPage.jsx` allows customers to submit a new password using the reset token.
- Authentication pages use the application-wide notification system for user feedback.

### Registration User Experience

The registration page includes:

- Loading feedback using a rotating Lucide `LoaderCircle` icon.
- Disabled submission while registration is processing.
- Success notifications after account creation.
- Error notifications for failed registration attempts.
- Duplicate-email validation with a meaningful error message.

Registration and login remain separate operations.

## 8. Shopping Cart Workflow

The platform supports guest and authenticated shopping carts.

### Guest customers

- Cart items are stored in browser localStorage.
- The storage key is `cart`.
- Cart state is maintained in Redux.

### Authenticated customers

- Cart data is stored on the backend.
- The backend identifies the customer using the authenticated JWT.
- Cart operations are performed through `/api/cart`.

### Guest-to-customer cart migration

After login:

1. The guest cart is retrieved.
2. Items are mapped into the backend merge format.
3. The merge endpoint transfers items into the authenticated cart.
4. The authenticated cart is returned to the frontend.

The workflow is implemented in `authWorkflow.js`.

### Cart clearing after successful checkout

The authenticated server-side cart is cleared only after the backend confirms successful payment and order finalization.

After the server cart is cleared successfully, the frontend Redux cart is also cleared.

This keeps the server cart and frontend cart synchronized. If server cart clearing fails, the application does not clear the Redux cart.

## 9. Order and Reservation Lifecycle

The checkout system uses inventory reservations to prevent overselling.

### Order creation

1. Customer creates an order from the server-side cart.
2. Backend validates the cart and products.
3. Order item details are snapshotted.
4. Total amount is calculated.
5. A pending order is created.
6. Inventory is reserved using a conditional database update.
7. Reservation expiry is set to 15 minutes.

Order creation uses a MongoDB transaction.

The physical stock is not deducted when the reservation is created.

### Reservation expiry

The background worker is located at:

`server/workers/reservationExpiryWorker.js`

Configuration:

- Reservation lifetime: 15 minutes.
- Worker interval: 30 seconds.
- Batch size: 50.
- Prevents overlapping executions within the same process.

Expired reservations are released and reserved stock is restored.

### Successful payment

When payment is successfully verified:

- Order becomes confirmed.
- Reservation becomes finalized.
- Physical stock is deducted.
- Reserved stock is reduced.

The order can then proceed through:

```text
pending
   |
confirmed
   |
processing
   |
shipped
   |
delivered
```

The service validates permitted transitions.

## 10. Stripe Payment Workflow

Stripe is used for payment processing.

### Frontend

- Stripe is initialized in `client/src/config/stripe.js`.
- `PaymentForm.jsx` confirms an existing PaymentIntent and reports successful payment to the checkout page.
- `CheckoutPage.jsx` coordinates order creation and backend payment verification.
- The checkout page waits for backend confirmation of the order and payment before treating checkout as complete.
- After successful verification, the server-side cart is cleared, followed by the frontend Redux cart.
- The Stripe payment form is hidden after order confirmation.
- The confirmation section provides links to view the confirmed order, view all orders and continue shopping.

### Backend

- `paymentController.js` handles payment requests.
- `paymentService.js` contains payment business logic.
- `paymentWebhookController.js` handles Stripe webhook notifications.

### Checkout sequence

```text
Customer Checkout
       |
       v
Create Order
       |
       v
Reserve Inventory
       |
       v
Create Stripe PaymentIntent
       |
       v
Save Payment Record
       |
       v
Return Client Secret
       |
       v
Stripe Payment Confirmation
       |
       v
Stripe Webhook
       |
       v
Verify Payment
       |
       v
Finalize Order and Inventory
       |
       v
Frontend Polls Backend
       |
       v
Display Final Order Status
```

The frontend does not treat the Stripe client-side success response as final order confirmation.

It polls the backend order and payment records to verify finalization.

### Late payment handling

If payment succeeds after the reservation has expired, the backend does not finalize the expired order. It initiates a refund.

Refund operations use an idempotency key.

Duplicate successful payment notifications are handled without deducting inventory twice.

### Stripe webhook configuration

The webhook endpoint is:

`POST /api/payments/webhook`

The route uses `express.raw()` before the normal JSON parser because Stripe signature verification requires the original request body.

Currently, `payment_intent.succeeded` is the explicitly handled event.

## 11. API Endpoints

Base URL:

`https://ecommerce-platform-api-2ze0.onrender.com/api`

### Users

| Method | Endpoint          | Purpose                  |
| ------ | ----------------- | ------------------------ |
| POST   | `/users/register` | Register customer        |
| POST   | `/users/login`    | Login                    |
| GET    | `/users/profile`  | Get profile              |
| PATCH  | `/users/profile`  | Update profile           |
| PATCH  | `/users/:id/role` | Change user role (admin) |

### Products

| Method | Endpoint                 | Purpose                      |
| ------ | ------------------------ | ---------------------------- |
| GET    | `/products`              | List products                |
| GET    | `/products/:id`          | Get product                  |
| POST   | `/products/upload-image` | Upload product image (admin) |
| POST   | `/products`              | Create product (admin)       |
| PATCH  | `/products/:id`          | Update product (admin)       |
| DELETE | `/products/:id`          | Delete product (admin)       |

### Categories

| Method | Endpoint                   | Purpose                       |
| ------ | -------------------------- | ----------------------------- |
| GET    | `/categories`              | List categories               |
| POST   | `/categories/upload-image` | Upload category image (admin) |
| POST   | `/categories`              | Create category (admin)       |
| PUT    | `/categories/:id`          | Update category (admin)       |
| DELETE | `/categories/:id`          | Delete category (admin)       |

### Cart

All cart endpoints require authentication.

| Method | Endpoint                 | Purpose          |
| ------ | ------------------------ | ---------------- |
| GET    | `/cart`                  | Retrieve cart    |
| POST   | `/cart/items`            | Add item         |
| POST   | `/cart/merge`            | Merge guest cart |
| PATCH  | `/cart/items/:productId` | Update quantity  |
| DELETE | `/cart/items/:productId` | Remove item      |
| DELETE | `/cart`                  | Clear cart       |

### Orders

| Method | Endpoint                  | Purpose                     |
| ------ | ------------------------- | --------------------------- |
| POST   | `/orders`                 | Create order                |
| GET    | `/orders`                 | Customer's orders           |
| GET    | `/orders/admin`           | All orders (admin)          |
| GET    | `/orders/:orderId`        | Get customer order          |
| PATCH  | `/orders/:orderId/status` | Update order status (admin) |

### Payments

| Method | Endpoint                   | Purpose                    |
| ------ | -------------------------- | -------------------------- |
| POST   | `/payments`                | Create payment             |
| GET    | `/payments/order/:orderId` | Retrieve payment for order |
| POST   | `/payments/webhook`        | Stripe webhook             |

The webhook is registered separately in `app.js` before the normal JSON body parser.

## 12. Image Management

Cloudinary stores uploaded product and category images.

The shared image service is:

`server/services/imageService.js`

Uploads use Multer memory storage.

Current upload restrictions:

- Maximum file size: 5 MB.
- Accepted MIME types must start with `image/`.

Cloudinary folders:

- `ecommerce-products`
- `ecommerce-categories`

The frontend includes product and category image management.

## 13. Environment Configuration

Never commit actual environment files or secret values.

### Frontend

File: `client/.env.local`

Required variable identified in source:

```env
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

### Backend

File: `server/.env`

Required variables identified in source:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Password reset email configuration
CLIENT_URL=http://localhost:5173
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_verified_sender_email
```

These are placeholders, not actual credentials.

There is currently no `.env.example` file in the repository.

### Admin seeding configuration

The admin seed script requires the following environment variables in the private `server/.env` file:

- `MONGO_URI` — MongoDB connection string.
- `ADMIN_EMAIL` — Email address for the initial administrator.
- `ADMIN_PASSWORD` — Initial administrator password.

The script validates these variables before connecting to MongoDB.

It hashes the password with bcrypt before creating the administrator.

If an account with the configured email already exists:

- If its role is `admin`, the script leaves the account unchanged.
- If its role is not `admin`, the script reports an error rather than automatically granting administrator privileges.

The seed script does not reset the password of an existing administrator.

Never commit actual environment values or credentials to Git.

## 14. CORS Configuration

Backend CORS is configured in `server/app.js`.

Allowed origins:

- `http://localhost:5173`
- `http://localhost:4173`
- `http://localhost:3000`
- `https://haroldstore.vercel.app`

Credentials are enabled.

The `localhost:4173` origin was added in commit `ee142c7` after the production preview exposed a CORS issue.

The updated backend was deployed successfully to Render, and the production preview was subsequently verified to load products and images.

## 15. Development Setup

### Requirements

- Node.js (project development uses Node 22.23.1).
- npm.
- MongoDB Atlas access.
- Stripe account and API credentials.
- Cloudinary account and credentials.

### Start backend

From the project root:

```bash
cd server
npm install
npm run dev
```

The backend starts on port 5000.

### Start frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

### Frontend commands

From `client/`:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

Vite production preview normally runs at:

`http://localhost:4173`

### Backend commands

From `server/`:

```bash
npm start
npm run dev
npm run seed:admin
```

The admin seed script requires `MONGO_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` to be configured in the private `server/.env` file.

Do not run the seed command casually against an existing production database. The script leaves an existing administrator unchanged and does not reset its password.

The backend package currently contains a placeholder `npm test` script rather than a configured automated test suite.

## 16. Testing and Diagnostic Scripts

Located in `server/scripts/`.

| Script                            | Purpose                                                                |
| --------------------------------- | ---------------------------------------------------------------------- |
| `testReservationExpiry.js`        | Tests reservation expiry and inventory release                         |
| `testPaymentFinalization.js`      | Tests successful payment finalization and duplicate webhook protection |
| `testLatePaymentRefund.js`        | Tests late payment and refund workflow                                 |
| `migrateReservedStock.js`         | Adds missing reservedStock fields                                      |
| `fixProductCategoryReferences.js` | Migrates legacy category references                                    |

Some scripts interact directly with MongoDB and/or Stripe.

Do not run them casually against production data. Review their hard-coded identifiers and side effects first.

## 17. Git and Security Practices

Root `.gitignore` excludes:

- `node_modules/`
- `.env`
- `.env.local`
- `dist/`
- `build/`
- System files.

Client `.gitignore` additionally excludes logs, editor files, `dist-ssr/` and `.env.*`, while allowing `.env.example`.

Verified:

- `client/.env.local` is not tracked.
- `server/.env` is not tracked.
- No `.env.example` currently exists.

Never paste real secrets into project documentation or commit them to Git.

## 18. Current Verification Results

Verified on 19 December 2026:

| Check                                  | Result                                                |
| -------------------------------------- | ----------------------------------------------------- |
| Development server                     | Successful                                            |
| Production build                       | Successful                                            |
| ESLint                                 | Previously successful, no reported warnings or errors |
| Vite production preview                | Previously successful                                 |
| Render API connectivity                | Successful after CORS deployment                      |
| Products in preview                    | Previously confirmed loading                          |
| Product images in preview              | Previously confirmed loading                          |
| Categories in preview                  | Previously confirmed loading after CORS fix           |
| Checkout payment confirmation          | Successful                                            |
| Backend order finalization             | Successful                                            |
| Server-side cart clearing              | Successful                                            |
| Frontend Redux cart clearing           | Successful                                            |
| Cart persistence after browser refresh | Successful                                            |
| Checkout confirmation actions          | Successful                                            |

Latest successful frontend build recorded at that checkpoint:

- 2,182 modules transformed.
- CSS: 41.70 kB.
- JavaScript: 330.03 kB.
- Build completed successfully.

Latest checkout verification recorded at that checkpoint:

- Order status: `confirmed`.
- Reservation status: `finalized`.
- Payment status: `succeeded`.
- Refund status: `not_required`.
- Stripe PaymentElement and Pay Now button disappear after confirmation.
- A single successful-order confirmation message is displayed.
- The navbar cart count changes to zero.
- The confirmation section provides View Order, My Orders and Continue Shopping links.
- After refreshing the browser, the authenticated cart remains empty.

Additional verification:

| Check                                     | Result                                  |
| ----------------------------------------- | --------------------------------------- |
| Password reset backend tests              | Previously passed                       |
| Password reset token hashing              | Verified                                |
| Password reset token expiry               | Verified                                |
| Password reset single-use enforcement     | Verified                                |
| Old JWT invalidation after password reset | Verified                                |
| Registration loading spinner              | Successfully tested                     |
| Registration success notification         | Successfully tested                     |
| Duplicate-email registration feedback     | Successfully tested                     |
| `updateUserRole` missing-user error       | Updated to use `AppError` with HTTP 404 |
| Duplicate registration error handling     | Updated to use `AppError` with HTTP 409 |
| Admin seed script syntax                  | Passed `node --check`                   |

**Note:** The latest registration and service error-handling changes still require final regression verification and should not be described as fully regression-tested yet.

## 19. Current Git Checkpoint

Historical checkout checkpoint (recorded earlier):

```text
24618b1 Improve checkout order confirmation flow
```

Branch: `main`

Remote: `origin/main`

The checkout implementation was successfully pushed to GitHub at that checkpoint.

The working-tree state and latest commit should always be verified using Git before updating this section or committing further changes.

### Current uncommitted documentation and security work

The current work includes changes to:

- `PROJECT_OVERVIEW.md`
- `README.md`
- `server/seed/seedAdmin.js`

The documentation update records the admin seed configuration and the security improvements.

The changes must be reviewed before staging or committing.

**Important:** Preserve these documentation changes. Review the diff and verify the document before staging or committing.

## 20. Development Guidelines

Future development should follow these principles:

1. Inspect existing files before changing code.
2. Understand the architecture before implementing features.
3. Make one focused change at a time.
4. Prefer small, targeted changes over unnecessary rewrites.
5. Preserve working CSS and application logic.
6. Use Redux Toolkit for shared application state.
7. Keep business logic in backend services rather than controllers.
8. Enforce authentication and authorization on the backend.
9. Use MongoDB transactions where inventory and order consistency require them.
10. Verify builds, lint and relevant workflows after changes.
11. Review `git status` and `git diff` before staging.
12. Keep backend and frontend commits logically separated.

## 21. Outstanding Technical Review Items

These are observations from source inspection, not confirmed production failures.

- Review inconsistent HTTP error-status attachment in frontend API modules.
- Review malformed JSON handling in guest cart localStorage.
- Review stock validation consistency across cart operations.
- Review category deletion when products still reference that category.
- Review missing-category handling in category update/delete services.
- Review payment creation failure scenarios and Stripe PaymentIntent idempotency.
- Review payment webhook handling for non-success events.
- Review image MIME validation beyond the supplied content type.
- Consider adding `.env.example` files with safe placeholders.
- Consider configuring a proper backend automated test suite.
- Review temporary debug logging in order controllers.

These items should be investigated individually before changing implementation.

---

**End of Project Overview**

This document describes the inspected project state. Update it when architecture, routes, business rules, deployment configuration or development checkpoints change.
