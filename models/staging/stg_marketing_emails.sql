select
    emaileventid                    as email_event_id,
    emailid                         as email_id,
    emailname                       as email_name,
    campaignid                      as email_campaign_id,
    campaignname                    as email_campaign_name,
    customerid                      as customer_id,
    subscriberid                    as subscriber_id,
    subscriberemail                 as subscriber_email,
    subscriberfirstname             as first_name,
    subscriberlastname              as last_name,
    sendtimestamp::timestamp_ntz    as send_timestamp,
    eventtype                       as event_type,
    eventtimestamp::timestamp_ntz   as event_timestamp
from {{ source('email', 'marketing_emails') }}