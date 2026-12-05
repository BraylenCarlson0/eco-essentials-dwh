select
    md5(cast(product_id as varchar)) as product_key,
    product_id,
    product_type,
    product_name,
    price
from {{ ref('stg_product') }}