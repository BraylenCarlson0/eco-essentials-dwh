select
    order_id,
    customer_id,
    order_timestamp
from {{ source('transactional', 'order') }}
where coalesce("_fivetran_deleted", false) = false