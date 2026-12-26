-- One declaration per mailbox. The email column is already case-insensitive (citext);
-- this key also treats Gmail's dot and "+tag" variants, and +tags on any provider,
-- as the same address: ann.smith+2@gmail.com = annsmith@gmail.com.
alter table pledges add column if not exists email_key text generated always as (
  case when email is null then null
       when split_part(lower(email::text), '@', 2) in ('gmail.com', 'googlemail.com')
         then replace(split_part(split_part(lower(email::text), '@', 1), '+', 1), '.', '') || '@gmail.com'
       else split_part(split_part(lower(email::text), '@', 1), '+', 1) || '@' || split_part(lower(email::text), '@', 2)
  end) stored;
create unique index if not exists pledges_email_key_once on pledges (email_key) where email_key is not null;
