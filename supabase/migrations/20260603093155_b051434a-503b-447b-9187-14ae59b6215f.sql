CREATE TABLE public.playbook_visits (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  visited_at timestamptz not null default now(),
  user_agent text,
  referrer text
);
GRANT INSERT ON public.playbook_visits TO anon, authenticated;
GRANT ALL ON public.playbook_visits TO service_role;
ALTER TABLE public.playbook_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can insert visits" ON public.playbook_visits FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  first_name text not null,
  email text not null,
  created_at timestamptz not null default now()
);
GRANT INSERT ON public.waitlist_signups TO anon, authenticated;
GRANT ALL ON public.waitlist_signups TO service_role;
ALTER TABLE public.waitlist_signups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can join waitlist" ON public.waitlist_signups FOR INSERT TO anon, authenticated WITH CHECK (true);
