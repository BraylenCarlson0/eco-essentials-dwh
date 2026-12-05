select
    ol.order_line_id,
    ol.order_id,
    to_number(to_char(o.order_timestamp::date, 'YYYYMMDD'))       as date_key,
    md5(upper(trim(c.first_name)) || '|' || upper(trim(c.last_name))) as customer_key,
    md5(cast(ol.product_id as varchar))                           as product_key,
    md5(cast(ol.promo_campaign_id as varchar))                    as promo_campaign_key,
    ol.quantity,
    ol.discount,
    ol.price_after_discount
from {{ ref('stg_order_line') }} ol
join {{ ref('stg_order') }} o
    on ol.order_id = o.order_id
left join {{ ref('stg_customer') }} c
    on o.customer_id = c.customer_id