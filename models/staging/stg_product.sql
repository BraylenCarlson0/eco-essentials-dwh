select
    product_id,
    product_type,
    product_name,
    price
from {{ source('transactional', 'product') }}
where coalesce("_fivetran_deleted", false) = false