-- Q1: How much revenue did we make each month?
select
    d.month_name,
    sum(s.price_after_discount) as total_revenue
from {{ ref('fact_sales') }} s
join {{ ref('dim_date') }} d
    on s.date_key = d.date_key
group by d.month_number, d.month_name
order by d.month_number