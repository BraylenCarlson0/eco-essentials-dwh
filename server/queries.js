// Verified answer-key SQL. Keep these exactly as written; table names resolve
// against SNOWFLAKE_DATABASE / SNOWFLAKE_SCHEMA set on the connection.

export const KPIS = `
select sum(price_after_discount) as total_revenue,
       count(distinct order_id) as total_orders,
       sum(case when promo_campaign_key is not null then price_after_discount else 0 end)
         / sum(price_after_discount) as campaign_revenue_pct
from FACT_SALES`;

export const FUNNEL = `
select count(distinct case when event_type='SENT'  then customer_key end) as sent,
       count(distinct case when event_type='OPEN'  then customer_key end) as opened,
       count(distinct case when event_type='CLICK' then customer_key end) as clicked
from FACT_EMAIL_EVENTS`;

export const PURCHASED = `
select count(distinct e.customer_key) as purchased
from FACT_EMAIL_EVENTS e join FACT_SALES s on e.customer_key = s.customer_key
where e.event_type = 'CLICK' and s.date_key > e.event_date_key`;

export const MONTHLY = `
select d.month_number, d.month_name,
       sum(case when s.promo_campaign_key is null then s.price_after_discount else 0 end) as organic_revenue,
       sum(case when s.promo_campaign_key is not null then s.price_after_discount else 0 end) as campaign_revenue
from FACT_SALES s join DIM_DATE d on s.date_key = d.date_key
group by 1, 2 order by 1`;

export const CAMPAIGNS = `
select c.promo_campaign_name, sum(s.price_after_discount) as revenue
from FACT_SALES s join DIM_PROMO_CAMPAIGN c on s.promo_campaign_key = c.promo_campaign_key
group by 1 order by 2 desc`;
