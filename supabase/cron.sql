-- Run in Supabase after the "reminders" function is deployed. Safe to run again.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('taskiii-reminders', '* * * * *', $job$
  select net.http_post(
    url := 'https://asjylqdszslnyoxeypno.supabase.co/functions/v1/reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select cron_secret from public.push_keys where id = 1)
    ),
    body := '{}'::jsonb
  )
$job$);
