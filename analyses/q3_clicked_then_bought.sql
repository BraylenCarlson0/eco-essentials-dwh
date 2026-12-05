-- Q3: How many customers clicked a marketing email and then bought something afterward?
select
    count(distinct e.customer_key) as customers_who_clicked_then_bought
from {{ ref('fact_email_events') }} e
join {{ ref('fact_sales') }} s
    on e.customer_key = s.customer_key
where e.event_type = 'CLICK'
  and s.date_key > e.event_date_key