select
    email_event_id,
    to_number(to_char(send_timestamp::date, 'YYYYMMDD'))         as send_date_key,
    to_number(to_char(event_timestamp::date, 'YYYYMMDD'))        as event_date_key,
    md5(upper(trim(first_name)) || '|' || upper(trim(last_name))) as customer_key,
    md5(cast(email_id as varchar))                                as email_key,
    md5(cast(email_campaign_id as varchar))                       as email_campaign_key,
    event_type
from {{ ref('stg_marketing_emails') }}