# Forma

[Open the public demo](https://forma-courses-5653.sparklingshortbread128.chatgpt.site) · [Build and test runs](https://github.com/Prince5653/COURSE-SELLING-APP/actions/workflows/ci.yml)

Forma is a creative course store built with React 19, Vite 8, Express 5 and MongoDB. Choose a workshop, read its first lesson, enroll and pick up where you left off. Instructors can publish text-based courses and archive them while preserving access for existing students.

![Forma storefront with a featured Blender workshop, topic filters and course artwork](docs/storefront.webp)

## Try the demo

1. Search for **Figma**, open the course and try its first exercise. Press `/` to focus search.
2. Bookmark a course or add it to your bag. Both lists live in this browser.
3. Sign in with ChatGPT and complete the demo checkout. No payment details or money are collected.
4. Open **My learning**, complete a lesson and reload. Your progress is saved.
5. Try **Instructor studio** to create and edit a practice course that only you can see.

The nine sample courses include 28 short project-based lessons. The instructors are fictional. [Artwork credits and generation prompts](docs/artwork.md) cover the hero, covers and portraits.

## Choose a runtime

| Capability | Hosted demo | Express app in this repository |
| --- | --- | --- |
| Storage | Cloudflare D1 | MongoDB through Mongoose 9 |
| Accounts | ChatGPT sign-in through Sites | Email and password with separate student and instructor accounts |
| Publishing | Private practice courses per visitor | Invited instructors publish to the shared catalog |
| Checkout | Simulation only | Local demo, free enrollment or Stripe Checkout in USD |
| Entry point | `web/server/worker.js` | `index.js` |

Both use the same React app, sample catalog and course validation. Their accounts and databases are independent. The public demo runs on ChatGPT Sites. It does not connect to a local MongoDB instance or accept live Stripe payments.

## Run the Express app

Use Node.js 22.17 or newer in the 22.x line, npm and a running MongoDB server. The default database is `mongodb://127.0.0.1:27017/course-selling-app`. If you prefer Docker for development, you can start a temporary database with `docker run --rm --name forma-dev-db -p 127.0.0.1:27017:27017 mongo:8.0`. Stopping that temporary container removes its data.

```bash
git clone https://github.com/Prince5653/COURSE-SELLING-APP.git
cd COURSE-SELLING-APP
npm ci
npm --prefix web ci
npm run setup
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000). The setup script creates missing local values in `.env`, including separate random signing secrets and an instructor invite. It preserves existing nonempty settings. Use [the environment example](.env.example) as a reference. Keep real credentials out of Git.

For live editing, run `npm run dev` and `npm run dev:web` in separate terminals. Open the Vite URL. The dev proxy expects the API on port 3000. The compiled client is served directly by Express after `npm run build`.

### Publish a course locally

Open **Instructor access** in the footer and choose **New to Forma? Sign up**. Enter the code from `ADMIN_INVITE` in your local environment. Add a title, description, HTTPS cover image URL, price, category, level and at least two text lessons. The first lesson is public. Prices use USD and zero makes the course free. Sign out and create a student account to try enrollment.

## Deploy the full store

The [Dockerfile](Dockerfile) builds the client and serves it with Express in a single container. It runs as the Node user and checks `GET /api/health`. A container needs its own reachable MongoDB URL. Use a separate database for demos and for every payment environment.

```bash
docker build -t forma-marketplace:local .
docker run --rm --env-file .env.production -p 127.0.0.1:3000:3000 forma-marketplace:local
```

Create the untracked `.env.production` on the deployment host or inject these values through its secret manager. Use an HTTPS endpoint in front of the production process so browsers can send the secure login cookie. Direct Node hosting uses the same install and build commands as local development, followed by `NODE_ENV=production npm start`.

| Setting | Purpose |
| --- | --- |
| `MONGO_URL` | MongoDB connection string with a database name. Startup fails if it cannot connect. |
| `JWT_USER_PASSWORD`, `JWT_ADMIN_PASSWORD` | Two distinct, randomly generated secrets of at least 32 characters each. |
| `ADMIN_INVITE` | Instructor signup code. Leaving it unset disables new instructor registrations. |
| `NODE_ENV` | Set to `production` on the server. The Docker image already does this. |
| `PORT` | HTTP port, default 3000. |
| `DEMO_MODE` | Set `true` only for an isolated production demo without Stripe. It unlocks courses without payment. |
| `APP_URL` | Exact public origin for Stripe redirects, such as `https://courses.example.com`, without a trailing slash. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Matching server-side API key and endpoint signing secret. Configure both with `APP_URL`. |

Production starts with an empty catalog on a fresh database. Publish your own material from the studio. Without Stripe and with demo mode off, free courses work and paid checkout is disabled. Stripe mode excludes all bundled samples.

### Connect Stripe

1. Configure Stripe test credentials first and register `POST /api/v1/stripe/webhook` on the public HTTPS Express origin.
2. Subscribe to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. The handler checks the signature against the raw body and grants access only for paid Forma sessions. Repeated deliveries use the same student and course keys.
3. Buy a test course, confirm webhook delivery and check **My learning**. A successful browser redirect alone never grants access.
4. Set up separate production credentials, webhook and database before taking payments.

See [Stripe Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment) and [webhook signatures](https://docs.stripe.com/webhooks/signature). The app uses a single merchant account. Automated refunds, instructor payouts and tax calculation are outside this implementation.

## API and tests

The browser uses a seven-day HTTP-only cookie. API clients can also send the returned token in `Authorization: Bearer <token>`. Routes below are relative to `/api/v1`.

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /course/preview` | Anyone | Course details, lesson outlines and first lesson |
| `POST /user/signup`, `POST /user/signin` | Anyone | Student account and sign-in |
| `GET /user/session`, `POST /user/logout` | Anyone | Current account and cookie logout |
| `POST /course/purchase` | Student | Send `{"courseIds":["…"]}` or `{"courseId":"…"}`. Prices come from the server. |
| `GET /user/purchases` | Student | Enrolled lessons and progress |
| `PUT /user/progress` | Student | Send a course ID and zero-based completed lesson indices |
| `POST /admin/signup`, `POST /admin/signin` | Instructor | Registration needs an invite code |
| `GET /admin/course/bulk`, `POST /admin/course` | Instructor | List own courses or create one |
| `PUT /admin/course/:courseId`, `DELETE /admin/course/:courseId` | Owner | Update or archive |

Run `npm run build` before `npm test`. The suite checks Express against a uniquely named throwaway database on localhost, Stripe with synthetic signed events, and the compiled Sites worker with an in-memory SQLite adapter. Set `TEST_MONGO_URL` for a different test server. Tests drop only the generated test database.

[GitHub Actions](.github/workflows/ci.yml) installs both lockfiles, builds both targets and runs tests on pushes and pull requests. Publishing a new Sites version is a separate operation. Its source root is `web/`, with D1 bound as `DB`. After editing `web/db/schema.ts`, run `npm --prefix web run db:generate` and commit the resulting migration. The worker trusts identity headers supplied by Sites and must stay behind that integration.
