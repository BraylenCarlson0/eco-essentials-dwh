# Eco Essentials Data Warehouse

A data pipeline and warehouse for an eco-friendly cookware company. It combines **online sales** with **marketing email data** to answer one question: **do people who click our emails go on to buy?**

**Built with:** Fivetran · Snowflake · dbt · SQL · React · Vercel

Finalized Dashboard: React and Vercel with Data coming from Snowflake

###  [View the live dashboard →](https://eco-essentials-dashboard.vercel.app)

Revenue, orders, the email funnel, organic vs campaign revenue by month, and revenue by promo campaign, all read live from the warehouse.

---

## How it works

```mermaid
flowchart LR
    A[(Sales database)] --> C[(Snowflake)]
    B[Email data file] --> C
    C --> D[Clean data]
    D --> E[Data warehouse]
    E --> F[Business answers]
    E --> G[Live dashboard]
```

1. **Fivetran** copies the sales database and the email data into **Snowflake** every day.
2. **dbt** cleans the data and organizes it into a warehouse that's easy to query.
3. **dbt tests** check the data for problems like duplicates and missing values.
4. A **daily job** runs everything automatically at 3 AM.
5. A **web dashboard** ([`dashboard/`](dashboard/)) reads the finished tables with a read-only account and charts the results.

---

## The data model

The warehouse is organized as a **star schema**, with two main tables (facts) surrounded by lookup tables (dimensions):

| Fact table | One row per | Connects to |
|---|---|---|
| `fact_sales` | product on an order | date, customer, product, promo campaign |
| `fact_email_events` | email sent, opened or clicked | date, customer, email, email campaign |

**Customer** and **date** are shared by both tables. That's what lets you link someone's email clicks to their purchases.

The two sources don't share a customer ID, so `dim_customer` matches people by name and combines them into one list of **61 unique people**.

---

## What the data shows

- **Revenue:** $12,296 from 60 orders (January to June 2025). Sales peaked in **April**.
- **Promotions:** **86% of revenue** came from orders that used a promotional discount.
- **Email funnel:** 34 sent → 26 opened (76%) → 13 clicked (38%) → **5 purchased (14.7%)**

The queries are in the `analyses/` folder.

---

## Data quality

**33 automated tests** run every day and check that:
- IDs are unique and never empty
- Every sale and email event links to a real customer
- Email events are only `SENT`, `OPEN` or `CLICK`

---

## Project layout

```
models/
├── staging/    cleans each raw table
└── marts/      the warehouse: facts and dimensions
analyses/       business questions
dashboard/      live web dashboard (React + Express on Vercel)
```

---


## What I learned

- **How to apply Kimball dimensional modeling.** I started with a bus matrix, declared the grain of each fact table, and built conformed dimensions (customer and date) so sales and email data could be analyzed together.
- **How a modern data pipeline fits together.** Fivetran loads the raw data, Snowflake stores it, dbt transforms and tests it, and a scheduled job keeps it running every day without me touching it.
- **How to use AI tools while staying in charge.** I wrote the requirements and my own SQL answer key, reviewed the AI's plan before it built, and checked the dashboard against my queries and what I expect to see. Used AI to help create a visualization that updates within the pipeline and would be useful for stakeholders.

## Next steps

- Match customers by email instead of name
- Add alerts if the data stops updating

---

Based on the final project for **DATA 5360 (Data Warehousing)** at Utah State University.

**Braylen Carlson** · Information Systems and Data Analytics, Utah State University
