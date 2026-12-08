REVOKE ALL ON public.workshop_bookings FROM anon, authenticated, PUBLIC;
GRANT ALL ON public.workshop_bookings TO service_role;

DROP POLICY IF EXISTS "Deny all access to anon" ON public.workshop_bookings;
DROP POLICY IF EXISTS "Deny all access to authenticated" ON public.workshop_bookings;

CREATE POLICY "Deny all access to anon"
  ON public.workshop_bookings
  FOR ALL
  TO anon
  USING (false)
  WITH CHECK (false);

CREATE POLICY "Deny all access to authenticated"
  ON public.workshop_bookings
  FOR ALL
  TO authenticated
  USING (false)
  WITH CHECK (false);
