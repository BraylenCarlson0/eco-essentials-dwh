with customers as (
    select
        customer_id,
        first_name, last_name, phone, address, city, state, zip, country,
        upper(trim(first_name)) as match_first,
        upper(trim(last_name))  as match_last
    from {{ ref('stg_customer') }}
    qualify row_number() over (
        partition by upper(trim(first_name)), upper(trim(last_name))
        order by customer_id) = 1
),

subscribers as (
    select
        subscriber_id,
        subscriber_email as email,
        first_name, last_name,
        upper(trim(first_name)) as match_first,
        upper(trim(last_name))  as match_last
    from {{ ref('stg_marketing_emails') }}
    qualify row_number() over (
        partition by upper(trim(first_name)), upper(trim(last_name))
        order by subscriber_id) = 1
)

select
    md5(coalesce(c.match_first, s.match_first) || '|' ||
        coalesce(c.match_last,  s.match_last))   as customer_key,
    c.customer_id                                as postgres_customer_id,
    s.subscriber_id,
    coalesce(c.first_name, s.first_name)         as first_name,
    coalesce(c.last_name,  s.last_name)          as last_name,
    s.email,
    c.phone, c.address, c.city, c.state, c.zip, c.country,
    c.customer_id   is not null                  as is_purchaser,
    s.subscriber_id is not null                  as is_subscriber
from customers c
full outer join subscribers s
    on  c.match_first = s.match_first
    and c.match_last  = s.match_last