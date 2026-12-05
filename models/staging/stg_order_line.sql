select
    order_line_id,
    order_id,
    product_id,
    campaign_id as promo_campaign_id,
    quantity,
    discount,
    price_after_discount
from {{ source('transactional', 'order_line') }}
where coalesce("_fivetran_deleted", false) = false