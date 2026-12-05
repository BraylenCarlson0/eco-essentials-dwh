select distinct
    md5(cast(email_campaign_id as varchar)) as email_campaign_key,
    email_campaign_id,
    email_campaign_name
from {{ ref('stg_marketing_emails') }}