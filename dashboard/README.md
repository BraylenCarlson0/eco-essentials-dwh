# Eco Essentials Dashboard

A web dashboard on top of the Eco Essentials warehouse. It shows how sales and the email campaigns are doing, so someone in marketing can check the numbers without writing SQL.

**Live:** https://eco-essentials-dashboard.vercel.app

**Built with:** React · Recharts · Node/Express · Snowflake · Vercel

---

## What it shows

- **KPIs:** total revenue, total orders, share of revenue from promo campaigns, and email-to-purchase rate
- **Email funnel:** sent → opened → clicked → purchased
- **Monthly revenue:** organic vs campaign, stacked by month
- **Revenue by promo campaign:** highest first

All the numbers come straight from the `PROD` tables that dbt builds.

---

## How it works

```mermaid
flowchart LR
    A[Browser] --> B[Express API]
    B --> C[(Snowflake PROD)]
```

1. The **React** page asks the API for data.
2. The **Express** API runs a fixed set of SQL queries (in `server/queries.js`) and returns the results as JSON.
3. The API connects to **Snowflake** with a key pair as a **read-only user**, so the dashboard can't change any data.

The browser never sees the Snowflake login. The key stays on the server.

Results are cached for 15 minutes, so the warehouse doesn't have to wake up every time someone opens the page.

---

## Running it locally

You'll need Node.js 20+ and a Snowflake user with a key pair.

```bash
cd dashboard
cp .env.example .env    # fill in your Snowflake details
npm install
npm run dev
```

Then open http://localhost:5173.

The `.env` file is gitignored. Never commit it or the `.p8` key.

---

## Read-only Snowflake user

I set up a separate user for the dashboard that can only read the warehouse:

```sql
create role if not exists DASHBOARD_READER;
grant usage on warehouse <WAREHOUSE> to role DASHBOARD_READER;
grant usage on database ECOESSENTIALS_DWH to role DASHBOARD_READER;
grant usage on schema ECOESSENTIALS_DWH.PROD to role DASHBOARD_READER;
grant select on all tables in schema ECOESSENTIALS_DWH.PROD to role DASHBOARD_READER;
grant select on future tables in schema ECOESSENTIALS_DWH.PROD to role DASHBOARD_READER;

create user if not exists DASHBOARD_SVC type = service
  default_role = DASHBOARD_READER
  default_warehouse = <WAREHOUSE>
  rsa_public_key = '<public key>';
grant role DASHBOARD_READER to user DASHBOARD_SVC;
```

---

## Deployment

The dashboard is hosted on **Vercel** and redeploys automatically when something in `dashboard/` changes on `main`.

- The React app is served as a static site.
- The Express API runs as a Vercel Function (`api/index.js`).
- The Snowflake settings and private key are stored as environment variables in Vercel, not in the repo. On Vercel the key goes in `SNOWFLAKE_PRIVATE_KEY` instead of a file path.
