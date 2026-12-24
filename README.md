# TCD Server

TCD Server is an Express application backed by Sequelize and MySQL. It provides APIs for administrators, authentication, users, skills, plans, subscriptions, transactions, and Razorpay webhooks.

## Running the application

```bash
npm install
npm start
```

The server uses `PORT` from `.env`, with `5000` as the fallback. The application also requires MySQL configuration and the relevant Razorpay/JWT environment variables.

Base URL:

```text
http://localhost:5000
```

## Implemented modules

| Module | Status | Description |
|---|---|---|
| Admin | Implemented and mounted | Create, list, retrieve, update, and delete administrators |
| Auth | Implemented and mounted | Login and authenticated profile retrieval |
| Skills | Implemented and mounted | Create and list/search skills |
| Users | Implemented and mounted | Create, list, retrieve, update, change status, and delete users |
| Plans | Implemented and mounted | Manage local plans and retrieve plans from Razorpay |
| Subscriptions | Implemented and mounted | Create and retrieve Razorpay subscriptions |
| Transactions | Implemented and mounted | Verify payments, record failures, and retrieve subscription payments |
| Razorpay webhook | Implemented and mounted | Validate and process Razorpay webhook events |

The following folders exist in the source tree but are not mounted as APIs:

- `client`
- `consultants`
- `memberships`
- `payments`

The `languages` folder contains only a Sequelize model and does not currently expose an API.

## API overview

All application APIs use the `/api/v1` prefix. The Razorpay webhook uses `/api/webhooks/razorpay`.

### Admin

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/admin` | Create an admin |
| `GET` | `/api/v1/admin` | Get all admins |
| `GET` | `/api/v1/admin/:id` | Get an admin by ID |
| `PUT` | `/api/v1/admin/:id` | Update an admin |
| `DELETE` | `/api/v1/admin/:id` | Delete an admin |

Successful responses use:

```json
{
  "success": true,
  "message": "Admins fetched successfully",
  "data": []
}
```

### Auth

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Login with email, password, and optional `loginAs` |
| `GET` | `/api/v1/auth/profile` | Get the authenticated profile |

Login request:

```json
{
  "email": "admin@example.com",
  "password": "Password@123",
  "loginAs": "admin"
}
```

The login response contains the user/profile data and the JWT is returned in the response header:

```text
Authorization: Bearer <token>
```

The profile endpoint requires:

```text
Authorization: Bearer <token>
```

Without a token, it responds with:

```json
{
  "success": false,
  "message": "A bearer token is required",
  "data": null
}
```

### Skills

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/skill` | Create a skill |
| `GET` | `/api/v1/skill` | Get all skills or search with `?search=` |

Example response:

```json
{
  "success": true,
  "message": "Skills fetched successfully",
  "data": [
    {
      "id": 3,
      "name": "nest.js",
      "created_at": "2026-12-15T10:37:34.000Z"
    },
    {
      "id": 2,
      "name": "React.js",
      "created_at": "2026-12-15T10:37:22.000Z"
    }
  ]
}
```

### Users

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/users/create` | Create a user |
| `GET` | `/api/v1/users` | Get users with pagination/search/filter options |
| `GET` | `/api/v1/users/:id` | Get a user by ID |
| `PUT` | `/api/v1/users/:id` | Update user name/email |
| `PATCH` | `/api/v1/users/:id/status` | Change status to `ACTIVE` or `BLOCKED` |
| `DELETE` | `/api/v1/users/:id` | Delete a user |

Supported query options for `GET /api/v1/users`:

- `page`
- `limit`
- `search`
- `role` (`CLIENT` or `CONSULTANT`)
- `status` (`ACTIVE` or `BLOCKED`)

Example response:

```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": [
    {
      "id": 1,
      "name": "Thanay Reddy",
      "email": "thanay@example.com",
      "role": "CLIENT",
      "status": "ACTIVE",
      "subscribed": false,
      "created_at": "2026-12-16T12:06:31.000Z",
      "updated_at": "2026-12-16T12:06:31.000Z"
    }
  ],
  "pagination": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

### Plans

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/plan/create` | Create a local plan and synchronize it with Razorpay |
| `GET` | `/api/v1/plan/get` | Get paginated local plans |
| `GET` | `/api/v1/plan/by/:id` | Get a local plan by ID |
| `GET` | `/api/v1/plan/razorpay/:razorpayPlanId` | Get a local plan by Razorpay plan ID |
| `GET` | `/api/v1/plan/get-razorpay-plans` | Get plans directly from Razorpay |

Supported query options for `GET /api/v1/plan/get`:

- `page`
- `limit`
- `plan_for` (`CLIENT` or `CONSULTANT`)
- `is_active`
- `billing_interval` (`DAY`, `WEEK`, `MONTH`, or `YEAR`)
- `razorpay_sync_status` (`PENDING`, `SUCCESS`, or `FAILED`)
- `search`

Example plan response:

```json
{
  "success": true,
  "message": "Plan fetched successfully",
  "data": {
    "id": 1,
    "name": "Client Basic",
    "description": "Basic membership for clients",
    "plan_for": "CLIENT",
    "amount": 49900,
    "currency": "INR",
    "is_active": true,
    "billing_interval": "MONTH",
    "interval_count": 1,
    "total_billing_cycles": 1,
    "razorpay_plan_id": "plan_UD4Cu6og4oL5mh",
    "razorpay_sync_status": "SUCCESS",
    "razorpay_sync_error": null
  }
}
```

The `GET /api/v1/plan/get-razorpay-plans` response contains a Razorpay collection:

```json
{
  "success": true,
  "message": "Plan created successfully",
  "data": {
    "entity": "collection",
    "count": 8,
    "items": []
  }
}
```

### Subscriptions

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/subscription/subscribe` | Create a Razorpay subscription |
| `GET` | `/api/v1/subscription/detils/:subscription_id?user_id=X` | Fetch a subscription |

Subscription request:

```json
{
  "user_id": 1,
  "plan_id": 1
}
```

Successful response:

```json
{
  "success": true,
  "message": "Subscription created successfully. Complete the payment authorization.",
  "data": {
    "subscription": {}
  }
}
```

### Transactions

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/transactions/verify-payment` | Verify a subscription payment |
| `GET` | `/api/v1/transactions/get-subcription-payment/:subcription_id` | Get payments for a subscription |
| `PUT` | `/api/v1/transactions/sucess-payment` | Process a successful payment |
| `POST` | `/api/v1/transactions/payment-failure` | Record checkout/payment failure information |

Successful response shape:

```json
{
  "success": true,
  "message": "Payment verified successfully",
  "data": {}
}
```

### Razorpay webhook

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/webhooks/razorpay` | Receive and process Razorpay webhook events |

The request must contain the original raw JSON body and these headers:

```text
x-razorpay-signature
x-razorpay-event-id
```

Successful response:

```json
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

## Standard response formats

Success:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Validation or application error:

```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "errors": [
      "\"email\" is required"
    ]
  }
}
```

Some controllers return errors directly without a `data` property:

```json
{
  "success": false,
  "message": "Subscription not found"
}
```

## Live response examples

The server was started locally and the following endpoints were checked:

- `GET /api/v1/admin` → `200`
- `GET /api/v1/skill` → `200`
- `GET /api/v1/users` → `200`
- `GET /api/v1/plan/get` → `200`
- `GET /api/v1/plan/by/1` → `200`
- `GET /api/v1/plan/get-razorpay-plans` → `201`
- `GET /api/v1/auth/profile` without a token → `401`
- `POST /api/v1/auth/login` with an empty body → `422`
- `GET /api/v1/subscription/detils/invalid` without `user_id` → `400`
- `GET /api/v1/transactions/get-subcription-payment/invalid` → `404`

Example validation response from login:

```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "errors": [
      "\"email\" is required",
      "\"password\" is required"
    ]
  }
}
```

## Known implementation caveats

- The current route spellings are:
  - `/api/v1/subscription/detils/:subscription_id`
  - `/api/v1/transactions/sucess-payment`
  - `/api/v1/transactions/get-subcription-payment/:subcription_id`
- `GET /api/v1/plan/get-razorpay-plans` currently returns HTTP `201`, although it is a GET endpoint.
- The users pagination response may omit `page` and `limit` when query defaults are not propagated.
- Admin, user, plan, subscription, and transaction routes currently do not use authentication middleware.
- The source contains placeholder folders for client, consultant, membership, and payment modules.
