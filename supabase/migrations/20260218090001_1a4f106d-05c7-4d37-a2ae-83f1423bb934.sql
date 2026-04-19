
-- Fix: "Admins can manage registrations" ALL policy is RESTRICTIVE, blocking students
-- Replace with PERMISSIVE admin policies per operation

DROP POLICY IF EXISTS "Admins can manage registrations" ON public.event_registrations;

CREATE POLICY "Admins can manage registrations"
ON public.event_registrations
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Fix event_views similarly
DROP POLICY IF EXISTS "Admins can manage event views" ON public.event_views;

CREATE POLICY "Admins can manage event views"
ON public.event_views
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
