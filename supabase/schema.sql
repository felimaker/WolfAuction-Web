-- WolfAuction Pre-Registration Table
CREATE TABLE IF NOT EXISTS public.pre_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  phone_country_code text NOT NULL DEFAULT '+1' CHECK (phone_country_code ~ '^\+\d{1,4}$'),
  phone_number text NOT NULL CHECK (phone_number ~ '^\d{7,15}$'),
  has_whatsapp boolean NOT NULL DEFAULT true,
  email text CHECK (email IS NULL OR (char_length(email) <= 160 AND email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$')),
  source text DEFAULT 'index' CHECK (source IS NULL OR char_length(source) <= 40),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.pre_registrations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.pre_registrations FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT INSERT ON public.pre_registrations TO anon, authenticated;

DROP POLICY IF EXISTS "Allow public pre-registration inserts" ON public.pre_registrations;
CREATE POLICY "Allow public pre-registration inserts"
  ON public.pre_registrations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
