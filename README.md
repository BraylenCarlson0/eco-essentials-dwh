# Eco Essentials: Sales & Email Campaign Performance

A dashboard for marketing and leadership, built on the `ECOESSENTIALS_DWH.PROD` Snowflake warehouse.
It's the visualization layer of the Eco Essentials data warehouse project. Run all commands below from this `dashboard/` folder.

**Live:** https://eco-essentials-dashboard.vercel.app

```
Browser (React + Recharts)  ──/api/*──▶  Express API (Node)  ──key-pair JWT──▶  Snowflake
        :5173                              127.0.0.1:3001
```

The front end only ever calls `/api/*`. All Snowflake settings and the private key stay in the
Node process.

## What it shows

| Section | Source |
|---|---|
| KPI cards: Total Revenue, Total Orders, Campaign Revenue %, Email-to-Purchase Rate ("5 of 34") | `/api/kpis`, `/api/funnel` |
| Email funnel: Sent → Opened → Clicked → Purchased, each with % of Sent | `/api/funnel` |
| Monthly revenue, stacked Organic vs Campaign (with a table toggle) | `/api/monthly` |
| Revenue by promo campaign, highest first | `/api/campaigns` |

Every card loads on its own and has its own loading skeleton and error state with a **Retry** button,
so one failed query doesn't blank the page.

The SQL is the verified answer key, unchanged, in [`server/queries.js`](server/queries.js).

## Why Node/Express for the backend

- One language and one toolchain for the whole repo. A single `npm install` and `npm run dev` runs everything.
- Snowflake's official `snowflake-sdk` supports key-pair (JWT) auth natively.
- The API is four read-only endpoints, so a heavier framework wouldn't add anything.

## Prerequisites

- Node.js 20+ (built and tested on Node 24)
- A Snowflake user with an RSA public key registered and the matching unencrypted PKCS#8 private key on disk.
  To set one up:
  ```bash
  mkdir -p ~/snowflake_keys && cd ~/snowflake_keys
  openssl genrsa 2048 | openssl pkcs8 -topk8 -inform PEM -out rsa_key.p8 -nocrypt
  openssl rsa -in rsa_key.p8 -pubout -out rsa_key.pub
  chmod 600 rsa_key.p8
  ```
  Then in Snowflake: `alter user <USER> set rsa_public_key='<contents of rsa_key.pub without header/footer>';`

## Setup and run

```bash
cp .env.example .env      # then fill in your values (already done on this machine)
npm install
npm run dev               # starts the API on :3001 and the web app on :5173
```

Open <http://localhost:5173>.

| Script | What it does |
|---|---|
| `npm run dev` | API (auto-restarts on change) and Vite dev server together |
| `npm run server` / `npm run client` | Run either half on its own |
| `npm run build` | Production build of the front end into `client/dist` |
| `npm start` | API only, no watch |

### `.env` keys

| Key | Example |
|---|---|
| `SNOWFLAKE_ACCOUNT` | Your account identifier, e.g. `ORGNAME-ACCOUNTNAME` |
| `SNOWFLAKE_USER` | `DASHBOARD_SVC` (the read-only service user below) |
| `SNOWFLAKE_ROLE` | `DASHBOARD_READER` |
| `SNOWFLAKE_WAREHOUSE` | Your warehouse |
| `SNOWFLAKE_DATABASE` / `SNOWFLAKE_SCHEMA` | `ECOESSENTIALS_DWH` / `PROD` |
| `SNOWFLAKE_PRIVATE_KEY_PATH` | `~/snowflake_keys/dashboard_svc.p8` (`~` is expanded). Used locally. |
| `SNOWFLAKE_PRIVATE_KEY` | The key's PEM text. Used on Vercel instead of a path, and wins if both are set. |
| `PORT` | `3001` |

## API

All endpoints are `GET` and return JSON. Numbers are already numeric, and keys are camelCase.

- `/api/kpis` → `{ totalRevenue, totalOrders, campaignRevenuePct }`
- `/api/funnel` → `{ sent, opened, clicked, purchased }`
- `/api/monthly` → `[{ monthNumber, monthName, organicRevenue, campaignRevenue }]`
- `/api/campaigns` → `[{ promoCampaignName, revenue }]`
- `/api/health` → `{ ok: true }` (no Snowflake call)

## Security notes

- **Credentials stay server-side.** The key is read from `SNOWFLAKE_PRIVATE_KEY_PATH` into memory at
  connect time. It's never copied into the repo, logged, or sent to the browser.
- **Git.** `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `*.p8`, `*.pem` and `*.key`.
- **Nothing reaches the bundle.** Vite is pointed at an empty `envDir`, so no variable from `.env` can
  leak into the client build. You can check with
  `npm run build && grep -rE "PRIVATE KEY|SNOWFLAKE_|\.p8" client/dist`, which should print nothing.
- **Fixed queries only.** The client can't send SQL. If Snowflake returns an error, the browser gets a generic
  message (`Could not load data from Snowflake`) and the details go only to the API console.
- **Local only.** The API binds to `127.0.0.1`.
- **Read-only service user.** Both local dev and the hosted site connect as `DASHBOARD_SVC`, which can only
  read `ECOESSENTIALS_DWH.PROD`. An admin creates it once (replace `<WAREHOUSE>` and the public key):
  ```sql
  create role if not exists DASHBOARD_READER;
  grant usage on warehouse <WAREHOUSE> to role DASHBOARD_READER;
  grant usage on database ECOESSENTIALS_DWH to role DASHBOARD_READER;
  grant usage on schema ECOESSENTIALS_DWH.PROD to role DASHBOARD_READER;
  grant select on all tables in schema ECOESSENTIALS_DWH.PROD to role DASHBOARD_READER;
  grant select on future tables in schema ECOESSENTIALS_DWH.PROD to role DASHBOARD_READER;
  create user if not exists DASHBOARD_SVC type = service
    default_role = DASHBOARD_READER default_warehouse = <WAREHOUSE>
    rsa_public_key = '<contents of dashboard_svc.pub without header/footer>';
  grant role DASHBOARD_READER to user DASHBOARD_SVC;
  ```

## Deploying to Vercel (public link)

The hosted dashboard is a **public link**, **https://eco-essentials-dashboard.vercel.app**: anyone with the URL can view it, with no login. That's
intentional for this demo, since the data is fictional. Even so, the link exposes only chart data:

- **Read-only service account.** Vercel connects as `DASHBOARD_SVC` with role `DASHBOARD_READER`, which can
  only `SELECT` from `ECOESSENTIALS_DWH.PROD` and use the warehouse. Its key is
  `~/snowflake_keys/dashboard_svc.p8` and is used for nothing else. Admin keys are never used by the dashboard.
- **Fixed queries only**, with a generic error message, the same as locally.
- **Caching.** Results are cached for 15 minutes in the function and on Vercel's CDN. A busy link still runs each
  query at most about once per 15 minutes, so public traffic can't keep the warehouse running.

How it's laid out on Vercel:

```
https://eco-essentials-dashboard.vercel.app/        → client/dist (built React app, served from the CDN)
https://eco-essentials-dashboard.vercel.app/api/*   → api/index.js → server.js (Express, one Vercel Function)
```

`vercel.json` builds with Vite (`npm run build` → `client/dist`) and rewrites `/api/*` to the `api/index.js`
function. That function re-exports the same Express app (`server.js`) you run locally. Vercel's Express preset
isn't used, because it sends `/` to Express instead of the React page.

### Environment variables on Vercel (Production and Preview)

| Key | Value |
|---|---|
| `SNOWFLAKE_ACCOUNT` | Your account identifier |
| `SNOWFLAKE_USER` | `DASHBOARD_SVC` |
| `SNOWFLAKE_ROLE` | `DASHBOARD_READER` |
| `SNOWFLAKE_WAREHOUSE` / `SNOWFLAKE_DATABASE` / `SNOWFLAKE_SCHEMA` | your warehouse / `ECOESSENTIALS_DWH` / `PROD` |
| `SNOWFLAKE_PRIVATE_KEY` | Contents of `dashboard_svc.p8`. Add it with `vercel env add SNOWFLAKE_PRIVATE_KEY production < ~/snowflake_keys/dashboard_svc.p8` |

### Shipping changes

Push to `main` and Vercel builds and deploys automatically. Pull requests get their own preview URL.
`vercel deploy --prod` also works from the CLI.

### Rotating the service key

1. Generate a new pair (see Prerequisites).
2. `alter user DASHBOARD_SVC set rsa_public_key_2 = '...'`.
3. Update `SNOWFLAKE_PRIVATE_KEY` on Vercel and redeploy.
4. `alter user DASHBOARD_SVC unset rsa_public_key`.

## Troubleshooting

When a card shows an error, the real cause is printed in the terminal running the API (`[api]` lines).

| API log message | Fix |
|---|---|
| `ENOENT ... rsa_key.p8` | `SNOWFLAKE_PRIVATE_KEY_PATH` is wrong, or the file is missing. |
| `JWT token is invalid` | The public key registered on the user doesn't match the private key, or the account identifier is wrong. Check with `desc user <USER>` (`RSA_PUBLIC_KEY_FP`). |
| `Missing env vars: ...` | `.env` is missing or incomplete. Copy it from `.env.example`. |
| `No active warehouse` / `does not exist or not authorized` | Check the warehouse, database and schema names, and that the role has access to them. |
| Cards say "Could not reach the data service" | The API isn't running. Start it with `npm run dev` or `npm run server`. |

The first load after a warehouse has been suspended can take a few seconds while it resumes.
