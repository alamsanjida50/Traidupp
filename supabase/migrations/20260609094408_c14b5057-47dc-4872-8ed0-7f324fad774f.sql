
CREATE TABLE public.workshop_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workshop_slug TEXT NOT NULL,
  environment TEXT NOT NULL CHECK (environment IN ('sandbox', 'live')),
  status TEXT NOT NULL DEFAULT 'paid',
  stripe_session_id TEXT NOT NULL UNIQUE,
  stripe_payment_intent_id TEXT,
  stripe_customer_id TEXT,
  amount_total INTEGER NOT NULL,
  currency TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  job_title TEXT,
  industry TEXT,
  company_name TEXT,
  vat_number TEXT,
  billing_address TEXT,
  current_ai_tools TEXT,
  workflows_to_improve TEXT,
  biggest_frustration TEXT,
  dietary_requirements TEXT,
  referral_source TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.workshop_bookings TO service_role;

ALTER TABLE public.workshop_bookings ENABLE ROW LEVEL SECURITY;

-- No anon/authenticated policies: this table is only accessed via edge functions
-- (service role bypasses RLS). Keeping it locked avoids exposing PII.

CREATE INDEX idx_workshop_bookings_slug_env_status
  ON public.workshop_bookings (workshop_slug, environment, status);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_workshop_bookings_updated_at
  BEFORE UPDATE ON public.workshop_bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.count_paid_workshop_bookings(p_slug TEXT, p_env TEXT)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::int
  FROM public.workshop_bookings
  WHERE workshop_slug = p_slug
    AND environment = p_env
    AND status = 'paid';
$$;

GRANT EXECUTE ON FUNCTION public.count_paid_workshop_bookings(TEXT, TEXT) TO service_role;
