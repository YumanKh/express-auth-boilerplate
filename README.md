# Express Auth Boilerplate

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/License-0BSD-lightgrey)

A production-shaped authentication starter for Express and TypeScript. Clone it, point it at a database, and start writing your own routes instead of rewriting registration, login and token rotation for the fifth time.

## Table of contents

- [What you get](#what-you-get)
- [Stack](#stack)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Authentication design](#authentication-design)
- [API reference](#api-reference)
- [Data model](#data-model)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Testing](#testing)
- [Using this as a boilerplate](#using-this-as-a-boilerplate)
- [Before deploying](#before-deploying)
- [Not included](#not-included)
- [License](#license)

## What you get

- Registration, login, logout, and refresh token rotation
- Short-lived JWT access tokens, long-lived refresh tokens stored hashed in the database
- Account management: update profile, change password, delete account
- Route protection through a `requireAuth` middleware
- Per-request validation with Zod schemas, so a malformed body never reaches a service
- Rate limiting keyed on a device cookie with an IP fallback
- Security headers, CORS with credentials, and a typed, fail-fast environment configuration
- Integration tests covering every route against a dedicated test database

## Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js, ESM |
| Language | TypeScript (`nodenext`, strict) |
| Framework | Express 5 |
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| Hashing | bcryptjs (passwords), SHA-256 (refresh tokens) |
| Tokens | jsonwebtoken |
| Security | helmet, cors, express-rate-limit |
| Testing | Vitest, supertest |

## Project structure

```
backend/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
└── src/
    ├── api/
    │   ├── controllers/     HTTP layer: parse, validate, map to status codes
    │   ├── middlewares/     requireAuth, rate limiters
    │   ├── repositories/    Prisma queries, nothing else
    │   ├── routes/          route declarations
    │   └── services/        business logic, database-agnostic
    ├── lib/                 prisma client, token, password, deviceId, cookie config
    ├── schemas/             Zod schemas per domain
    ├── tests/               integration tests
    ├── types/               Express request augmentation
    ├── app.ts               middleware chain and router mounting
    ├── config.ts            validated environment variables
    └── server.ts            entry point
```

## Architecture

Four layers, each with one responsibility:

```
route → controller → service → repository → database
```

- **Route** declares the path, the verb, and the middleware chain.
- **Controller** owns HTTP. It validates the body with `safeParse`, reads `req.userId`, and maps outcomes to status codes. It never touches Prisma.
- **Service** owns the logic. It returns `null` for an expected failure, such as a wrong password, and throws only on the unexpected.
- **Repository** owns persistence. It contains Prisma calls and nothing else, which keeps the services testable and the ORM swappable.

Error handling is explicit: every controller wraps its service call in `try/catch` and returns its own status codes. There is no centralized error middleware, by design, so the path from request to response stays readable.

## Authentication design

**Access token.** A JWT signed with `JWT_SECRET`, carrying only the user id, valid 15 minutes. The client sends it as `Authorization: Bearer <token>`. It is never stored in a cookie, so it cannot be replayed by a cross-site request.

**Refresh token.** A random opaque string, valid 30 days, returned in an `httpOnly` cookie scoped to `/auth`. The database stores only its SHA-256 hash: a dump of the `RefreshToken` table gives an attacker nothing usable.

**Rotation.** Every call to `/auth/refresh` invalidates the token it consumed and issues a new one. A stolen refresh token is therefore useful only until the legitimate client refreshes.

**Device cookie.** A non-rotating random identifier set at register and login. Rate limiters key on it so that users sharing one public IP, behind corporate NAT or CGNAT, do not consume each other's quota. The IP remains the fallback for clients that send no cookie, since a client-controlled value can never be the only defence.

**Cascade.** Deleting a user deletes their refresh tokens through `onDelete: Cascade`, so no session survives the account.

## API reference

All request and response bodies are JSON. Cookies are set automatically by the server.

### Auth

| Method | Path | Auth | Body |
|---|---|---|---|
| `POST` | `/auth/register` | none | `{ name, email, password }` |
| `POST` | `/auth/login` | none | `{ email, password }` |
| `POST` | `/auth/refresh` | refresh cookie | none |
| `POST` | `/auth/logout` | refresh cookie | none |

`register` returns `201` with `{ user, accessToken }` and sets the refresh and device cookies. A duplicate email returns `409`.

`login` returns `200` with the same shape. An unknown email and a wrong password both return `401` with an identical message, so the endpoint cannot be used to discover which addresses have an account.

`refresh` returns `200` with a fresh `accessToken` and a rotated refresh cookie, or `401` if the token is missing, unknown or expired.

`logout` deletes the stored token and clears the cookie.

### Users

| Method | Path | Auth | Body |
|---|---|---|---|
| `PATCH` | `/users/me/data` | Bearer | `{ name?, email?, avatar? }` |
| `PATCH` | `/users/me/password` | Bearer | `{ currentPassword, newPassword }` |
| `DELETE` | `/users/me` | Bearer | `{ password }` |

`/users/me/data` requires at least one field, enforced by a Zod `refine`.

`/users/me/password` and `DELETE /users/me` both re-verify the current password before acting, so a stolen access token alone is not enough to lock a user out of their own account.

### Status codes

| Code | Meaning in this API |
|---|---|
| `400` | The body failed schema validation |
| `401` | No valid authentication, or wrong credentials |
| `404` | Authenticated, but the resource no longer exists |
| `409` | Email already registered |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |

## Data model

```prisma
model User {
  id            Int      @id @default(autoincrement())
  name          String
  email         String   @unique
  avatar        String?
  password      String
  createdAt     DateTime @default(now())
  refreshTokens RefreshToken[]
}

model RefreshToken {
  id          Int      @id @default(autoincrement())
  hashedToken String   @unique
  expiresAt   DateTime
  userId      Int
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
}
```

## Getting started

### Prerequisites

- Node.js 20 or later
- A running PostgreSQL instance

### Install

```bash
git clone https://github.com/YumanKh/express-auth-boilerplate.git
cd express-auth-boilerplate/backend
npm install
```

### Configure

Copy `.env.example` to `.env` and fill in the values, then create the schema:

```bash
npx prisma migrate dev
```

### Run

```bash
npm run dev
```

The server listens on `PORT`, 3000 by default.

## Environment variables

| Variable | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/mydb` | PostgreSQL connection string |
| `JWT_SECRET` | a long random string | Signs access tokens |
| `PORT` | `3000` | Listening port |
| `NODE_ENV` | `development` \| `production` \| `test` | Enables `secure` cookies in production |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin |

`src/config.ts` parses these with Zod at startup. A missing or malformed variable crashes the process immediately rather than producing a confusing failure later.

## Scripts

| Script | Action |
|---|---|
| `npm run dev` | Start with `tsx watch` |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run the compiled build |
| `npm test` | Run the test suite against `.env.test` |
| `npm run migrate:test` | Apply migrations to the test database |

## Testing

Tests are integration tests: they drive real HTTP requests through the full middleware chain with supertest, against a real PostgreSQL database. Nothing is mocked, so a passing suite means the routes genuinely work.

Create a separate database:

```bash
psql -U postgres -c "CREATE DATABASE auth_boilerplate_test;"
```

Add a `.env.test` pointing at it, then:

```bash
npm run migrate:test
npm test
```

Each test file asserts that `DATABASE_URL` names a test database before touching anything, which makes it impossible to wipe a development or production table by accident. Files run sequentially rather than in parallel, since they share one database.

## Using this as a boilerplate

1. Change `name`, `description` and `author` in `package.json`.
2. Point `DATABASE_URL` at your own database and generate a fresh `JWT_SECRET`.
3. Add your domain models to `schema.prisma` alongside `User`, then run `npx prisma migrate dev`.
4. Add a folder per domain across the four layers, following the pattern of `users`.
5. Mount the new router in `app.ts`.
6. Adjust the rate limits in `src/api/middlewares/auth.limiters.ts` to your traffic.

## Before deploying

- Set `NODE_ENV=production` so cookies are sent with the `secure` flag.
- Set `FRONTEND_URL` to the real origin. CORS with credentials cannot use a wildcard.
- If your frontend and API sit on different domains, `sameSite: "strict"` will prevent the refresh cookie from ever being sent. Serve both from the same site, or switch to `sameSite: "none"`.
- Behind a reverse proxy, `app.set("trust proxy", 1)` must be set, otherwise every client is rate limited as one.
- Run `npx prisma migrate deploy`, never `migrate dev`, outside development.
- Replace the in-memory rate limit store with a shared one, such as Redis, as soon as you run more than one instance.
- Schedule a cleanup of expired rows in `RefreshToken`. The table only grows otherwise.

## Not included

Deliberate omissions, each a decision rather than an oversight:

- Structured logging. pino is installed and intended, but not wired up yet.
- Centralized error middleware. Explicit `try/catch` was preferred for readability.
- Email verification and password reset, which both need a mail provider.
- Roles and permissions. Authentication is here, authorization is domain-specific.
- OAuth providers.
- Refresh token revocation on password change.
- A `409` on profile update when the new email is already taken. It currently surfaces as a `500`.

## License

2026 Yuman Khoufache. Free of rights. Use it, modify it, ship it, no attribution required.

## Author

**Yuman Khoufache**
[GitHub](https://github.com/YumanKh) · [LinkedIn](https://linkedin.com/in/yuman-khoufache)