-- Q2: For each email campaign, how many emails were sent, opened, and clicked?
select
    c.email_campaign_name,
    sum(case when e.event_type = 'SENT'  then 1 else 0 end) as sent,
    sum(case when e.event_type = 'OPEN'  then 1 else 0 end) as opened,
    sum(case when e.event_type = 'CLICK' then 1 else 0 end) as clicked
from {{ ref('fact_email_events') }} e
join {{ ref('dim_email_campaign') }} c
    on e.email_campaign_key = c.email_campaign_key
group by c.email_campaign_name
order by clicked desc