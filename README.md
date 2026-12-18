# Food Marketplace API

A REST API for an online food marketplace. Sellers list products, customers fill a cart and check out, and sellers move each order from `pending` to `delivered`.

Built with **Node.js, Express 5, TypeScript, MongoDB (Mongoose) and Redis**.

## Features

- **Authentication**: register, login, refresh tokens, logout. Short-lived JWT access tokens, hashed refresh tokens, bcrypt passwords.
- **Roles**: `customer`, `seller` and `admin`, enforced per route.
- **Catalogue**: categories and products with search, category filter and pagination. Product reads are cached in Redis for 60 seconds.
- **Cart**: add, change, remove and clear items. Prices are always read live from the product, never stored in the cart.
- **Orders**: checkout, order history, a guarded status lifecycle and cancellation.
- **Safe stock handling**: stock is reserved atomically at checkout and put back if checkout fails or an order is cancelled, so it cannot go negative.
- **Rate limiting**: per-IP limits through Redis, with a stricter limit on `/auth`. If Redis is down, requests are let through.
- **Validation and errors**: every request body is validated with Zod, and every error uses one JSON format.

## Tech stack

| Area | Tool |
| --- | --- |
| Runtime / framework | Node.js, Express 5, TypeScript |
| Database | MongoDB with Mongoose 9 |
| Cache / rate limiting | Redis (ioredis) |
| Validation | Zod 4 |
| Auth | jsonwebtoken, bcryptjs |
| Logging | pino (pino-pretty in development) |

## Getting started

### Prerequisites

- Node.js 20 or newer
- A running MongoDB instance (local or Atlas)
- Redis (optional: caching and rate limiting switch off without it)

### Install

```bash
git clone https://github.com/<your-username>/<repo>.git
cd <repo>
npm install
```

### Configure

Create a `.env` file in the project root:

```env
MONGO_URI=mongodb://127.0.0.1:27017/marketplace
JWT_ACCESS_SECRET=replace-with-at-least-32-random-characters
JWT_REFRESH_SECRET=replace-with-a-different-32-character-secret
```

Everything else has a default. The server refuses to start if a required value is missing or invalid.

| Variable | Default | Description |
| --- | --- | --- |
| `MONGO_URI` | required | MongoDB connection string |
| `JWT_ACCESS_SECRET` | required | Access token secret, 32+ characters |
| `JWT_REFRESH_SECRET` | required | Refresh token secret, 32+ characters |
| `PORT` | `4100` | HTTP port |
| `NODE_ENV` | `development` | `development`, `test` or `production` |
| `CORS_ORIGINS` | `https://localhost:3000` | Allowed origins |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection |
| `JWT_ACCESS_TTL` | `15m` | Access token lifetime |
| `JWT_REFRESH_TTL_SECONDS` | `604800` (7 days) | Refresh token lifetime |
| `BCRYPT_ROUNDS` | `10` | Password hashing cost |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | Rate limit window |
| `RATE_LIMIT_MAX` | `120` | Requests per window, per IP |
| `AUTH_RATE_LIMIT_MAX` | `10` | Requests per window on `/api/auth`, per IP |
| `LOG_LEVEL` | `info` | pino log level |

### Run

Add these scripts to `package.json`:

```json
"scripts": {
  "dev": "tsx watch src/server.ts",
  "typecheck": "tsc --noEmit"
}
```

```bash
npm run dev
```

Check that it works:

```bash
curl http://localhost:4100/api/health
```

## Project structure

```
src/
├── app.ts                 Express app and route mounting
├── server.ts              Starts the database connection and the server
├── config/                Environment, database and Redis setup
├── auth/                  Register, login, tokens, auth middleware
├── catalogue/             Categories and products
├── cart/                  Cart service, controller and schemas
├── order/                 Checkout, status lifecycle, cancellation
├── routes/                One router per feature
├── repositories/          All database queries (one class per model)
├── middleware/            Rate limiter, validation, request context
├── shared/                Base repository, error classes, error handler
├── extra/                 Redis client, cache helpers, rate limit logic
└── types/                 Roles, order statuses, payment constants
```

Each feature follows the same flow: **route → controller → service → repository**. Controllers handle HTTP, services hold the business rules, and repositories are the only code that talks to MongoDB.

## API reference

Base URL: `http://localhost:4100/api`

Protected routes need the header `Authorization: Bearer <accessToken>`.

### Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | Create an account (`role`: `customer` or `seller`) |
| POST | `/auth/login` | public | Returns `accessToken` and `refreshToken` |
| POST | `/auth/refresh` | public | Exchange a refresh token for new tokens |
| POST | `/auth/logout` | public | Revoke a refresh token |
| GET | `/auth/me` | logged in | Current user |

### Categories

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/categories` | public | List categories |
| POST | `/categories` | seller, admin | Create a category |
| DELETE | `/categories/:id` | admin | Remove a category |

### Products

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/products/list` | public | Query: `page`, `limit` (max 50), `search`, `category` |
| GET | `/products/getById/:id` | public | One product |
| POST | `/products/create` | seller, admin | `name`, `price`, `stock`, `category`, optional `description` |
| PUT | `/products/update/:id` | seller, admin | Partial update, including `isActive` |
| DELETE | `/products/remove/:id` | seller, admin | Remove a product |

### Cart

All cart routes need a logged-in user.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/cart` | Cart with live prices, `available` flag per line and total |
| POST | `/cart/items` | `{ productId, quantity }`. Adding the same product again adds to its quantity |
| PUT | `/cart/items/:productId` | `{ quantity }`. Sets the quantity |
| DELETE | `/cart/items/:productId` | Remove one item |
| DELETE | `/cart` | Empty the cart |

A cart holds at most 50 of one item, and never more than the stock available.

### Orders

All order routes need a logged-in user.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/orders` | any user | Checkout: turns the cart into an order |
| GET | `/orders` | any user | Query: `page`, `limit`, `status`. Users see their own orders, sellers also see orders containing their products, admins see all |
| GET | `/orders/:id` | buyer, seller of an item, admin | One order |
| PATCH | `/orders/:id/status` | seller, admin | `{ status }`. Moves the order forward |
| POST | `/orders/:id/cancel` | buyer, seller of an item, admin | Optional `{ reason }`. Returns the stock |

Checkout body:

```json
{
  "paymentMethod": "cash_on_delivery",
  "shippingAddress": {
    "fullName": "Ada Customer",
    "phone": "08012345678",
    "address": "12 Market Road",
    "city": "Abeokuta",
    "state": "Ogun"
  }
}
```

`paymentMethod` is one of `card`, `wallet` or `cash_on_delivery`.

### Order lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending: checkout
    pending --> confirmed
    confirmed --> accepted
    accepted --> preparing
    preparing --> out_for_delivery
    out_for_delivery --> delivered
    pending --> cancelled
    confirmed --> cancelled
    accepted --> cancelled
    preparing --> cancelled
    delivered --> [*]
    cancelled --> [*]
```

- Any other move is rejected with `409`.
- The person who placed the order can cancel only while it is `pending` or `confirmed`.
- Cancelling returns the reserved stock exactly once, even if two cancel requests arrive together.
- An order stores a copy of each product's name and price, so later price changes never alter past orders.

### Response format

Success:

```json
{ "success": true, "data": { } }
```

Error:

```json
{ "success": false, "message": "Not enough stock for \"Frozen Fish\"" }
```

Validation errors add a `details` array listing each invalid field. Common status codes: `400` bad input, `401` not logged in, `403` not allowed, `404` not found, `409` conflict (stock, duplicate, invalid status change), `422` validation failed, `429` too many requests.

## Quick test with HTTPie

```bash
export B=http://localhost:4100/api

http POST $B/auth/register name="Ada" email=ada@test.com password=password123
http POST $B/auth/login email=ada@test.com password=password123

export TOKEN=<accessToken from the login response>

http GET $B/cart "Authorization:Bearer $TOKEN"
```

Use `:=` for numbers (`quantity:=2`) and `=` for strings.

## Creating an admin

Registration only allows `customer` and `seller`. To create an admin, register normally and change the user's `role` to `admin` directly in the database:

```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## Project status

Working: auth, categories, products, cart, orders, caching and rate limiting.

Not built yet:

- **Payments**: `paymentMethod` is recorded, but no payment provider is connected.
- **Expiring unpaid orders**: orders get an `expiresAt` time, but nothing cancels them automatically yet.
- **AI module**: `src/ai/` is a placeholder and is not mounted on the app.
- **Automated tests**.

## License

Add a license of your choice (for example MIT) before publishing.
