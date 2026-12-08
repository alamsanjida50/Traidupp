
REVOKE EXECUTE ON FUNCTION public.count_paid_workshop_bookings(TEXT, TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.count_paid_workshop_bookings(TEXT, TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.count_paid_workshop_bookings(TEXT, TEXT) FROM authenticated;
