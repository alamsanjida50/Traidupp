
create or replace function public.notify_waitlist_signup()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_base text := 'https://rzkeakuieckulbaabjbd.supabase.co/functions/v1';
  v_anon text := 'sb_publishable_ne-XCXGh8MZcZUAuWvGEOQ_kMRZ-Erw';
  v_headers jsonb := jsonb_build_object(
    'Content-Type','application/json',
    'apikey', v_anon,
    'Authorization','Bearer '||v_anon
  );
begin
  perform net.http_post(
    url := v_base||'/append-waitlist-to-sheet',
    headers := v_headers,
    body := jsonb_build_object(
      'firstName', new.first_name,
      'email', new.email,
      'slug', new.slug,
      'submittedAt', to_char(new.created_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"')
    )
  );
  perform net.http_post(
    url := v_base||'/send-transactional-email',
    headers := v_headers,
    body := jsonb_build_object(
      'templateName','welcome-from-sanj',
      'recipientEmail', new.email,
      'idempotencyKey','welcome-sanj-'||lower(new.email),
      'from','Sanjida <sanjida@notify.traidupp.com>',
      'replyTo','traidupp@gmail.com',
      'templateData', jsonb_build_object('firstName', new.first_name)
    )
  );
  return new;
end;
$$;

drop trigger if exists trg_notify_waitlist_signup on public.waitlist_signups;
create trigger trg_notify_waitlist_signup
after insert on public.waitlist_signups
for each row execute function public.notify_waitlist_signup();
