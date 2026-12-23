## Course Selling API

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGO_URL` and use different long secrets for the JWT variables.
3. Install dependencies and start the API:

```bash
npm install
npm start
```

The API listens on port `3000` by default.

## Endpoints

User routes are mounted at `/api/v1/user`:

- `POST /signup` and `POST /signin`
- `GET /purchases` (requires `Authorization: Bearer <token>`)

Admin routes are mounted at `/api/v1/admin`:

- `POST /signup` and `POST /signin`
- `POST /course` (admin token required)
- `GET /course/bulk` (admin token required)
- `PUT /course/:courseId` (admin token required)
- `DELETE /course/:courseId` (admin token required)

Public course routes are mounted at `/api/v1/course`:

- `GET /preview`
- `POST /purchase` with `{ "courseId": "..." }` (user token required)

Passwords are stored as salted scrypt hashes. Duplicate email registrations and
duplicate purchases return a conflict response.