select distinct
    md5(cast(email_id as varchar)) as email_key,
    email_id,
    email_name
from {{ ref('stg_marketing_emails') }}