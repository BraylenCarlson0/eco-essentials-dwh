select
    md5(cast(promo_campaign_id as varchar)) as promo_campaign_key,
    promo_campaign_id,
    promo_campaign_name,
    promo_campaign_discount
from {{ ref('stg_promotional_campaign') }}