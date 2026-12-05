with days as (
    select
        dateadd(
            day,
            row_number() over (order by seq4()) - 1,
            '2020-01-01'::date
        ) as date_day
    from table(generator(rowcount => 4018))   -- about 11 years: 2020 through 2030
)

select
    to_number(to_char(date_day, 'YYYYMMDD')) as date_key,
    date_day,
    dayname(date_day)                         as day_name,
    case when dayname(date_day) in ('Sat', 'Sun')
         then true else false end             as is_weekend,
    day(date_day)                             as day_of_month,
    weekofyear(date_day)                      as week_of_year,
    month(date_day)                           as month_number,
    monthname(date_day)                       as month_name,
    quarter(date_day)                         as quarter,
    year(date_day)                            as year
from days