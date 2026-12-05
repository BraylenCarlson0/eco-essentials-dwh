select
    campaign_id       as promo_campaign_id,
    campaign_name     as promo_campaign_name,
    campaign_discount as promo_campaign_discount
from {{ source('transactional', 'promotional_campaign') }}
where coalesce("_fivetran_deleted", false) = false